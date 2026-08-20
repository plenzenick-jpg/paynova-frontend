"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  const requirements = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const passwordIsStrong = requirements.every(
    (requirement) => requirement.valid,
  );

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!passwordIsStrong) {
      setError("Please meet all password requirements.");
      return;
    }

    if (!passwordsMatch) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    // Reset-password API will be connected here.
    setTimeout(() => {
      setLoading(false);
      setCompleted(true);
    }, 1000);
  }

  if (completed) {
    return (
      <main className="min-h-screen bg-[#f6f7fb]">
        <div className="flex min-h-screen items-center justify-center px-5 py-8">
          <div className="w-full max-w-[460px]">
            <Brand />

            <div className="rounded-[30px] border border-gray-200/80 bg-white p-8 text-center shadow-[0_25px_80px_rgba(16,24,40,0.08)] sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-emerald-50 text-2xl font-black text-emerald-600">
                ✓
              </div>

              <p className="mt-7 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">
                Password updated
              </p>

              <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] text-[#080b16] sm:text-4xl">
                You&apos;re all set.
              </h1>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-500">
                Your PayNova password has been updated successfully. You can
                now sign in using your new password.
              </p>

              <Link
                href="/login"
                className="mt-8 flex h-14 w-full items-center justify-center rounded-2xl bg-[#080b16] text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#171b2b]"
              >
                Continue to sign in
                <span className="ml-3 text-lg">→</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb]">
      <div className="flex min-h-screen items-center justify-center px-5 py-8">
        <div className="w-full max-w-[460px]">
          <Brand />

          <div className="rounded-[30px] border border-gray-200/80 bg-white p-7 shadow-[0_25px_80px_rgba(16,24,40,0.08)] sm:p-10">
            {/* HEADER */}
            <div>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#635bff]/10 text-xl">
                🔑
              </div>

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635bff]">
                Secure your account
              </p>

              <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] text-[#080b16] sm:text-4xl">
                Create a new password.
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Choose a strong password that you haven&apos;t used for another
                account.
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
              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-bold text-gray-700"
                >
                  New password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-14 w-full rounded-2xl border border-gray-200 bg-gray-50/70 px-4 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-wide text-[#635bff]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* REQUIREMENTS */}
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-[11px] font-bold text-gray-600">
                  Password requirements
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {requirements.map((requirement) => (
                    <div
                      key={requirement.label}
                      className="flex items-center gap-2"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-black ${
                          requirement.valid
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-gray-200 text-gray-400"
                        }`}
                      >
                        {requirement.valid ? "✓" : "•"}
                      </span>

                      <span
                        className={`text-[10px] ${
                          requirement.valid
                            ? "font-semibold text-emerald-600"
                            : "text-gray-400"
                        }`}
                      >
                        {requirement.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-xs font-bold text-gray-700"
                >
                  Confirm new password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    className={`h-14 w-full rounded-2xl border bg-gray-50/70 px-4 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-4 ${
                      confirmPassword.length > 0 && !passwordsMatch
                        ? "border-red-200 focus:border-red-400 focus:ring-red-100"
                        : passwordsMatch
                          ? "border-emerald-200 focus:border-emerald-400 focus:ring-emerald-100"
                          : "border-gray-200 hover:border-gray-300 focus:border-[#635bff] focus:ring-[#635bff]/10"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase tracking-wide text-[#635bff]"
                  >
                    {showConfirm ? "Hide" : "Show"}
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className={`mt-2 text-[10px] font-bold ${
                      passwordsMatch ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {passwordsMatch
                      ? "Passwords match."
                      : "Passwords do not match."}
                  </p>
                )}
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#080b16] text-sm font-black text-white shadow-lg shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-[#171b2b] disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                    Updating password...
                  </>
                ) : (
                  <>
                    Update password
                    <span className="text-lg">→</span>
                  </>
                )}
              </button>
            </form>

            {/* SECURITY */}
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-xs shadow-sm">
                🛡
              </div>

              <div>
                <p className="text-xs font-bold text-gray-700">
                  Keep your account protected
                </p>

                <p className="mt-1 text-[10px] leading-5 text-gray-400">
                  Never reuse your PayNova password on another website.
                </p>
              </div>
            </div>

            <Link
              href="/login"
              className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-gray-400 transition hover:text-[#635bff]"
            >
              <span>←</span>
              Back to sign in
            </Link>
          </div>

          <p className="mt-5 text-center text-[10px] leading-5 text-gray-400">
            Your security is important to us. Never share your password or
            recovery code with anyone.
          </p>
        </div>
      </div>
    </main>
  );
}

function Brand() {
  return (
    <Link href="/" className="mx-auto mb-8 flex w-fit items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635bff] text-sm font-black text-white shadow-lg shadow-[#635bff]/20">
        P
      </div>

      <span className="text-xl font-black tracking-[-0.04em] text-[#080b16]">
        PayNova
      </span>
    </Link>
  );
}