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
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        {/* Decorative badge */}
        <div className="inline-flex items-center gap-2 bg-ink text-paper px-4 py-1.5 rounded-full text-xs font-mono tracking-wider mb-10">
          <span className="w-1.5 h-1.5 bg-risk-low rounded-full animate-pulse-soft" />
          Powered by Google Gemini AI
        </div>

        {/* Title */}
        <h1 className="font-display font-800 text-[clamp(2.5rem,7vw,5rem)] leading-[0.92] tracking-tight text-ink max-w-4xl mb-6">
          Ghost Student
          <br />
          <span className="text-accent">Prevention</span> System
        </h1>

        {/* Description */}
        <p className="text-ink/60 text-lg max-w-xl leading-relaxed font-body mb-12">
          Some students go quiet before they fail. This tool helps teachers spot
          the warning signs early — using AI to analyze engagement signals and
          suggest targeted interventions.
        </p>

        {/* CTA */}
        <Link
          href="/dashboard"
          className="group inline-flex items-center gap-3 bg-ink text-paper font-display font-600 text-base px-8 py-4 rounded-xl hover:bg-accent transition-colors duration-200"
        >
          Open Teacher Dashboard
          <span className="group-hover:translate-x-1 transition-transform duration-200">
            →
          </span>
        </Link>

        {/* Features strip */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full text-left">
          {[
            {
              icon: "📋",
              title: "Manual Entry or CSV Upload",
              desc: "Enter students one by one or bulk-import from a CSV file.",
            },
            {
              icon: "🤖",
              title: "Gemini-Powered Risk Analysis",
              desc: "Real AI analysis of engagement signals, not a fake mock feature.",
            },
            {
              icon: "💬",
              title: "Personalized Outreach Messages",
              desc: "Generate a warm, supportive message to send directly to each student.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white/60 border border-chalk rounded-xl p-5"
            >
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="font-display font-600 text-sm text-ink mb-1">
                {f.title}
              </h3>
              <p className="text-ink/50 text-sm leading-relaxed">{f.desc}</p>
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
