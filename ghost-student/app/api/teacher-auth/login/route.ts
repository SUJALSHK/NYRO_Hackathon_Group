import { NextRequest, NextResponse } from "next/server";
import {
  normalizeTeacherEmail,
  TEACHER_EMAIL_DOMAIN,
  validateTeacherLogin,
} from "@/lib/teacher-auth";

const SESSION_COOKIE = "teacher_session";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = normalizeTeacherEmail(email);

    if (!normalizedEmail.endsWith(`@${TEACHER_EMAIL_DOMAIN}`)) {
      return NextResponse.json(
        { error: `Teacher login is limited to @${TEACHER_EMAIL_DOMAIN} email addresses.` },
        { status: 400 }
      );
    }

    const teacher = await validateTeacherLogin(
      normalizedEmail,
      password.trim()
    );

    if (!teacher) {
      return NextResponse.json(
        { error: "Invalid teacher email or password." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      teacher: {
        name: teacher.name,
        email: teacher.email,
      },
    });

    response.cookies.set(SESSION_COOKIE, teacher.email, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to log in right now." },
      { status: 500 }
    );
  }
}
