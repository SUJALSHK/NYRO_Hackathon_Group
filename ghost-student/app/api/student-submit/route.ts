import { NextRequest, NextResponse } from "next/server";
import { StudentRecord } from "@/types";

// In-memory storage for demo purposes (in production, use a database)
let studentSubmissions: StudentRecord[] = [];

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.name || !data.email || !data.message) {
      return NextResponse.json(
        { error: "Name, email, and message are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    const studentRecord: StudentRecord = {
      name: data.name.trim(),
      student_email: data.email.trim(),
      subject: data.subject?.trim() || "",
      missed_assignments: Number(data.missedAssignments) || 0,
      quiz_average: Number(data.quizAverage) || 0,
      activity_trend: data.activityTrend || "stable",
      message: data.message.trim(),
      teacher_note: "", // Teachers can add notes later
    };

    // Add timestamp for tracking
    (studentRecord as any).submittedAt = new Date().toISOString();

    // Store the submission
    studentSubmissions.push(studentRecord);

    return NextResponse.json({
      success: true,
      message: "Your information has been submitted successfully! Your teacher will review it soon.",
      submissionId: studentSubmissions.length - 1
    });

  } catch (error) {
    console.error("Student submission error:", error);
    return NextResponse.json(
      { error: "Failed to process submission" },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return all submissions for teachers to analyze
  return NextResponse.json(studentSubmissions);
}