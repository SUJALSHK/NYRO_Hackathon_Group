"use client";
import { useState } from "react";
import { StudentAnalysis } from "@/types";
import {
  getAnalysisSupportLists,
  normalizeAnalysisResult,
} from "@/lib/analysis";
import RiskBadge from "./RiskBadge";

interface Props {
  data: StudentAnalysis;
  index: number;
}

export default function StudentCard({ data, index }: Props) {
  const { student, analysis: rawAnalysis } = data;
  const analysis = normalizeAnalysisResult(
    rawAnalysis,
    student.subject || "General Studies"
  );
  const {
    mainConcerns,
    strengths,
    recommendations,
    warningSigns,
    nextSteps,
    recommendedTeacherActions,
  } = getAnalysisSupportLists(rawAnalysis);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(analysis.suggested_teacher_message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const trendEmoji: Record<string, string> = {
    up: "↑", stable: "→", slightly_down: "↘", down: "↓",
  };
  const actionItems =
    recommendedTeacherActions.length > 0
      ? recommendedTeacherActions
      : recommendations.length > 0
        ? recommendations
        : nextSteps;
  const supportNotes = warningSigns;

  return (
    <div
      className="bg-white border-2 border-chalk rounded-3xl p-8 flex flex-col gap-6 animate-fade-up hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: "both", opacity: 0 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1">
          <h3 className="font-display font-800 text-2xl text-black mb-2">{student.name}</h3>
          <div className="flex flex-wrap gap-3 mt-3">
            {student.subject && (
              <>
                <span className="font-mono text-sm text-slate-700 bg-slate-200 px-3 py-1 rounded-full">
                  📚 {student.subject}
                </span>
              </>
            )}
            <span className="font-mono text-sm text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
              {student.missed_assignments} missed
            </span>
            <span className="font-mono text-sm text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
              {student.quiz_average}% avg
            </span>
            <span className="font-mono text-sm text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
              Trend {trendEmoji[student.activity_trend] || "?"} {student.activity_trend.replace("_", " ")}
            </span>
          </div>
        </div>
        <RiskBadge level={analysis.risk_level} />
      </div>

      {/* Student message */}
      <blockquote className="border-l-4 border-accent pl-6 text-base text-slate-700 italic bg-slate-100 py-4 px-4 rounded-xl">
        "{student.message}"
      </blockquote>

      {/* Analysis summary */}
      <div className="bg-slate-50 rounded-2xl p-6 border border-chalk/50">
        <p className="font-display font-700 text-base text-slate-600 uppercase tracking-wider mb-3">Overall Status</p>
        <p className="text-lg text-black leading-relaxed font-medium mb-3">{analysis.overall_status}</p>
        <p className="text-base text-slate-700 leading-relaxed">
          {analysis.summary || "No analysis summary is available yet."}
        </p>
      </div>

      {/* Analysis details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {mainConcerns.length > 0 && (
          <div className="bg-slate-50 rounded-2xl p-6 border border-chalk/50">
            <p className="font-display font-700 text-base text-slate-600 uppercase tracking-wider mb-4">Main Concerns</p>
            <ul className="text-base text-slate-800 leading-relaxed space-y-2">
              {mainConcerns.map((concern, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-risk-medium mt-1 text-lg">•</span>
                  {concern}
                </li>
              ))}
            </ul>
          </div>
        )}
        {strengths.length > 0 && (
          <div className="bg-slate-50 rounded-2xl p-6 border border-chalk/50">
            <p className="font-display font-700 text-base text-slate-600 uppercase tracking-wider mb-4">Strengths</p>
            <ul className="text-base text-slate-800 leading-relaxed space-y-2">
              {strengths.map((strength, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-risk-low mt-1 text-lg">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        )}
        {supportNotes.length > 0 && (
          <div className="bg-slate-50 rounded-2xl p-6 border border-chalk/50">
            <p className="font-display font-700 text-base text-slate-600 uppercase tracking-wider mb-4">Warning Signs</p>
            <ul className="text-base text-slate-800 leading-relaxed space-y-2">
              {supportNotes.map((warning, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-risk-high mt-1 text-lg">•</span>
                  {warning}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recommended actions */}
      {actionItems.length > 0 && (
        <div className="bg-slate-50 rounded-2xl p-6 border border-chalk/50">
          <p className="font-display font-700 text-base text-slate-600 uppercase tracking-wider mb-4">Recommended Actions</p>
          <ul className="text-base text-slate-800 leading-relaxed space-y-2">
            {actionItems.map((action, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="text-accent mt-1 text-lg">→</span>
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Teacher note */}
      {student.teacher_note && (
        <p className="font-mono text-sm text-slate-700 bg-slate-100 rounded-xl px-4 py-3 border border-chalk/50">
          📝 <strong>Teacher Note:</strong> {student.teacher_note}
        </p>
      )}

      {/* Suggested message */}
      <div className="border-t-2 border-chalk pt-6">
        <div className="space-y-4">
          <p className="font-display font-700 text-base text-slate-600 uppercase tracking-wider">
            Suggested message to student
          </p>
          <p className="text-base text-slate-800 bg-slate-50 rounded-2xl p-6 leading-relaxed border border-chalk/50">
            {analysis.suggested_teacher_message || "No suggested message is available yet."}
          </p>
          <button onClick={handleCopy} className="font-mono text-sm text-slate-700 hover:text-accent transition-colors duration-200 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl border border-chalk/50">
            {copied ? "✓ Copied to clipboard!" : "📋 Copy message"}
          </button>
        </div>
      </div>
    </div>
  );
}
