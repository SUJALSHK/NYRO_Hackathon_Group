import { NextRequest, NextResponse } from "next/server";
import { getTeacherByEmail } from "@/lib/teacher-auth";

const SESSION_COOKIE = "teacher_session";

export async function GET(request: NextRequest) {
  const sessionEmail = request.cookies.get(SESSION_COOKIE)?.value;

  if (!sessionEmail) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const teacher = await getTeacherByEmail(sessionEmail);

  if (!teacher) {
    const response = NextResponse.json(
      { authenticated: false },
      { status: 401 }
    );
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  return NextResponse.json({
    authenticated: true,
    teacher: {
      name: teacher.name,
      email: teacher.email,
    },
  });
}
