"use client";
import { useState } from "react";
import Link from "next/link";

export default function StudentDashboardPage() {
  const [studentData, setStudentData] = useState({
    name: "",
    email: "",
    missedAssignments: "",
    quizAverage: "",
    activityTrend: "stable",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === "missedAssignments" || name === "quizAverage") {
      const digitsOnly = value.replace(/\D/g, "");
      const normalizedValue =
        digitsOnly === "" ? "" : String(Number(digitsOnly));

      setStudentData((prev) => ({
        ...prev,
        [name]: normalizedValue,
      }));
      return;
    }

    setStudentData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("/api/student-submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentData),
      });

      const result = await response.json();

      if (response.ok) {
        alert(result.message);
        // Reset form
        setStudentData({
          name: "",
          email: "",
          missedAssignments: "",
          quizAverage: "",
          activityTrend: "stable",
          message: "",
        });
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      alert("Failed to submit. Please try again.");
      console.error("Submission error:", error);
    }
  };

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
          Student Dashboard
        </h1>
        <div className="w-16" />
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome */}
        <div className="text-center">
          <h2 className="font-display font-800 text-3xl text-ink mb-4">
            Student Self-Assessment
          </h2>
          <p className="text-ink/60 text-lg">
            Help your teacher understand how you're doing by sharing your current status.
          </p>
        </div>

        {/* Info Card */}
        <div className="bg-chalk text-ink rounded-2xl p-6">
          <h3 className="font-display font-700 text-lg mb-3">Why share this information?</h3>
          <ul className="space-y-2 text-sm">
            <li>• Helps teachers identify students who need extra support early</li>
            <li>• Allows you to communicate challenges you're facing</li>
            <li>• Enables personalized assistance and resources</li>
            <li>• All information is kept confidential</li>
          </ul>
        </div>

        {/* Form */}
        <div className="bg-white border border-chalk rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={studentData.name}
                  onChange={handleChange}
                  className="w-full bg-paper border border-chalk rounded-xl px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-accent transition-colors"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  Your Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={studentData.email}
                  onChange={handleChange}
                  className="w-full bg-paper border border-chalk rounded-xl px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-accent transition-colors"
                  placeholder="your.email@school.edu"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  Assignments I've missed
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  name="missedAssignments"
                  value={studentData.missedAssignments}
                  onChange={handleChange}
                  min="0"
                  className="w-full bg-paper border border-chalk rounded-xl px-4 py-3 text-sm text-ink focus:outline-none focus:border-accent transition-colors"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  My current quiz average
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  name="quizAverage"
                  value={studentData.quizAverage}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  className="w-full bg-paper border border-chalk rounded-xl px-4 py-3 text-sm text-ink focus:outline-none focus:border-accent transition-colors"
                  placeholder="85"
                />
              </div>
              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  My study engagement
                </label>
                <select
                  name="activityTrend"
                  value={studentData.activityTrend}
                  onChange={handleChange}
                  className="w-full bg-paper border border-chalk rounded-xl px-4 py-3 text-sm text-ink focus:outline-none focus:border-accent transition-colors"
                >
                  <option value="up">Getting better ↑</option>
                  <option value="stable">Staying consistent →</option>
                  <option value="slightly_down">A bit behind ↘</option>
                  <option value="down">Struggling ↓</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-display font-600 text-sm text-black mb-2">
                How are you feeling about your studies? (Share anything you'd like your teacher to know)
              </label>
              <textarea
                name="message"
                value={studentData.message}
                onChange={handleChange}
                rows={4}
                className="w-full bg-paper border border-chalk rounded-xl px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:outline-none focus:border-accent transition-colors resize-none"
                placeholder="I'm finding the math homework challenging, or I've been sick and falling behind, or I'm doing great and want to take on more advanced work..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-accent text-paper font-display font-600 text-base py-4 rounded-xl hover:bg-ink transition-colors duration-200"
            >
              Submit My Information
            </button>
          </form>
        </div>

        {/* Info */}
        <div className="bg-ink text-paper rounded-2xl p-6 text-center">
          <p className="font-display font-600 text-lg mb-2">Your privacy matters</p>
          <p className="text-paper/80 text-sm">
            This information helps your teacher identify students who might need extra support.
            All data is kept confidential and used only to improve your learning experience.
          </p>
        </div>
      </div>
    </div>
  );
}
