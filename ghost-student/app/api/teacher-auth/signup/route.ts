import { NextRequest, NextResponse } from "next/server";
import {
  createTeacherAccount,
  normalizeTeacherEmail,
  TEACHER_EMAIL_DOMAIN,
} from "@/lib/teacher-auth";

const SESSION_COOKIE = "teacher_session";

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = normalizeTeacherEmail(email);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid teacher email address." },
        { status: 400 }
      );
    }

    if (!normalizedEmail.endsWith(`@${TEACHER_EMAIL_DOMAIN}`)) {
      return NextResponse.json(
        { error: `Teacher sign-up is limited to @${TEACHER_EMAIL_DOMAIN} email addresses.` },
        { status: 400 }
      );
    }

    const teacher = await createTeacherAccount({
      name: name.trim(),
      email: normalizedEmail,
      password: password.trim(),
      createdAt: new Date().toISOString(),
    });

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
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create account.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
