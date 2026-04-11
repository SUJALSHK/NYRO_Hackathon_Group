"use client";
import { useRef } from "react";
import Papa from "papaparse";
import { StudentRecord } from "@/types";

interface Props {
  onLoad: (students: StudentRecord[]) => void;
}

export default function CSVUploader({ onLoad }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rows = results.data as any[];
        const students: StudentRecord[] = rows
          .filter((r) => r.name)
          .map((r) => ({
            name: String(r.name || "").trim(),
            student_email: String(r.student_email || "").trim(),
            subject: r.subject ? String(r.subject).trim() : undefined,
            missed_assignments: Number(r.missed_assignments) || 0,
            quiz_average: Number(r.quiz_average) || 0,
            activity_trend: (r.activity_trend?.trim() || "stable") as StudentRecord["activity_trend"],
            message: String(r.message || "").trim(),
            teacher_note: r.teacher_note ? String(r.teacher_note).trim() : undefined,
          }));

        if (students.length === 0) {
          alert("No valid student rows found in CSV.");
          return;
        }
        onLoad(students);
      },
      error: () => {
        alert("Failed to parse CSV. Please check the file format.");
      },
    });

    // Reset input so same file can be re-uploaded
    e.target.value = "";
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full border-2 border-dashed border-chalk rounded-xl py-8 flex flex-col items-center gap-2 hover:border-ink/30 hover:bg-ink/[0.02] transition-all duration-200 group cursor-pointer"
      >
        <span className="text-3xl group-hover:scale-110 transition-transform duration-200">
          📁
        </span>
        <span className="font-display font-600 text-sm text-ink/50 group-hover:text-ink/70">
          Click to upload CSV
        </span>
        <span className="font-mono text-xs text-ink/30">
          name, student_email, subject, missed_assignments, quiz_average, activity_trend, message,
          teacher_note
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
