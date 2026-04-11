export interface StudentRecord {
  name: string;
  student_email: string;
  subject?: string;
  missed_assignments: number;
  quiz_average: number;
  activity_trend: "up" | "stable" | "slightly_down" | "down";
  message: string;
  teacher_note?: string;
  submittedAt?: string;
}

export type RiskLevel = "low" | "medium" | "high";

export interface AnalysisResult {
  overall_status: string;
  subject: string;
  risk_level: RiskLevel;
  summary: string;
  main_concerns: string[];
  strengths: string[];
  recommended_teacher_actions: string[];
  suggested_teacher_message: string;
  should_send_email: boolean;
  recommendations?: string[];
  warning_signs?: string[];
  next_steps?: string[];
}

export interface StudentAnalysis {
  student: StudentRecord;
  analysis: AnalysisResult;
  emailSent?: boolean;
  emailError?: string;
}
