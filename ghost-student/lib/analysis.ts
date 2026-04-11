import { AnalysisResult, RiskLevel } from "@/types";

type RawAnalysis = Partial<AnalysisResult> & {
  recommendations?: unknown;
  warning_signs?: unknown;
  next_steps?: unknown;
};

function normalizeString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function normalizeRiskLevel(value: unknown): RiskLevel {
  return value === "low" || value === "medium" || value === "high"
    ? value
    : "medium";
}

export function normalizeAnalysisResult(
  input: RawAnalysis | null | undefined,
  fallbackSubject = "General Studies"
): AnalysisResult {
  const recommendedTeacherActions = normalizeStringArray(
    input?.recommended_teacher_actions
  );
  const recommendations = normalizeStringArray(input?.recommendations);
  const nextSteps = normalizeStringArray(input?.next_steps);

  return {
    overall_status: normalizeString(input?.overall_status, "Analysis unavailable"),
    subject: normalizeString(input?.subject, fallbackSubject),
    risk_level: normalizeRiskLevel(input?.risk_level),
    summary: normalizeString(
      input?.summary,
      "No analysis summary is available yet."
    ),
    main_concerns: normalizeStringArray(input?.main_concerns),
    strengths: normalizeStringArray(input?.strengths),
    recommended_teacher_actions:
      recommendedTeacherActions.length > 0
        ? recommendedTeacherActions
        : recommendations.length > 0
          ? recommendations
          : nextSteps,
    suggested_teacher_message: normalizeString(input?.suggested_teacher_message),
    should_send_email: Boolean(input?.should_send_email),
  };
}

export function getAnalysisSupportLists(input: RawAnalysis | null | undefined) {
  return {
    mainConcerns: normalizeStringArray(input?.main_concerns),
    strengths: normalizeStringArray(input?.strengths),
    recommendations: normalizeStringArray(input?.recommendations),
    warningSigns: normalizeStringArray(input?.warning_signs),
    nextSteps: normalizeStringArray(input?.next_steps),
    recommendedTeacherActions: normalizeStringArray(
      input?.recommended_teacher_actions
    ),
  };
}
