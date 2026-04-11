import { NextRequest, NextResponse } from "next/server";
import { StudentRecord } from "@/types";
import {
  addStudentSubmission,
  getStudentSubmissions,
  StoredStudentSubmission,
} from "@/lib/student-submissions";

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

    const studentRecord: StoredStudentSubmission = {
      name: data.name.trim(),
      student_email: data.email.trim(),
      subject: data.subject?.trim() || "",
      missed_assignments: Number(data.missedAssignments) || 0,
      quiz_average: Number(data.quizAverage) || 0,
      activity_trend: data.activityTrend || "stable",
      message: data.message.trim(),
      teacher_note: "", // Teachers can add notes later
      submittedAt: new Date().toISOString(),
    };

    // Store the submission
    const submissionId = await addStudentSubmission(studentRecord);

    return NextResponse.json({
      success: true,
      message: "Your information has been submitted successfully! Your teacher will review it soon.",
      submissionId,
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
  const submissions = await getStudentSubmissions();

  return NextResponse.json(submissions, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
