"use client";
import { useState } from "react";
import { StudentAnalysis } from "@/types";
import RiskBadge from "./RiskBadge";

interface Props {
  data: StudentAnalysis;
  index: number;
  onGenerateMessage: (index: number) => Promise<void>;
}

export default function StudentCard({ data, index, onGenerateMessage }: Props) {
  const { student, analysis, generatedMessage, loadingMessage, emailSent, emailError } = data;
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!generatedMessage) return;
    await navigator.clipboard.writeText(generatedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const trendEmoji: Record<string, string> = {
    up: "↑", stable: "→", slightly_down: "↘", down: "↓",
  };

  return (
    <div
      className="bg-white border border-chalk rounded-2xl p-6 flex flex-col gap-4 animate-fade-up"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: "both", opacity: 0 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display font-700 text-xl text-ink">{student.name}</h3>
          <div className="flex flex-wrap gap-2 mt-1.5">
            <span className="font-mono text-xs text-ink/40">{student.missed_assignments} missed</span>
            <span className="font-mono text-xs text-ink/40">·</span>
            <span className="font-mono text-xs text-ink/40">{student.quiz_average}% avg</span>
            <span className="font-mono text-xs text-ink/40">·</span>
            <span className="font-mono text-xs text-ink/40">
              Trend {trendEmoji[student.activity_trend] || "?"} {student.activity_trend.replace("_", " ")}
            </span>
          </div>
        </div>
        <RiskBadge level={analysis.risk_level} />
      </div>

      {/* Email alert status — only shown for high-risk */}
      {analysis.risk_level === "high" && (
        <div className={`rounded-xl px-4 py-3 flex items-start gap-3 ${
          emailSent
            ? "bg-risk-low/10 border border-risk-low/30"
            : emailError
            ? "bg-risk-high/10 border border-risk-high/30"
            : "bg-risk-medium/10 border border-risk-medium/30"
        }`}>
          <span className="text-lg flex-shrink-0">
            {emailSent ? "✉️" : emailError ? "⚠️" : "⏳"}
          </span>
          <div>
            {emailSent ? (
              <>
                <p className="font-display font-600 text-sm text-risk-low">Alert email sent</p>
                <p className="font-mono text-xs text-ink/50 mt-0.5">
                  Sent to {student.student_email} — asked student to book an appointment.
                </p>
              </>
            ) : emailError ? (
              <>
                <p className="font-display font-600 text-sm text-risk-high">Email failed to send</p>
                <p className="font-mono text-xs text-ink/50 mt-0.5">{emailError}</p>
                <p className="font-mono text-xs text-ink/40 mt-1">
                  Check EMAIL_USER / EMAIL_PASS / PROFESSOR_EMAIL in .env.local
                </p>
              </>
            ) : (
              <>
                <p className="font-display font-600 text-sm text-risk-medium">Sending alert email…</p>
                <p className="font-mono text-xs text-ink/50 mt-0.5">
                  High-risk flag detected — notifying {student.student_email}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Student message */}
      <blockquote className="border-l-2 border-chalk pl-3 text-sm text-ink/60 italic">
        "{student.message}"
      </blockquote>

      {/* Analysis cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-paper rounded-xl p-4">
          <p className="font-display font-600 text-xs text-ink/40 uppercase tracking-wider mb-1.5">Why flagged</p>
          <p className="text-sm text-ink leading-relaxed">{analysis.reason}</p>
        </div>
        <div className="bg-paper rounded-xl p-4">
          <p className="font-display font-600 text-xs text-ink/40 uppercase tracking-wider mb-1.5">Suggested action</p>
          <p className="text-sm text-ink leading-relaxed">{analysis.teacher_action}</p>
        </div>
      </div>

      {/* Confidence note */}
      <p className="font-mono text-xs text-ink/35">📊 {analysis.confidence_note}</p>

      {/* Teacher note */}
      {student.teacher_note && (
        <p className="font-mono text-xs text-ink/40 bg-chalk/50 rounded-lg px-3 py-2">
          📝 Your note: {student.teacher_note}
        </p>
      )}

      {/* Generate message */}
      <div className="border-t border-chalk pt-4">
        {generatedMessage ? (
          <div className="space-y-2">
            <p className="font-display font-600 text-xs text-ink/40 uppercase tracking-wider">
              Message to send student
            </p>
            <p className="text-sm text-ink bg-paper rounded-xl p-4 leading-relaxed">{generatedMessage}</p>
            <button onClick={handleCopy} className="font-mono text-xs text-ink/50 hover:text-ink transition-colors">
              {copied ? "✓ Copied!" : "Copy message"}
            </button>
          </div>
        ) : (
          <button
            onClick={() => onGenerateMessage(index)}
            disabled={loadingMessage}
            className="w-full flex items-center justify-center gap-2 border border-chalk rounded-xl py-2.5 text-sm font-display font-600 text-ink/60 hover:text-ink hover:border-ink/30 transition-all duration-200 disabled:opacity-40"
          >
            {loadingMessage ? (
              <><span className="animate-spin text-base">⟳</span>Generating message…</>
            ) : (
              <>💬 Generate teacher message</>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
