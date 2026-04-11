import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-paper flex flex-col">
      {/* Top bar */}
      <header className="border-b border-chalk px-8 py-4 flex items-center justify-between">
        <span className="font-display font-700 text-sm tracking-widest uppercase text-ink/50">
          GSPS
        </span>
        <span className="font-mono text-xs text-ink/30">v1.0 · Hackathon MVP</span>
      </header>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-24 text-center">
        {/* Decorative badge */}
        <div className="inline-flex items-center gap-3 bg-ink text-paper px-6 py-2.5 rounded-full text-sm font-mono tracking-wider mb-12 animate-bounce-gentle">
          <span className="w-2 h-2 bg-risk-low rounded-full animate-pulse-soft" />
          Powered by Google Gemini AI
        </div>

        {/* Title */}
        <h1 className="font-display font-800 text-[clamp(3rem,8vw,6rem)] leading-[0.9] tracking-tight text-ink max-w-5xl mb-8">
          Ghost Student
          <br />
          <span className="text-accent">Prevention</span> System
        </h1>

        {/* Description */}
        <p className="text-ink/70 text-xl max-w-2xl leading-relaxed font-body mb-16">
          Some students go quiet before they fail. This tool helps teachers spot
          the warning signs early — using AI to analyze engagement signals and
          suggest targeted interventions.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-6 mb-20">
          <Link
            href="/teacher-auth"
            className="flex-1 group inline-flex items-center justify-center gap-4 bg-ink text-paper font-display font-700 text-lg px-10 py-5 rounded-2xl hover:bg-accent hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Teacher Dashboard
            <span className="group-hover:translate-x-2 transition-transform duration-300 text-2xl">
              →
            </span>
          </Link>
          <Link
            href="/student-dashboard"
            className="flex-1 group inline-flex items-center justify-center gap-4 bg-accent text-paper font-display font-700 text-lg px-10 py-5 rounded-2xl hover:bg-ink hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            Student Dashboard
            <span className="group-hover:translate-x-1 transition-transform duration-200">
              →
            </span>
          </Link>
        </div>

        {/* Features strip */}
        <div className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-5xl w-full text-left">
          {[
            {
              icon: "📋",
              title: "Manual Entry or CSV Upload",
              desc: "Enter students one by one or bulk-import from a CSV file with automatic risk analysis.",
            },
            {
              icon: "🤖",
              title: "Gemini-Powered Risk Analysis",
              desc: "Advanced AI analysis of engagement signals with personalized intervention recommendations.",
            },
            {
              icon: "💬",
              title: "Automated Support Messages",
              desc: "Generate and send warm, supportive messages automatically to at-risk students.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white/80 border border-chalk rounded-2xl p-8 hover:bg-white/90 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-display font-700 text-lg text-ink mb-3">
                {f.title}
              </h3>
              <p className="text-ink/60 text-base leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-chalk px-8 py-4 text-center text-ink/30 text-xs font-mono">
        Built for hackathon · Gemini AI · Next.js · TypeScript
      </footer>
    </main>
  );
}
