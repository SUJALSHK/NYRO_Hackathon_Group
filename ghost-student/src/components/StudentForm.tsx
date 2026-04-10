"use client";
import { useState } from "react";
import { StudentRecord } from "@/types";

interface Props {
  onAdd: (student: StudentRecord) => void;
}

const EMPTY: StudentRecord = {
  name: "",
  student_email: "",
  missed_assignments: 0,
  quiz_average: 0,
  activity_trend: "stable",
  message: "",
  teacher_note: "",
};

export default function StudentForm({ onAdd }: Props) {
  const [form, setForm] = useState<StudentRecord>(EMPTY);
  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "missed_assignments" || name === "quiz_average"
          ? Number(value)
          : value,
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setError("Student name is required."); return; }
    if (!form.student_email.trim() || !form.student_email.includes("@")) {
      setError("A valid student email is required."); return;
    }
    if (form.quiz_average < 0 || form.quiz_average > 100) {
      setError("Quiz average must be between 0 and 100."); return;
    }
    if (!form.message.trim()) { setError("Student message is required."); return; }
    setError("");
    onAdd({ ...form });
    setForm(EMPTY);
  }

  const inputClass =
    "w-full bg-paper border border-chalk rounded-xl px-4 py-2.5 text-sm text-ink font-body placeholder:text-ink/30 focus:outline-none focus:border-ink/40 transition-colors";
  const labelClass =
    "block font-display font-600 text-xs text-ink/50 uppercase tracking-wider mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Student Name *</label>
          <input name="name" value={form.name} onChange={handleChange}
            placeholder="e.g. Alex" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>
            Student Email *
            <span className="ml-2 normal-case text-risk-high font-mono tracking-normal">
              — used for high-risk alerts
            </span>
          </label>
          <input type="email" name="student_email" value={form.student_email}
            onChange={handleChange} placeholder="student@school.edu" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Activity Trend</label>
          <select name="activity_trend" value={form.activity_trend}
            onChange={handleChange} className={inputClass}>
            <option value="up">↑ Up</option>
            <option value="stable">→ Stable</option>
            <option value="slightly_down">↘ Slightly Down</option>
            <option value="down">↓ Down</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Missed</label>
            <input type="number" name="missed_assignments" value={form.missed_assignments}
              onChange={handleChange} min={0} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Quiz Avg %</label>
            <input type="number" name="quiz_average" value={form.quiz_average}
              onChange={handleChange} min={0} max={100} className={inputClass} />
          </div>
        </div>
      </div>
      <div>
        <label className={labelClass}>Student Message *</label>
        <textarea name="message" value={form.message} onChange={handleChange} rows={2}
          placeholder="What the student shared about how they're doing…"
          className={inputClass + " resize-none"} />
      </div>
      <div>
        <label className={labelClass}>Teacher Note (optional)</label>
        <input name="teacher_note" value={form.teacher_note} onChange={handleChange}
          placeholder="Any private observations about this student…" className={inputClass} />
      </div>
      {error && <p className="text-risk-high text-sm font-mono">{error}</p>}
      <button type="submit"
        className="w-full bg-ink text-paper font-display font-600 text-sm py-3 rounded-xl hover:bg-accent transition-colors duration-200">
        + Add Student
      </button>
    </form>
  );
}
