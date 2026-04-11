"use client";
import { useState } from "react";
import { StudentRecord } from "@/types";

interface Props {
  onAdd: (student: StudentRecord) => void;
}

const EMPTY: StudentRecord = {
  name: "",
  student_email: "",
  subject: "",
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
    "w-full bg-paper border-2 border-chalk rounded-2xl px-6 py-4 text-base text-ink font-body placeholder:text-ink/40 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all duration-200";
  const labelClass =
    "block font-display font-600 text-base text-ink/80 uppercase tracking-wider mb-3";
  const selectClass =
    "w-full bg-paper border-2 border-chalk rounded-2xl px-6 py-4 text-base text-ink font-body focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all duration-200";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Student Name *</label>
          <input name="name" value={form.name} onChange={handleChange}
            placeholder="e.g. Alex Johnson" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Student Email *</label>
          <input type="email" name="student_email" value={form.student_email}
            onChange={handleChange} placeholder="student@school.edu" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Subject</label>
          <input name="subject" value={form.subject} onChange={handleChange}
            placeholder="e.g. Math, English, Science" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Activity Trend</label>
          <select name="activity_trend" value={form.activity_trend}
            onChange={handleChange} className={selectClass}>
            <option value="up">📈 Up - Improving</option>
            <option value="stable">➡️ Stable - Consistent</option>
            <option value="slightly_down">📉 Slightly Down - Minor concerns</option>
            <option value="down">🔻 Down - Significant concerns</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Missed Assignments</label>
          <input type="number" name="missed_assignments" value={form.missed_assignments}
            onChange={handleChange} min={0} placeholder="0" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Quiz Average %</label>
          <input type="number" name="quiz_average" value={form.quiz_average}
            onChange={handleChange} min={0} max={100} placeholder="85" className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass}>Student Message *</label>
        <textarea name="message" value={form.message} onChange={handleChange} rows={4}
          placeholder="What has the student shared about how they're doing? Any concerns, challenges, or positive updates..."
          className={inputClass + " resize-none"} />
      </div>
      <div>
        <label className={labelClass}>Teacher Notes (optional)</label>
        <input name="teacher_note" value={form.teacher_note} onChange={handleChange}
          placeholder="Any additional observations about this student..." className={inputClass} />
      </div>
      {error && <p className="text-risk-high text-base font-mono bg-risk-high/10 border border-risk-high/30 rounded-xl px-4 py-3">{error}</p>}
      <button type="submit"
        className="w-full bg-accent text-paper font-display font-700 text-lg py-5 rounded-2xl hover:bg-ink hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-3">
        <span>+ Add Student</span>
        <span className="text-xl">📝</span>
      </button>
    </form>
  );
}
