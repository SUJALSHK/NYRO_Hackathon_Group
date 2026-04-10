import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { StudentRecord, AnalysisResult } from "@/types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

function buildPrompt(student: StudentRecord): string {
  return `You are an educational early-warning assistant.

Analyze this student's engagement signals and decide whether the student is at risk of disengaging academically.

Student data:
- Name: ${student.name}
- Missed assignments: ${student.missed_assignments}
- Quiz average: ${student.quiz_average}%
- Activity trend: ${student.activity_trend}
- Student message: "${student.message}"
${student.teacher_note ? `- Teacher note: "${student.teacher_note}"` : ""}

Consider:
- missed assignments count
- quiz average score
- activity trend direction
- the tone and meaning of the student message
- teacher note if available

Return ONLY valid JSON in this exact format, no extra text, no markdown:
{
  "risk_level": "low",
  "reason": "short explanation",
  "teacher_action": "one specific intervention suggestion",
  "confidence_note": "brief note"
}

Rules:
- risk_level must be exactly: low, medium, or high
- Be practical, concise, and teacher-friendly
- Do not overdiagnose
- Do not use clinical language
- Focus on academic support`;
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

    // gemini-1.5-flash has 15 RPM on free tier — much better than 2.5-flash's 5 RPM
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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
        parsed = JSON.parse(clean);
      } catch {
        parsed = {
          risk_level: "medium",
          reason: "Unable to parse AI response. Please try again.",
          teacher_action: "Review student data manually.",
          confidence_note: "AI response formatting error.",
        };
      }

      // Validate risk_level
      if (!["low", "medium", "high"].includes(parsed.risk_level)) {
        parsed.risk_level = "medium";
      }

      results.push(parsed);

      // 300ms pause between requests — keeps us well under 15 RPM
      if (i < students.length - 1) {
        await new Promise((res) => setTimeout(res, 300));
      }
    }

    return NextResponse.json(results);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("Gemini API error:", msg);
    return NextResponse.json(
      { error: `Failed to analyze students: ${msg}` },
      { status: 500 }
    );
  }
}
