"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthMode = "login" | "signup";

const initialLogin = {
  email: "",
  password: "",
};

const initialSignup = {
  name: "",
  email: "",
  password: "",
};

export default function TeacherAuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [signupForm, setSignupForm] = useState(initialSignup);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const endpoint =
      mode === "login"
        ? "/api/teacher-auth/login"
        : "/api/teacher-auth/signup";
    const payload = mode === "login" ? loginForm : signupForm;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Authentication failed.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper flex flex-col">
      <header className="border-b border-chalk px-8 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="font-display font-700 text-sm tracking-widest uppercase text-ink/60 hover:text-ink transition-colors"
        >
          ← GSPS
        </Link>
        <span className="font-mono text-xs text-ink/30">
          Teacher access
        </span>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-stretch">
          <section className="text-ink flex flex-col justify-center">
            <div className="inline-flex items-center gap-3 bg-white text-paper px-6 py-2.5 rounded-full text-sm font-mono tracking-wider mb-8 w-fit">
              <span className="w-2 h-2 bg-risk-low rounded-full" />
              Teacher sign-in with @mnsu.edu email
            </div>
            <h1 className="font-display font-800 text-[clamp(2.8rem,7vw,5rem)] leading-[0.95] tracking-tight mb-6">
              Secure teacher
              <br />
              <span className="text-accent">dashboard access</span>
            </h1>
            <p className="text-ink/70 text-lg leading-relaxed max-w-xl">
              Create a teacher account with your MNSU email, sign in, and jump
              straight into the intervention dashboard. Only
              {" "}teachers using <span className="text-accent font-semibold">@mnsu.edu</span>
              {" "}addresses can access this MVP flow.
            </p>
          </section>

          <section className="bg-white border border-chalk rounded-[2rem] p-8 shadow-2xl">
            <div className="flex gap-3 mb-8">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`flex-1 rounded-2xl px-5 py-3 font-display font-700 transition-colors ${
                  mode === "login"
                    ? "bg-paper text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className={`flex-1 rounded-2xl px-5 py-3 font-display font-700 transition-colors ${
                  mode === "signup"
                    ? "bg-accent text-paper"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === "signup" && (
                <div>
                  <label className="block font-display font-600 text-sm text-black mb-2">
                    Teacher Name
                  </label>
                  <input
                    type="text"
                    value={signupForm.name}
                    onChange={(e) =>
                      setSignupForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-chalk bg-slate-50 px-5 py-4 text-black focus:outline-none focus:border-accent transition-colors"
                    placeholder="Ms. Taylor"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  Teacher Email
                </label>
                <input
                  type="email"
                  value={mode === "login" ? loginForm.email : signupForm.email}
                  onChange={(e) =>
                    mode === "login"
                      ? setLoginForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      : setSignupForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                  }
                  className="w-full rounded-2xl border border-chalk bg-slate-50 px-5 py-4 text-black focus:outline-none focus:border-accent transition-colors"
                  placeholder="teacher@mnsu.edu"
                  required
                />
              </div>

              <div>
                <label className="block font-display font-600 text-sm text-black mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={
                    mode === "login" ? loginForm.password : signupForm.password
                  }
                  onChange={(e) =>
                    mode === "login"
                      ? setLoginForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      : setSignupForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                  }
                  className="w-full rounded-2xl border border-chalk bg-slate-50 px-5 py-4 text-black focus:outline-none focus:border-accent transition-colors"
                  placeholder="Enter a password"
                  required
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-risk-high/30 bg-risk-high/10 px-4 py-3 text-sm font-mono text-risk-high">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-2xl px-6 py-4 font-display font-700 text-lg transition-all ${
                  mode === "login"
                    ? "bg-paper text-white hover:bg-accent"
                    : "bg-accent text-paper hover:bg-paper hover:text-white"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Login to Teacher Dashboard"
                    : "Create Teacher Account"}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-500 leading-relaxed">
              This MVP stores teacher accounts locally for demo use, and only
              {" "}<span className="font-semibold text-slate-700">@mnsu.edu</span>
              {" "}accounts are allowed.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
