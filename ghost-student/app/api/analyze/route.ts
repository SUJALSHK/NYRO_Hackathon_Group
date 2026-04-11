import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { StudentRecord, AnalysisResult } from "@/types";
import { normalizeAnalysisResult } from "@/lib/analysis";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function buildPrompt(student: StudentRecord): string {
  return `You are an academic support assistant helping a teacher understand a student's current academic situation.

Analyze only the provided student data.
Do not invent facts or assume anything not present.
Be supportive, practical, concise, and non-judgmental.

Return valid JSON only in this format:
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

Student data:
- Name: ${student.name}
- Email: ${student.student_email}
- Subject: ${student.subject || "General Studies"}
- Missed Assignments: ${student.missed_assignments}
- Quiz Average: ${student.quiz_average}
- Activity Trend / Study Engagement: ${student.activity_trend}
- Student Message: ${student.message}
- Teacher Note: ${student.teacher_note || ""}

Instructions:
- Decide whether the student appears on track, slightly struggling, or at risk.
- Use only evidence from the provided data.
- Mention both concerns and positive signs when appropriate.
- Give 3 to 5 practical teacher actions.
- Write a short suggested message the teacher can send to the student in a caring, encouraging, and human tone.
- Mark should_send_email as true only if the student clearly appears high risk and would benefit from teacher outreach.
- Avoid robotic wording.
- Return JSON only.`;
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not set. Please add it to .env.local" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const students: StudentRecord[] = Array.isArray(body) ? body : [body];

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

    // Process sequentially with a small delay to stay well under rate limits.
    // Promise.all fires everything at once and will hit quota with large classes.
    const results: AnalysisResult[] = [];
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const prompt = buildPrompt(student);
      const result = await model.generateContent(prompt);
      const text = result.response.text();

      // Strip potential markdown fences
      const clean = text.replace(/```json|```/g, "").trim();

      let parsed: AnalysisResult;
      try {
        parsed = normalizeAnalysisResult(
          JSON.parse(clean),
          student.subject || "General Studies"
        );
      } catch {
        parsed = normalizeAnalysisResult({
          overall_status: "Analysis Error",
          subject: student.subject || "General",
          risk_level: "medium",
          summary: "Unable to parse AI response. Please try again.",
          main_concerns: ["AI response formatting error"],
          strengths: [],
          recommended_teacher_actions: ["Review student data manually"],
          suggested_teacher_message: "We're here to support you. Please reach out if you need help.",
          should_send_email: false,
        }, student.subject || "General Studies");
      }

      results.push(parsed);

      // 300ms pause between requests — keeps us well under 15 RPM
      if (i < students.length - 1) {
        await new Promise((res) => setTimeout(res, 300));
      }
    }

    return NextResponse.json(Array.isArray(body) ? results : results[0]);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("Gemini API error:", msg);
    return NextResponse.json(
      { error: `Failed to analyze students: ${msg}` },
      { status: 500 }
    );
  }
}
