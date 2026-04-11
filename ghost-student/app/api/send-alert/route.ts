import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { StudentRecord, AnalysisResult } from "@/types";

function buildEmailHTML(
  student: StudentRecord,
  analysis: AnalysisResult,
  professorName: string,
  professorEmail: string
): string {
  const trendLabel: Record<string, string> = {
    up: "↑ Improving",
    stable: "→ Stable",
    slightly_down: "↘ Slightly Declining",
    down: "↓ Declining",
  };

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Academic Support Notice</title>
</head>
<body style="margin:0;padding:0;background:#f5f3ee;font-family:'Georgia',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ee;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e8e4dc;">

          <!-- Header -->
          <tr>
            <td style="background:#0f1117;padding:32px 40px;">
              <p style="margin:0;font-family:'Courier New',monospace;font-size:11px;color:rgba(255,255,255,0.4);letter-spacing:3px;text-transform:uppercase;">
                GSPS · Ghost Student Prevention System
              </p>
              <h1 style="margin:12px 0 0;font-size:26px;color:#ffffff;font-weight:700;line-height:1.2;">
                Academic Support Notice
              </h1>
            </td>
          </tr>

          <!-- Red risk banner -->
          <tr>
            <td style="background:#fef2f2;border-bottom:3px solid #e8312a;padding:16px 40px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#e8312a;border-radius:20px;padding:4px 14px;">
                    <span style="font-family:'Courier New',monospace;font-size:12px;color:#ffffff;font-weight:600;">
                      ● HIGH RISK — Immediate Attention Required
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Greeting -->
          <tr>
            <td style="padding:32px 40px 0;">
              <p style="margin:0;font-size:17px;color:#0f1117;line-height:1.6;">
                Dear <strong>${student.name}</strong>,
              </p>
              <p style="margin:16px 0 0;font-size:15px;color:#444;line-height:1.8;">
                Our academic monitoring system has flagged your recent engagement indicators as
                a concern. This is not a disciplinary notice — it's an early heads-up so we can
                support you <em>before</em> things get harder to catch up on.
              </p>
              <p style="margin:16px 0 0;font-size:15px;color:#444;line-height:1.8;">
                We'd like you to book a short appointment with <strong>${professorName}</strong> as
                soon as possible to talk through where you're at and how we can help.
              </p>
            </td>
          </tr>

          <!-- Student data card -->
          <tr>
            <td style="padding:28px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0"
                     style="background:#f5f3ee;border-radius:12px;overflow:hidden;border:1px solid #e8e4dc;">
                <tr>
                  <td style="padding:16px 20px;border-bottom:1px solid #e8e4dc;">
                    <p style="margin:0;font-family:'Courier New',monospace;font-size:10px;color:#999;letter-spacing:2px;text-transform:uppercase;">
                      Your Engagement Summary
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding:6px 0;font-size:14px;color:#666;">Missed Assignments</td>
                        <td align="right" style="padding:6px 0;font-family:'Courier New',monospace;font-size:14px;color:#0f1117;font-weight:600;">
                          ${student.missed_assignments}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;font-size:14px;color:#666;border-top:1px solid #e8e4dc;">Quiz Average</td>
                        <td align="right" style="padding:6px 0;font-family:'Courier New',monospace;font-size:14px;color:#0f1117;font-weight:600;border-top:1px solid #e8e4dc;">
                          ${student.quiz_average}%
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;font-size:14px;color:#666;border-top:1px solid #e8e4dc;">Activity Trend</td>
                        <td align="right" style="padding:6px 0;font-family:'Courier New',monospace;font-size:14px;color:#e8312a;font-weight:600;border-top:1px solid #e8e4dc;">
                          ${trendLabel[student.activity_trend] ?? student.activity_trend}
                        </td>
                      </tr>
                      ${
                        student.message
                          ? `<tr>
                        <td colspan="2" style="padding:12px 0 0;font-size:14px;color:#666;border-top:1px solid #e8e4dc;">
                          <p style="margin:0 0 6px;font-size:12px;font-family:'Courier New',monospace;color:#999;text-transform:uppercase;letter-spacing:1px;">Your last message</p>
                          <p style="margin:0;font-style:italic;color:#444;">"${student.message}"</p>
                        </td>
                      </tr>`
                          : ""
                      }
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- AI reason -->
          <tr>
            <td style="padding:24px 40px 0;">
              <table width="100%" cellpadding="0" cellspacing="0"
                     style="background:#fff8f0;border-left:3px solid #e85d3a;border-radius:0 8px 8px 0;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 6px;font-size:12px;font-family:'Courier New',monospace;color:#999;text-transform:uppercase;letter-spacing:1px;">Why this flag was raised</p>
                    <p style="margin:0;font-size:14px;color:#444;line-height:1.7;">${analysis.summary}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding:32px 40px;">
              <p style="margin:0 0 20px;font-size:15px;color:#444;line-height:1.7;">
                Please reach out to <strong>${professorName}</strong> at
                <a href="mailto:${professorEmail}" style="color:#e85d3a;">${professorEmail}</a>
                to schedule an appointment at your earliest convenience.
              </p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#0f1117;border-radius:10px;padding:14px 28px;">
                    <a href="mailto:${professorEmail}?subject=Appointment Request - ${encodeURIComponent(student.name)}"
                       style="font-family:'Helvetica',sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
                      Book Appointment with ${professorName} →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f5f3ee;border-top:1px solid #e8e4dc;padding:20px 40px;">
              <p style="margin:0;font-size:12px;color:#999;line-height:1.6;">
                This message was sent automatically by the Ghost Student Prevention System.
                It is meant to open a supportive conversation — not to alarm you.
                If you believe this was sent in error, please contact ${professorEmail}.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function POST(request: NextRequest) {
  try {
    const requiredEnvVars = ["EMAIL_USER", "EMAIL_PASS", "PROFESSOR_EMAIL"];
    const missing = requiredEnvVars.filter((v) => !process.env[v]);
    if (missing.length > 0) {
      return NextResponse.json(
        {
          error: `Missing environment variables: ${missing.join(", ")}. Add them to .env.local`,
        },
        { status: 500 }
      );
    }

    const {
      student,
      analysis,
    }: { student: StudentRecord; analysis: AnalysisResult } =
      await request.json();

    if (!student.student_email) {
      return NextResponse.json(
        { error: "No student email address provided." },
        { status: 400 }
      );
    }

    const professorName = process.env.PROFESSOR_NAME || "Your Professor";
    const professorEmail = process.env.PROFESSOR_EMAIL!;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const html = buildEmailHTML(student, analysis, professorName, professorEmail);

    await transporter.sendMail({
      from: `"${professorName} via GSPS" <${process.env.EMAIL_USER}>`,
      to: student.student_email,
      subject: `📚 Academic Support Notice — Action Required, ${student.name}`,
      html,
      text: `
Dear ${student.name},

Our academic monitoring system has flagged your recent engagement as a concern. This is an early heads-up so we can support you before things get harder to catch up on.

YOUR ENGAGEMENT SUMMARY
- Missed Assignments: ${student.missed_assignments}
- Quiz Average: ${student.quiz_average}%
- Activity Trend: ${student.activity_trend}
- Your message: "${student.message}"

WHY THIS WAS FLAGGED
${analysis.summary}

WHAT TO DO
Please book an appointment with ${professorName} at ${professorEmail} as soon as possible.

This message was sent automatically by the Ghost Student Prevention System.
      `.trim(),
    });

    return NextResponse.json({ success: true, sentTo: student.student_email });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("Email send error:", msg);
    return NextResponse.json(
      { error: `Failed to send email: ${msg}` },
      { status: 500 }
    );
  }
}
