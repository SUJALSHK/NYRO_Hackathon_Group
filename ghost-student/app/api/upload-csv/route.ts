import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { GoogleGenerativeAI } from "@google/generative-ai";
import nodemailer from "nodemailer";
import { StudentRecord, AnalysisResult } from "@/types";
import { normalizeAnalysisResult } from "@/lib/analysis";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function buildAnalysisPrompt(student: StudentRecord): string {
  return `You are an academic support assistant helping identify whether a student may need timely intervention in a specific subject.
Analyze only the provided student data.
Do not invent missing facts.
Be supportive, practical, concise, and non-judgmental.
Return valid JSON only.

JSON FORMAT:
{
  "overall_status": "",
  "subject": "",
  "risk_level": "low | medium | high",
  "summary": "",
  "main_concerns": [],
  "strengths": [],
  "recommended_teacher_actions": [],
  "suggested_teacher_message": "",
  "should_send_email": false
}

Analyze this student record for intervention risk.

Student Name: ${student.name}
Student Email: ${student.student_email}
Subject: ${student.subject || "General Studies"}
Missed Assignments: ${student.missed_assignments}
Quiz Average: ${student.quiz_average}
Study Engagement / Activity Trend: ${student.activity_trend}
Student Message: ${student.message}
Teacher Note: ${student.teacher_note || ""}

Instructions:
- Determine if the student is low, medium, or high risk for this subject.
- Use only the actual provided data.
- Mark should_send_email as true only when the student clearly appears high risk and may benefit from teacher outreach.
- Include both concerns and strengths if present.
- Keep the suggested teacher message warm, supportive, and practical.
- Return JSON only.`;
}

async function sendInterventionEmail(
  student: StudentRecord,
  analysis: AnalysisResult
): Promise<{ success: boolean; error?: string }> {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const subject = `Checking in about your progress in ${analysis.subject}`;
    const emailBody = `
Hi ${student.name},

I wanted to check in because it looks like you may be facing some challenges in ${analysis.subject} right now. I know this can happen for many reasons, and I want you to know that support is available.

${analysis.summary}

It may help to review any missed work, talk through any difficulties, and make a plan for the next steps. Please reply to this email or reach out during office hours so we can work on this together.

Best regards,
${process.env.DEFAULT_TEACHER_NAME || "Teacher Support Team"}
${process.env.DEFAULT_TEACHER_EMAIL || ""}
    `.trim();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: student.student_email,
      cc: process.env.DEFAULT_TEACHER_EMAIL,
      subject,
      text: emailBody,
    });

    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown email error"
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not set" },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("csv") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No CSV file provided" },
        { status: 400 }
      );
    }

    // Parse CSV
    const csvText = await file.text();
    const parseResult = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { error: "Invalid CSV format", details: parseResult.errors },
        { status: 400 }
      );
    }

    const rows = parseResult.data as any[];
    const students: StudentRecord[] = [];
    const invalidRows: number[] = [];

    // Validate and normalize rows
    rows.forEach((row, index) => {
      if (!row.name || !row.student_email) {
        invalidRows.push(index + 2); // +2 for header + 1-based
        return;
      }

      // Normalize field names (handle variations)
      const student: StudentRecord = {
        name: String(row.name || "").trim(),
        student_email: String(row.student_email || "").trim(),
        subject: String(row.subject || row.Subject || "General Studies").trim(),
        missed_assignments: Number(row.missed_assignments || row.missedAssignments || row.MissedAssignments || 0),
        quiz_average: Number(row.quiz_average || row.quizAverage || row.QuizAverage || 0),
        activity_trend: (row.activity_trend || row.activityTrend || row.ActivityTrend || "stable") as StudentRecord["activity_trend"],
        message: String(row.message || row.Message || "").trim(),
        teacher_note: row.teacher_note || row.teacherNote || row.TeacherNote ? String(row.teacher_note || row.teacherNote || row.TeacherNote).trim() : undefined,
      };

      students.push(student);
    });

    if (students.length === 0) {
      return NextResponse.json(
        { error: "No valid student rows found in CSV" },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const results: Array<{
      student: StudentRecord;
      analysis: AnalysisResult;
      emailSent?: boolean;
      emailError?: string;
    }> = [];

    // Process each student
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const prompt = buildAnalysisPrompt(student);

      try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const clean = text.replace(/```json|```/g, "").trim();

        let analysis: AnalysisResult;
        try {
          analysis = normalizeAnalysisResult(
            JSON.parse(clean),
            student.subject || "General Studies"
          );
        } catch {
          analysis = normalizeAnalysisResult({
            overall_status: "Analysis failed - unable to parse response",
            subject: student.subject || "General Studies",
            risk_level: "medium",
            summary: "Unable to analyze due to response parsing error",
            main_concerns: [],
            strengths: [],
            recommended_teacher_actions: ["Review student data manually"],
            suggested_teacher_message: "Please reach out if you need support.",
            should_send_email: false,
          }, student.subject || "General Studies");
        }

        // Send email if high risk
        let emailSent = false;
        let emailError: string | undefined;

        if ((analysis.risk_level === "high" || analysis.should_send_email) && student.student_email) {
          const emailResult = await sendInterventionEmail(student, analysis);
          emailSent = emailResult.success;
          emailError = emailResult.error;
        }

        results.push({
          student,
          analysis,
          emailSent,
          emailError,
        });

      } catch (error) {
        console.error(`Analysis error for ${student.name}:`, error);
        results.push({
          student,
          analysis: normalizeAnalysisResult({
            overall_status: "Analysis failed",
            subject: student.subject || "General Studies",
            risk_level: "medium",
            summary: "Technical error during analysis",
            main_concerns: [],
            strengths: [],
            recommended_teacher_actions: ["Retry analysis or review manually"],
            suggested_teacher_message: "Please reach out if you need support.",
            should_send_email: false,
          }, student.subject || "General Studies"),
        });
      }

      // Rate limiting
      if (i < students.length - 1) {
        await new Promise((res) => setTimeout(res, 300));
      }
    }

    // Summary statistics
    const summary = {
      totalProcessed: students.length,
      highRisk: results.filter(r => r.analysis.risk_level === "high").length,
      mediumRisk: results.filter(r => r.analysis.risk_level === "medium").length,
      lowRisk: results.filter(r => r.analysis.risk_level === "low").length,
      emailsSent: results.filter(r => r.emailSent).length,
      emailsFailed: results.filter(r => r.emailError).length,
      invalidRows: invalidRows.length,
      results,
    };

    return NextResponse.json(summary);

  } catch (error) {
    console.error("CSV upload error:", error);
    return NextResponse.json(
      { error: "Failed to process CSV upload" },
      { status: 500 }
    );
  }
}
