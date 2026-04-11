"use client";
import { useState, useRef } from "react";
import { StudentRecord, AnalysisResult } from "@/types";

interface CSVUploadResult {
  totalRows: number;
  validRows: number;
  highRiskCount: number;
  mediumRisk: number;
  lowRisk: number;
  emailsSent: number;
  emailsFailed: number;
  rowsSkipped: number;
  skippedRowDetails?: Array<{
    rowNumber: number;
    reason: string;
  }>;
  results: Array<{
    student: StudentRecord;
    analysis: AnalysisResult;
    finalRisk: "LOW" | "MEDIUM" | "HIGH";
    shortReason: string;
    emailSent?: boolean;
    emailError?: string;
  }>;
}

interface Props {
  onResults?: (results: CSVUploadResult) => void;
}

export default function TeacherCSVUploader({ onResults }: Props) {
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<CSVUploadResult | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    setResults(null);

    try {
      const formData = new FormData();
      formData.append("csv", file);

      const response = await fetch("/api/upload-csv", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setResults(data);
      onResults?.(data);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }

    // Reset input
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full border-2 border-dashed border-chalk rounded-xl py-8 flex flex-col items-center gap-2 hover:border-slate-400 hover:bg-slate-50 transition-all duration-200 group cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
            📊
          </span>
          <span className="font-display font-600 text-sm text-slate-700 group-hover:text-black">
            {uploading ? "Processing CSV..." : "Upload Student CSV for Analysis"}
          </span>
          <span className="font-mono text-xs text-slate-500 text-center px-4">
            CSV headers must be exactly: name, student_email, subject, missed_assignments, quiz_average, activity_trend, message, teacher_note
          </span>
          <span className="font-mono text-xs text-accent">
            Teacher email settings come from environment variables, not the CSV file
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>

      {error && (
        <div className="bg-risk-high/10 border border-risk-high/30 rounded-xl px-4 py-3 text-risk-high text-sm font-mono">
          ⚠ {error}
        </div>
      )}

      {results && (
        <div className="bg-white border border-chalk rounded-2xl p-6 space-y-4">
          <h3 className="font-display font-700 text-lg text-black">Analysis Complete</h3>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="font-display font-700 text-2xl text-black">{results.totalRows}</div>
              <div className="font-mono text-xs text-slate-500">Total Rows</div>
            </div>
            <div className="text-center">
              <div className="font-display font-700 text-2xl text-accent">{results.validRows}</div>
              <div className="font-mono text-xs text-slate-500">Valid Rows</div>
            </div>
            <div className="text-center">
              <div className="font-display font-700 text-2xl text-risk-high">{results.highRiskCount}</div>
              <div className="font-mono text-xs text-slate-500">High Risk</div>
            </div>
            <div className="text-center">
              <div className="font-display font-700 text-2xl text-risk-medium">{results.rowsSkipped}</div>
              <div className="font-mono text-xs text-slate-500">Rows Skipped</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="font-display font-700 text-2xl text-accent">{results.emailsSent}</div>
              <div className="font-mono text-xs text-slate-500">Emails Sent</div>
            </div>
            <div className="text-center">
              <div className="font-display font-700 text-2xl text-risk-high">{results.emailsFailed}</div>
              <div className="font-mono text-xs text-slate-500">Emails Failed</div>
            </div>
          </div>

          {results.skippedRowDetails && results.skippedRowDetails.length > 0 && (
            <div className="rounded-xl border border-risk-medium/30 bg-risk-medium/10 px-4 py-3">
              <div className="font-display font-600 text-sm text-slate-800 mb-2">
                Skipped Rows
              </div>
              <div className="space-y-1">
                {results.skippedRowDetails.map((item) => (
                  <div
                    key={`${item.rowNumber}-${item.reason}`}
                    className="font-mono text-xs text-slate-700"
                  >
                    Row {item.rowNumber}: {item.reason}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results Table */}
          <div className="space-y-2">
            <h4 className="font-display font-600 text-sm text-slate-700">Detailed Results</h4>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {results.results.map((item, index) => (
                <div key={index} className="border border-chalk rounded-lg p-4 bg-slate-50">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-display font-600 text-sm text-black">{item.student.name}</div>
                      <div className="font-mono text-xs text-slate-600">{item.student.subject} • {item.finalRisk}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.emailSent && <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded">📧 Sent</span>}
                      {item.emailError && <span className="text-xs bg-risk-high/20 text-risk-high px-2 py-1 rounded">❌ Failed</span>}
                    </div>
                  </div>
                  <div className="text-sm text-slate-700">{item.shortReason}</div>
                  {item.emailError && (
                    <div className="text-xs text-risk-high mt-1">
                      Email notice: {item.emailError}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
