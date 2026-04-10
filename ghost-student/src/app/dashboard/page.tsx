"use client";
import { useState } from "react";
import Link from "next/link";
import { StudentRecord, StudentAnalysis, AnalysisResult } from "@/types";
import StudentForm from "@/components/StudentForm";
import CSVUploader from "@/components/CSVUploader";
import StudentQueue from "@/components/StudentQueue";
import StudentCard from "@/components/StudentCard";
import { SAMPLE_STUDENTS } from "@/components/sampleData";

type InputMode = "manual" | "csv";

export default function DashboardPage() {
  const [inputMode, setInputMode] = useState<InputMode>("manual");
  const [queue, setQueue] = useState<StudentRecord[]>([]);
  const [results, setResults] = useState<StudentAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCount, setLoadingCount] = useState(0);
  const [error, setError] = useState("");

  function addStudent(student: StudentRecord) {
    setQueue((prev) => [...prev, student]);
  }

  function removeStudent(index: number) {
    setQueue((prev) => prev.filter((_, i) => i !== index));
  }

  function loadCSV(students: StudentRecord[]) {
    setQueue(students);
  }

  function loadSampleData() {
    setQueue(SAMPLE_STUDENTS);
  }

  function clearAll() {
    setQueue([]);
    setResults([]);
    setError("");
  }

  async function analyze() {
    if (queue.length === 0) {
      setError("Add at least one student before analyzing.");
      return;
    }
    setError("");
    setLoading(true);
    setLoadingCount(queue.length);
    setResults([]);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(queue),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "API error");
      }

      const analysisResults: AnalysisResult[] = Array.isArray(data)
        ? data
        : [data];

      const combined: StudentAnalysis[] = queue.map((student, i) => ({
        student,
        analysis: analysisResults[i] || {
          risk_level: "medium",
          reason: "No analysis returned.",
          teacher_action: "Review manually.",
          confidence_note: "Incomplete response.",
        },
      }));

      setResults(combined);
      setQueue([]);

      // Auto-send alert emails to all high-risk students with an email address
      const highRisk = combined.filter(
        (item) => item.analysis.risk_level === "high" && item.student.student_email
      );

      if (highRisk.length > 0) {
        const emailPromises = highRisk.map(async (item) => {
          try {
            const emailRes = await fetch("/api/send-alert", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ student: item.student, analysis: item.analysis }),
            });
            const emailData = await emailRes.json();
            return { name: item.student.name, success: emailRes.ok, error: emailRes.ok ? undefined : emailData.error };
          } catch (e) {
            return { name: item.student.name, success: false, error: e instanceof Error ? e.message : "Unknown" };
          }
        });

        const emailResults = await Promise.all(emailPromises);

        setResults((prev) =>
          prev.map((item) => {
            if (item.analysis.risk_level !== "high") return item;
            const result = emailResults.find((r) => r.name === item.student.name);
            if (!result) return item;
            return { ...item, emailSent: result.success, emailError: result.error };
          })
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(`Analysis failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  async function generateMessage(index: number) {
    const item = results[index];
    if (!item) return;

    setResults((prev) =>
      prev.map((r, i) => (i === index ? { ...r, loadingMessage: true } : r))
    );

    try {
      const res = await fetch("/api/generate-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student: item.student, analysis: item.analysis }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "API error");

      setResults((prev) =>
        prev.map((r, i) =>
          i === index
            ? { ...r, generatedMessage: data.message, loadingMessage: false }
            : r
        )
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setResults((prev) =>
        prev.map((r, i) =>
          i === index
            ? {
                ...r,
                generatedMessage: `Error: ${msg}`,
                loadingMessage: false,
              }
            : r
        )
      );
    }
  }

  // Summary counts
  const high = results.filter((r) => r.analysis.risk_level === "high").length;
  const medium = results.filter((r) => r.analysis.risk_level === "medium").length;
  const low = results.filter((r) => r.analysis.risk_level === "low").length;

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
          Teacher Dashboard
        </h1>
        {results.length > 0 && (
          <button
            onClick={clearAll}
            className="font-mono text-xs text-ink/40 hover:text-risk-high transition-colors"
          >
            Clear all
          </button>
        )}
        {results.length === 0 && <div className="w-16" />}
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">

        {/* Results section — shown when analysis is done */}
        {results.length > 0 && (
          <section className="space-y-6">
            {/* Summary bar */}
            <div className="bg-ink text-paper rounded-2xl p-5 flex flex-wrap gap-6 items-center">
              <div>
                <p className="font-display font-700 text-xl">{results.length}</p>
                <p className="font-mono text-xs text-paper/50">students analyzed</p>
              </div>
              <div className="w-px h-8 bg-paper/10 hidden sm:block" />
              <div>
                <p className="font-display font-700 text-xl text-risk-high">{high}</p>
                <p className="font-mono text-xs text-paper/50">high risk</p>
              </div>
              <div>
                <p className="font-display font-700 text-xl text-risk-medium">{medium}</p>
                <p className="font-mono text-xs text-paper/50">medium risk</p>
              </div>
              <div>
                <p className="font-display font-700 text-xl text-risk-low">{low}</p>
                <p className="font-mono text-xs text-paper/50">low risk</p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={() => { setResults([]); setQueue([]); }}
                  className="font-mono text-xs text-paper/50 hover:text-paper transition-colors border border-paper/20 rounded-lg px-3 py-1.5"
                >
                  Analyze more →
                </button>
              </div>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results
                .sort((a, b) => {
                  const order = { high: 0, medium: 1, low: 2 };
                  return order[a.analysis.risk_level] - order[b.analysis.risk_level];
                })
                .map((item, i) => (
                  <StudentCard
                    key={i}
                    data={item}
                    index={i}
                    onGenerateMessage={generateMessage}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Input section */}
        {results.length === 0 && (
          <section className="space-y-6">
            {/* Mode tabs */}
            <div className="bg-chalk rounded-2xl p-1 flex gap-1">
              {(["manual", "csv"] as InputMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setInputMode(mode)}
                  className={`flex-1 py-2.5 rounded-xl font-display font-600 text-sm transition-all duration-200 ${
                    inputMode === mode
                      ? "bg-white text-ink shadow-sm"
                      : "text-ink/40 hover:text-ink/60"
                  }`}
                >
                  {mode === "manual" ? "✏️  Manual Entry" : "📁  Upload CSV"}
                </button>
              ))}
            </div>

            {/* Input panel */}
            <div className="bg-white border border-chalk rounded-2xl p-6 space-y-5">
              {inputMode === "manual" ? (
                <StudentForm onAdd={addStudent} />
              ) : (
                <CSVUploader onLoad={loadCSV} />
              )}

              {/* Sample data shortcut */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-chalk" />
                <button
                  onClick={loadSampleData}
                  className="font-mono text-xs text-ink/40 hover:text-ink transition-colors whitespace-nowrap"
                >
                  or load sample demo data
                </button>
                <div className="flex-1 h-px bg-chalk" />
              </div>
            </div>

            {/* Queue */}
            {queue.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-700 text-sm text-ink/60 uppercase tracking-wider">
                    Queue · {queue.length} student{queue.length !== 1 ? "s" : ""}
                  </h2>
                  <button
                    onClick={() => setQueue([])}
                    className="font-mono text-xs text-ink/30 hover:text-risk-high transition-colors"
                  >
                    Clear queue
                  </button>
                </div>
                <StudentQueue students={queue} onRemove={removeStudent} />
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-risk-high/10 border border-risk-high/30 rounded-xl px-4 py-3 text-risk-high text-sm font-mono">
                ⚠ {error}
              </div>
            )}

            {/* Analyze button */}
            <button
              onClick={analyze}
              disabled={loading || queue.length === 0}
              className="w-full bg-ink text-paper font-display font-700 text-base py-4 rounded-2xl hover:bg-accent transition-colors duration-200 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <span className="animate-spin text-xl">⟳</span>
                  Analyzing {loadingCount} student{loadingCount !== 1 ? "s" : ""} — one at a time…
                </>
              ) : (
                <>
                  🔍 Analyze {queue.length > 0 ? `${queue.length} ` : ""}Student{queue.length !== 1 ? "s" : ""} with Gemini AI
                </>
              )}
            </button>

            {/* API key reminder */}
            <p className="text-center font-mono text-xs text-ink/25">
              Requires GEMINI_API_KEY in .env.local
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
