import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { StudentRecord, AnalysisResult } from "@/types";
import { normalizeAnalysisResult } from "@/lib/analysis";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not set." },
        { status: 500 }
      );
    }

    const { student, analysis }: { student: StudentRecord; analysis: AnalysisResult } =
      await request.json();
    const normalizedAnalysis = normalizeAnalysisResult(
      analysis,
      student.subject || "General Studies"
    );

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

    const prompt = `You are a compassionate teacher assistant.

Write a short, warm, supportive message that a teacher could send directly to a student.

Student context:
- Name: ${student.name}
- Risk level: ${normalizedAnalysis.risk_level}
- Main concerns: ${normalizedAnalysis.main_concerns.join(", ")}
- Recommended actions: ${normalizedAnalysis.recommended_teacher_actions.join(", ")}
- Student said: "${student.message}"

Rules:
- Write in second person, addressing the student by first name
- Keep it to 2-4 sentences
- Be encouraging and warm, never alarming or condescending
- Focus on opening a conversation and offering support
- Sound human, not like a form letter
- Do not mention "risk level" or AI analysis
- Return only the message text, nothing else`;

    const result = await model.generateContent(prompt);
    const message = result.response.text().trim();

    return NextResponse.json({ message });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to generate message: ${msg}` },
      { status: 500 }
    );
  }
}
