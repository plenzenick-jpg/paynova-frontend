"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    // Password reset API will be connected here.
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 1000);
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb]">
      <div className="flex min-h-screen items-center justify-center px-5 py-8">
        <div className="w-full max-w-[460px]">
          {/* LOGO */}
          <Link
            href="/"
            className="mx-auto mb-8 flex w-fit items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635bff] text-sm font-black text-white shadow-lg shadow-[#635bff]/20">
              P
            </div>

            <span className="text-xl font-black tracking-[-0.04em] text-[#080b16]">
              PayNova
            </span>
          </Link>

          {/* CARD */}
          <div className="rounded-[30px] border border-gray-200/80 bg-white p-7 shadow-[0_25px_80px_rgba(16,24,40,0.08)] sm:p-10">
            {!sent ? (
              <>
                {/* HEADER */}
                <div>
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#635bff]/10 text-xl">
                    🔐
                  </div>

                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635bff]">
                    Account recovery
                  </p>

                  <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] text-[#080b16] sm:text-4xl">
                    Forgot your password?
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-gray-500">
                    No worries. Enter the email address connected to your
                    PayNova account and we&apos;ll send you instructions to
                    reset your password.
                  </p>
                </div>

                {/* ERROR */}
                {error && (
                  <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
                    {error}
                  </div>
                )}

                {/* FORM */}
                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-xs font-bold text-gray-700"
                    >
                      Email address
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="h-14 w-full rounded-2xl border border-gray-200 bg-gray-50/70 px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#080b16] text-sm font-black text-white shadow-lg shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-[#171b2b] disabled:cursor-wait disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        Sending instructions...
                      </>
                    ) : (
                      <>
                        Send reset instructions
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>
                </form>

                {/* BACK */}
                <Link
                  href="/login"
                  className="mt-7 flex items-center justify-center gap-2 text-xs font-bold text-gray-400 transition hover:text-[#635bff]"
                >
                  <span>←</span>
                  Back to sign in
                </Link>
              </>
            ) : (
              /* SUCCESS STATE */
              <div className="py-4 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-emerald-50 text-2xl text-emerald-600">
                  ✓
                </div>

                <p className="mt-7 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">
                  Check your inbox
                </p>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] text-[#080b16]">
                  Reset instructions sent.
                </h1>

                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-500">
                  If an account exists for{" "}
                  <strong className="font-bold text-gray-700">
                    {email}
                  </strong>
                  , you&apos;ll receive instructions to reset your password.
                </p>

                <div className="mt-7 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-left">
                  <p className="text-xs font-bold text-gray-700">
                    Didn&apos;t receive the email?
                  </p>

                  <ul className="mt-2 space-y-1 text-[11px] leading-5 text-gray-400">
                    <li>• Check your spam or junk folder.</li>
                    <li>• Make sure the email address is correct.</li>
                    <li>• Give the message a few moments to arrive.</li>
                  </ul>
                </div>

                <Link
                  href="/login"
                  className="mt-7 flex h-13 w-full items-center justify-center rounded-2xl bg-[#080b16] text-sm font-black text-white transition hover:bg-[#171b2b]"
                >
                  Return to sign in
                </Link>

                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 text-xs font-bold text-[#635bff] hover:text-[#5147e8]"
                >
                  Try another email
                </button>
              </div>
            )}
          </div>

          <p className="mt-5 text-center text-[10px] leading-5 text-gray-400">
            PayNova will never ask you to share your password or reset code
            with another person.
          </p>
        </div>
      </div>
    </main>
  );
}