export interface StudentRecord {
  name: string;
  student_email: string;
  missed_assignments: number;
  quiz_average: number;
  activity_trend: "up" | "stable" | "slightly_down" | "down";
  message: string;
  teacher_note?: string;
}

export type RiskLevel = "low" | "medium" | "high";

export interface AnalysisResult {
  risk_level: RiskLevel;
  reason: string;
  teacher_action: string;
  confidence_note: string;
}

export interface StudentAnalysis {
  student: StudentRecord;
  analysis: AnalysisResult;
  generatedMessage?: string;
  loadingMessage?: boolean;
  emailSent?: boolean;
  emailError?: string;
}
