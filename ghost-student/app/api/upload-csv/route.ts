import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { GoogleGenerativeAI } from "@google/generative-ai";
import nodemailer from "nodemailer";
import { StudentRecord, AnalysisResult } from "@/types";
import { normalizeAnalysisResult } from "@/lib/analysis";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const REQUIRED_CSV_HEADERS = [
  "name",
  "student_email",
  "subject",
  "missed_assignments",
  "quiz_average",
  "activity_trend",
  "message",
  "teacher_note",
] as const;

function parseNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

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
    if (
      !process.env.EMAIL_USER ||
      !process.env.EMAIL_PASS ||
      !process.env.DEFAULT_TEACHER_NAME ||
      !process.env.DEFAULT_TEACHER_EMAIL
    ) {
      return {
        success: false,
        error:
          "Analysis completed, but email sending is not configured. Add EMAIL_USER, EMAIL_PASS, DEFAULT_TEACHER_NAME, and DEFAULT_TEACHER_EMAIL to .env.local.",
      };
    }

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
      from: `"${process.env.DEFAULT_TEACHER_NAME}" <${process.env.DEFAULT_TEACHER_EMAIL}>`,
      to: student.student_email,
      replyTo: process.env.DEFAULT_TEACHER_EMAIL,
      subject,
      text: emailBody,
    });

    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    const rawMessage =
      error instanceof Error ? error.message : "Unknown email error";
    const friendlyMessage =
      rawMessage.includes("Username and Password not accepted") ||
      rawMessage.includes("Invalid login")
        ? "Analysis completed, but the email could not be sent because the teacher email account is not configured correctly yet."
        : "Analysis completed, but the intervention email could not be sent right now.";

    return {
      success: false,
      error: friendlyMessage,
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

    const actualHeaders = parseResult.meta.fields ?? [];
    const headersMatch =
      actualHeaders.length === REQUIRED_CSV_HEADERS.length &&
      REQUIRED_CSV_HEADERS.every((header, index) => actualHeaders[index] === header);

    if (!headersMatch) {
      return NextResponse.json(
        {
          error:
            "Invalid CSV headers. Expected exactly: name, student_email, subject, missed_assignments, quiz_average, activity_trend, message, teacher_note",
          expectedHeaders: REQUIRED_CSV_HEADERS,
          receivedHeaders: actualHeaders,
        },
        { status: 400 }
      );
    }

    const rows = parseResult.data as any[];
    const students: StudentRecord[] = [];
    const skippedRows: Array<{ rowNumber: number; reason: string }> = [];

    // Sample CSV row for testing:
    // Mia Johnson,mia.johnson@example.edu,English 10,5,58,down,"I'm overwhelmed and falling behind.",Needs prioritized follow-up
    rows.forEach((row, index) => {
      const rowNumber = index + 2;
      const name = String(row.name || "").trim();
      const studentEmail = String(row.student_email || "").trim();
      const subject = String(row.subject || "").trim();
      const missedAssignments = parseNumber(row.missed_assignments);
      const quizAverage = parseNumber(row.quiz_average);
      const activityTrend = String(row.activity_trend || "").trim();
      const message = String(row.message || "").trim();
      const teacherNote = String(row.teacher_note || "").trim();

      if (!name) {
        const reason = "Missing student name.";
        console.warn(`Skipping CSV row ${rowNumber}: ${reason}`);
        skippedRows.push({ rowNumber, reason });
        return;
      }

      if (!studentEmail) {
        const reason = "Missing student email.";
        console.warn(`Skipping CSV row ${rowNumber}: ${reason}`);
        skippedRows.push({ rowNumber, reason });
        return;
      }

      if (missedAssignments === null) {
        const reason = "Invalid missed_assignments value.";
        console.warn(`Skipping CSV row ${rowNumber}: ${reason}`);
        skippedRows.push({ rowNumber, reason });
        return;
      }

      if (quizAverage === null) {
        const reason = "Invalid quiz_average value.";
        console.warn(`Skipping CSV row ${rowNumber}: ${reason}`);
        skippedRows.push({ rowNumber, reason });
        return;
      }

      if (!["up", "stable", "slightly_down", "down"].includes(activityTrend)) {
        const reason =
          "Invalid activity_trend value. Use up, stable, slightly_down, or down.";
        console.warn(`Skipping CSV row ${rowNumber}: ${reason}`);
        skippedRows.push({ rowNumber, reason });
        return;
      }

      const student: StudentRecord = {
        name,
        student_email: studentEmail,
        subject: subject || "General Studies",
        missed_assignments: missedAssignments,
        quiz_average: quizAverage,
        activity_trend: activityTrend as StudentRecord["activity_trend"],
        message,
        teacher_note: teacherNote || undefined,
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
      totalRows: rows.length,
      validRows: students.length,
      highRiskStudents: results.filter(r => r.analysis.risk_level === "high").length,
      mediumRisk: results.filter(r => r.analysis.risk_level === "medium").length,
      lowRisk: results.filter(r => r.analysis.risk_level === "low").length,
      emailsSent: results.filter(r => r.emailSent).length,
      emailsFailed: results.filter(r => r.emailError).length,
      rowsSkipped: skippedRows.length,
      skippedRowDetails: skippedRows,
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
