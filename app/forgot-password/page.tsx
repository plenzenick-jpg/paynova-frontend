"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: normalizedEmail,
          }),
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : data?.detail?.message;

        throw new Error(
          detail ||
            "Unable to process your password reset request.",
        );
      }

      setEmail(normalizedEmail);
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setSent(false);
    setError("");
    setEmail("");
  }

  return (
    <main className="min-h-screen bg-[#f5faf7] text-[#102018]">
      <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-[480px]">
          {/* BRAND */}

          <Link
            href="/"
            className="mx-auto mb-7 flex w-fit items-center gap-3 transition-opacity hover:opacity-80"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-sm font-black text-white shadow-lg shadow-emerald-600/20">
              P
            </div>

            <span className="text-xl font-black tracking-[-0.045em] text-[#102018]">
              PayNova
            </span>
          </Link>

          {/* CARD */}

          <div className="overflow-hidden rounded-[30px] border border-gray-200/80 bg-white p-6 shadow-[0_25px_80px_rgba(16,40,28,0.08)] sm:p-9">
            {!sent ? (
              <>
                {/* HEADER */}

                <div>
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-xl">
                    🔐
                  </div>

                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">
                    Account recovery
                  </p>

                  <h1 className="mt-3 text-[30px] font-black tracking-[-0.055em] text-[#102018] sm:text-4xl">
                    Forgot your password?
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-gray-500">
                    Enter the email address connected to your
                    PayNova account. If an account exists, we&apos;ll
                    send secure instructions to reset your password.
                  </p>
                </div>

                {/* ERROR */}

                {error && (
                  <div
                    role="alert"
                    className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                        !
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-black text-red-700">
                          Reset request failed
                        </p>

                        <p className="mt-1 break-words text-xs font-medium leading-5 text-red-600">
                          {error}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* FORM */}

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-xs font-black text-gray-700"
                    >
                      Email address
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      spellCheck={false}
                      autoCapitalize="none"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);

                        if (error) {
                          setError("");
                        }
                      }}
                      disabled={loading}
                      className="h-14 w-full rounded-2xl border border-gray-200 bg-gray-50/70 px-4 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#102018] text-sm font-black text-white shadow-lg shadow-emerald-950/10 transition hover:-translate-y-0.5 hover:bg-[#183524] active:translate-y-0 disabled:cursor-wait disabled:opacity-60"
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
                  className="mt-7 flex min-h-10 items-center justify-center gap-2 text-xs font-bold text-gray-400 transition hover:text-emerald-700"
                >
                  <span aria-hidden="true">←</span>
                  Back to sign in
                </Link>
              </>
            ) : (
              /* SUCCESS STATE */

              <div className="py-3 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-emerald-50 text-2xl font-black text-emerald-600">
                  ✓
                </div>

                <p className="mt-7 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">
                  Check your inbox
                </p>

                <h1 className="mt-3 text-[30px] font-black tracking-[-0.055em] text-[#102018]">
                  Reset instructions sent.
                </h1>

                <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-500">
                  If an account exists for{" "}
                  <strong className="break-all font-bold text-gray-700">
                    {email}
                  </strong>
                  , you&apos;ll receive instructions to reset your
                  password.
                </p>

                {/* SECURITY NOTICE */}

                <div className="mt-7 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-left">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm shadow-sm">
                      ✉
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-black text-gray-700">
                        Didn&apos;t receive the email?
                      </p>

                      <ul className="mt-2 space-y-1 text-[11px] leading-5 text-gray-400">
                        <li>• Check your spam or junk folder.</li>
                        <li>
                          • Make sure the email address is correct.
                        </li>
                        <li>
                          • Give the message a few moments to arrive.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* RETURN TO LOGIN */}

                <Link
                  href="/login"
                  className="mt-7 flex h-[52px] w-full items-center justify-center rounded-2xl bg-[#102018] text-sm font-black text-white transition hover:bg-[#183524]"
                >
                  Return to sign in
                </Link>

                {/* TRY ANOTHER EMAIL */}

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-5 min-h-9 px-3 text-xs font-bold text-emerald-700 transition hover:text-emerald-800"
                >
                  Try another email
                </button>
              </div>
            )}
          </div>

          {/* SECURITY FOOTER */}

          <div className="mt-5 flex items-start justify-center gap-2 px-3 text-center">
            <span className="mt-0.5 text-[11px] text-gray-400">
              🔒
            </span>

            <p className="max-w-md text-[10px] leading-5 text-gray-400">
              PayNova will never ask you to share your password or
              password reset code with another person.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}