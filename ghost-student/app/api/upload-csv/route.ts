import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import { GoogleGenerativeAI } from "@google/generative-ai";
import nodemailer from "nodemailer";
import { StudentRecord, AnalysisResult, RiskLevel } from "@/types";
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
const ACTIVITY_TRENDS = ["up", "stable", "slightly_down", "down"] as const;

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

function normalizeActivityTrend(value: unknown): StudentRecord["activity_trend"] | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return ACTIVITY_TRENDS.includes(normalized as StudentRecord["activity_trend"])
    ? (normalized as StudentRecord["activity_trend"])
    : null;
}

function shouldEscalateToHighRisk(student: StudentRecord) {
  const combinedNotes = `${student.message} ${student.teacher_note || ""}`.toLowerCase();
  const distressSignalPatterns = [
    "overwhelmed",
    "falling behind",
    "too far behind",
    "stuck",
    "urgent",
    "immediate",
    "need help",
    "can't keep up",
    "cannot keep up",
  ];
  const hasDistressSignals = distressSignalPatterns.some((pattern) =>
    combinedNotes.includes(pattern)
  );

  return (
    student.missed_assignments >= 5 ||
    student.quiz_average <= 60 ||
    (student.activity_trend === "down" &&
      (student.missed_assignments >= 3 || student.quiz_average < 70)) ||
    (hasDistressSignals &&
      (student.missed_assignments >= 2 ||
        student.quiz_average < 75 ||
        student.activity_trend === "down"))
  );
}

function normalizeGeminiRiskLabel(value: unknown): RiskLevel {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/_/g, " ");

  if (normalized.includes("HIGH")) return "high";
  if (normalized.includes("MEDIUM")) return "medium";
  if (normalized.includes("LOW")) return "low";
  return "medium";
}

function normalizeFinalRisk(value: unknown): "LOW" | "MEDIUM" | "HIGH" {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/_/g, " ");

  if (normalized.includes("HIGH")) return "HIGH";
  if (normalized.includes("MEDIUM")) return "MEDIUM";
  if (normalized.includes("LOW")) return "LOW";
  return "MEDIUM";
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
  "risk_level": "LOW | MEDIUM | HIGH",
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
- Determine if the student is LOW, MEDIUM, or HIGH risk for this subject.
- Use only the actual provided data.
- Be decisive: classify as HIGH when the student has severe assignment gaps, very low quiz performance, a clearly downward trend, or strong distress language about falling behind.
- In particular, strongly consider HIGH if missed_assignments >= 5, quiz_average <= 60, or activity_trend is down with clear academic struggle.
- Mark should_send_email as true only when the student clearly appears high risk and may benefit from teacher outreach.
- Include both concerns and strengths if present.
- Keep the suggested teacher message warm, supportive, and practical.
- Return risk_level using only one exact label: LOW, MEDIUM, or HIGH.
- Return JSON only.`;
}

async function sendInterventionEmail(
  student: StudentRecord,
  analysis: AnalysisResult
): Promise<{ success: boolean; error?: string }> {
  try {
    const senderEmail = process.env.DEFAULT_TEACHER_EMAIL || process.env.EMAIL_USER;
    const senderName = process.env.DEFAULT_TEACHER_NAME || "Teacher Support Team";

    if (
      !process.env.EMAIL_USER ||
      !process.env.EMAIL_PASS ||
      !senderEmail
    ) {
      return {
        success: false,
        error:
          "Analysis completed, but email sending is not configured. Add EMAIL_USER and EMAIL_PASS to .env.local. DEFAULT_TEACHER_NAME and DEFAULT_TEACHER_EMAIL are optional.",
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
${senderName}
${senderEmail}
    `.trim();

    await transporter.sendMail({
      from: `"${senderName}" <${senderEmail}>`,
      to: student.student_email,
      replyTo: senderEmail,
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
      const activityTrend = normalizeActivityTrend(row.activity_trend);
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

      if (!activityTrend) {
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
        activity_trend: activityTrend,
        message,
        teacher_note: teacherNote || undefined,
      };

      console.log("Parsed CSV row:", { rowNumber, student });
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
      finalRisk: "LOW" | "MEDIUM" | "HIGH";
      shortReason: string;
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
        console.log("Gemini raw response:", {
          student: student.name,
          response: text,
        });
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

        const geminiRisk = normalizeGeminiRiskLabel(analysis.risk_level);
        const severeHighRiskOverride = shouldEscalateToHighRisk(student);
        const finalRisk = normalizeFinalRisk(
          (severeHighRiskOverride ? "HIGH" : geminiRisk).toUpperCase()
        );
        const finalRiskLevel: RiskLevel =
          finalRisk === "HIGH"
            ? "high"
            : finalRisk === "LOW"
              ? "low"
              : "medium";

        analysis = {
          ...analysis,
          risk_level: finalRiskLevel,
          should_send_email: finalRisk === "HIGH",
          summary: analysis.summary || "Gemini returned an incomplete summary.",
          overall_status:
            analysis.overall_status ||
            `${finalRisk.charAt(0)}${finalRisk.slice(1).toLowerCase()} Risk`,
        };

        // Send email if high risk
        let emailSent = false;
        let emailError: string | undefined;
        const shouldAttemptEmail = finalRisk === "HIGH" && Boolean(student.student_email);
        console.log("Normalized final risk:", {
          student: student.name,
          geminiRisk,
          severeHighRiskOverride,
          finalRisk,
        });
        console.log("Email attempted:", {
          student: student.name,
          attempted: shouldAttemptEmail,
        });

        if (shouldAttemptEmail) {
          const emailResult = await sendInterventionEmail(student, analysis);
          emailSent = emailResult.success;
          emailError = emailResult.error;
        }

        results.push({
          student,
          analysis,
          finalRisk,
          shortReason: analysis.summary || "Gemini completed the analysis.",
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
          finalRisk: "MEDIUM",
          shortReason: "Gemini analysis failed for this row, so it was marked for manual review.",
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
      highRiskCount: results.filter(r => r.finalRisk === "HIGH").length,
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
