"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StudentRecord, AnalysisResult } from "@/types";
import { normalizeAnalysisResult } from "@/lib/analysis";
import StudentCard from "@/components/StudentCard";
import TeacherCSVUploader from "@/components/TeacherCSVUploader";

export default function DashboardPage() {
  const router = useRouter();
  const [studentSubmissions, setStudentSubmissions] = useState<StudentRecord[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [teacherName, setTeacherName] = useState("");
  const [error, setError] = useState("");

  // Load student submissions on component mount
  useEffect(() => {
    verifyTeacherSession();
  }, []);

  async function verifyTeacherSession() {
    try {
      const response = await fetch("/api/teacher-auth/me");

      if (!response.ok) {
        router.replace("/teacher-auth");
        return;
      }

      const result = await response.json();
      setTeacherName(result.teacher?.name || "Teacher");
      await loadStudentSubmissions();
    } catch {
      router.replace("/teacher-auth");
    } finally {
      setCheckingAuth(false);
    }
  }

  async function loadStudentSubmissions() {
    try {
      setLoading(true);
      const res = await fetch("/api/student-submit", {
        cache: "no-store",
      });
      const submissions = await res.json();

      if (res.ok) {
        setStudentSubmissions(submissions);
      } else {
        setError("Failed to load student submissions");
      }
    } catch (err) {
      setError("Failed to load student submissions");
      console.error("Load submissions error:", err);
    } finally {
      setLoading(false);
    }
  }

  function selectStudent(student: StudentRecord) {
    setSelectedStudent(student);
    setAnalysis(null); // Clear previous analysis
    setError("");
  }

  async function analyzeStudent() {
    if (!selectedStudent) return;

    setAnalyzing(true);
    setError("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selectedStudent),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Analysis failed");
      }

      const normalizedResult = Array.isArray(result) ? result[0] : result;
      setAnalysis(
        normalizeAnalysisResult(
          normalizedResult,
          selectedStudent.subject || "General Studies"
        )
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(`Analysis failed: ${msg}`);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/teacher-auth/logout", { method: "POST" });
    router.replace("/teacher-auth");
    router.refresh();
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-6">
        <div className="rounded-3xl bg-white border border-chalk px-8 py-6 text-center shadow-xl">
          <p className="font-display text-2xl text-black mb-2">
            Checking teacher access
          </p>
          <p className="text-slate-600">Opening your dashboard securely...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-paper/90 backdrop-blur-sm border-b border-chalk px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="font-display font-700 text-sm tracking-widest uppercase text-ink/50 hover:text-ink transition-colors"
        >
          ← GSPS
        </Link>
        <h1 className="font-display font-700 text-base text-ink">
          {teacherName ? `${teacherName}'s Dashboard` : "Teacher Dashboard"}
        </h1>
        <div className="flex items-center gap-4">
          <button
            onClick={loadStudentSubmissions}
            className="font-mono text-xs text-ink/40 hover:text-accent transition-colors"
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
          <button
            onClick={handleLogout}
            className="font-mono text-xs text-ink/40 hover:text-risk-high transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* CSV Upload Section */}
        <section className="space-y-6">
          <div className="bg-white border border-chalk rounded-2xl p-6">
            <h2 className="font-display font-700 text-lg text-black mb-4">
              Bulk Student Analysis & Email Alerts
            </h2>
            <p className="text-slate-600 text-sm mb-6">
              Upload a CSV file with student data. High-risk students will automatically receive supportive intervention emails.
            </p>
            <TeacherCSVUploader />
          </div>
        </section>

        {/* Student Selection */}
        <section className="space-y-6">
          <div className="bg-white border border-chalk rounded-2xl p-6">
            <h2 className="font-display font-700 text-lg text-black mb-4">
              Select Student to Analyze
            </h2>

            {studentSubmissions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">No student submissions found.</p>
                <p className="text-sm text-slate-500">
                  Students need to submit their information through the student dashboard first.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {studentSubmissions.map((student, index) => (
                  <button
                    key={index}
                    onClick={() => selectStudent(student)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${
          selectedStudent?.name === student.name
                        ? "border-accent bg-accent/10 text-black"
                        : "border-chalk bg-slate-100 hover:border-slate-400 text-slate-700 hover:text-black"
                    }`}
                  >
                    <div className="font-display font-600 text-sm">{student.name}</div>
                    <div className="font-mono text-xs text-slate-600 mt-1">
                      {student.student_email}
                    </div>
                    <div className="font-mono text-xs text-slate-500 mt-1">
                      Submitted {(student as any).submittedAt ? new Date((student as any).submittedAt).toLocaleDateString() : 'Recently'}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Selected Student Details & Analysis */}
        {selectedStudent && (
          <section className="space-y-6">
            {/* Student Details */}
            <div className="bg-white border border-chalk rounded-2xl p-6">
              <h3 className="font-display font-700 text-lg text-black mb-4">
                Student Details: {selectedStudent.name}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block font-display font-600 text-xs text-slate-500 uppercase tracking-wider mb-1">
                    Email
                  </label>
                  <p className="text-sm text-black">{selectedStudent.student_email}</p>
                </div>
                <div>
                  <label className="block font-display font-600 text-xs text-slate-500 uppercase tracking-wider mb-1">
                    Missed Assignments
                  </label>
                  <p className="text-sm text-black">{selectedStudent.missed_assignments}</p>
                </div>
                <div>
                  <label className="block font-display font-600 text-xs text-slate-500 uppercase tracking-wider mb-1">
                    Quiz Average
                  </label>
                  <p className="text-sm text-black">{selectedStudent.quiz_average}%</p>
                </div>
                <div>
                  <label className="block font-display font-600 text-xs text-slate-500 uppercase tracking-wider mb-1">
                    Study Engagement
                  </label>
                  <p className="text-sm text-black capitalize">{selectedStudent.activity_trend.replace('_', ' ')}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block font-display font-600 text-xs text-slate-500 uppercase tracking-wider mb-2">
                  Student Message
                </label>
                <blockquote className="border-l-2 border-chalk pl-3 text-sm text-slate-700 italic">
                  "{selectedStudent.message}"
                </blockquote>
              </div>

              {/* Analyze Button */}
              <button
                onClick={analyzeStudent}
                disabled={analyzing}
                className="w-full bg-ink text-paper font-display font-700 text-base py-4 rounded-2xl hover:bg-accent transition-colors duration-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {analyzing ? (
                  <>
                    <span className="animate-spin text-xl">⟳</span>
                    Analyzing with Gemini AI...
                  </>
                ) : (
                  <>
                    🔍 Analyze Student with Gemini AI
                  </>
                )}
              </button>
            </div>

            {/* Analysis Results */}
            {analysis && (
              <StudentCard
                data={{
                  student: selectedStudent,
                  analysis: analysis
                }}
                index={0}
              />
            )}
          </section>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-risk-high/10 border border-risk-high/30 rounded-xl px-4 py-3 text-risk-high text-sm font-mono">
            ⚠ {error}
          </div>
        )}

        {/* API Key Reminder */}
        <p className="text-center font-mono text-xs text-ink/25">
          Requires GEMINI_API_KEY in .env.local
        </p>
      </div>
    </div>
  );
}
