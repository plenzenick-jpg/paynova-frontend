"use client";

import Link from "next/link";
import {
  Suspense,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useSearchParams } from "next/navigation";

import { resetPassword } from "@/lib/api";

/* ============================================================
   RESET PASSWORD PAGE
============================================================ */

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

/* ============================================================
   CONTENT
============================================================ */

function ResetPasswordContent() {
  const searchParams =
    useSearchParams();

  const token =
    searchParams.get("token");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirm, setShowConfirm] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [completed, setCompleted] =
    useState(false);

  const [error, setError] =
    useState("");

  const requirements = useMemo(
    () => [
      {
        label: "At least 8 characters",
        valid:
          password.length >= 8,
      },
      {
        label: "One uppercase letter",
        valid:
          /[A-Z]/.test(password),
      },
      {
        label: "One lowercase letter",
        valid:
          /[a-z]/.test(password),
      },
      {
        label: "One number",
        valid:
          /[0-9]/.test(password),
      },
      {
        label: "One special character",
        valid:
          /[^A-Za-z0-9]/.test(
            password,
          ),
      },
    ],
    [password],
  );

  const passwordScore =
    requirements.filter(
      (requirement) =>
        requirement.valid,
    ).length;

  const passwordIsStrong =
    passwordScore ===
    requirements.length;

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password ===
      confirmPassword;

  const strengthLabel =
    passwordScore <= 2
      ? "Weak"
      : passwordScore === 3
        ? "Fair"
        : passwordScore === 4
          ? "Good"
          : "Strong";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    if (!token) {
      setError(
        "This password reset link is invalid or has expired. Please request a new reset link.",
      );
      return;
    }

    if (!passwordIsStrong) {
      setError(
        "Please meet all password requirements.",
      );
      return;
    }

    if (!passwordsMatch) {
      setError(
        "Your passwords do not match.",
      );
      return;
    }

    try {
      setLoading(true);

      await resetPassword({
        token,
        new_password: password,
        confirm_password:
          confirmPassword,
      });

      setPassword("");
      setConfirmPassword("");
      setCompleted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? getFriendlyResetError(
              err.message,
            )
          : "Unable to reset your password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (completed) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-[#07080d] text-white">
        <AuthBackground />

        <div className="relative flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
          <div className="w-full max-w-[520px]">
            <AuthBrand />

            <div className="mt-8 overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.035] p-6 shadow-[0_40px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-emerald-400/10 text-2xl font-black text-emerald-300">
                ✓
              </div>

              <div className="mt-7 text-center">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-300">
                  Password updated
                </p>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] sm:text-4xl">
                  You&apos;re all set.
                </h1>

                <p className="mx-auto mt-4 max-w-md text-sm font-medium leading-7 text-white/35">
                  Your PayNova password has been
                  updated successfully. You can now
                  sign in using your new password.
                </p>
              </div>

              <Link
                href="/login"
                className="group mt-8 flex min-h-13 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#635BFF] to-[#5148E8] text-sm font-black text-white shadow-[0_15px_40px_rgba(99,91,255,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(99,91,255,0.28)]"
              >
                Continue to sign in

                <span className="text-lg transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <SecurityNote text="Your password has been securely updated. Never share your new password with anyone." />
            </div>

            <AuthFooter />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07080d] text-white">
      <AuthBackground />

      <div className="relative flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="w-full max-w-[620px]">
          <AuthBrand />

          <div className="mt-8 overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.035] shadow-[0_40px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
            {/* HEADER */}

            <div className="border-b border-white/[0.07] p-6 sm:p-9">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-[#A7A3FF]">
                  <KeyIcon />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#A7A3FF]">
                    Account security
                  </p>

                  <h1 className="mt-2 text-2xl font-black tracking-[-0.05em] sm:text-3xl">
                    Create a new password.
                  </h1>

                  <p className="mt-2 max-w-lg text-sm font-medium leading-6 text-white/35">
                    Choose a strong password that you
                    haven&apos;t used for another account.
                  </p>
                </div>
              </div>
            </div>

            {/* INVALID TOKEN */}

            {!token && (
              <div className="p-6 sm:p-9">
                <div className="rounded-2xl border border-red-400/15 bg-red-500/[0.07] p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-xs font-black text-red-300">
                      !
                    </div>

                    <div>
                      <p className="text-xs font-black text-red-300">
                        Invalid reset link
                      </p>

                      <p className="mt-1 text-[10px] font-medium leading-5 text-red-200/50">
                        This password reset link is
                        missing or invalid. Request a
                        new reset link to continue.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/forgot-password"
                    className="mt-4 inline-flex text-[10px] font-black text-red-300 transition hover:text-white"
                  >
                    Request a new reset link
                    <span className="ml-1">
                      →
                    </span>
                  </Link>
                </div>

                <Link
                  href="/login"
                  className="mt-6 flex items-center justify-center gap-2 text-[10px] font-black text-white/25 transition hover:text-white/60"
                >
                  ← Back to sign in
                </Link>
              </div>
            )}

            {/* FORM */}

            {token && (
              <div className="p-6 sm:p-9">
                {error && (
                  <div
                    role="alert"
                    className="mb-6 rounded-2xl border border-red-400/15 bg-red-500/[0.07] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-xs font-black text-red-300">
                        !
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-black text-red-300">
                          Password update failed
                        </p>

                        <p className="mt-1 text-[10px] font-medium leading-5 text-red-200/50">
                          {error}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={
                    handleSubmit
                  }
                  className="space-y-5"
                  noValidate
                >
                  {/* PASSWORD */}

                  <PasswordField
                    id="password"
                    label="New password"
                    value={password}
                    visible={
                      showPassword
                    }
                    onToggleVisibility={() =>
                      setShowPassword(
                        (current) =>
                          !current,
                      )
                    }
                    onChange={(
                      event,
                    ) => {
                      setPassword(
                        event.target
                          .value,
                      );

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={
                      loading
                    }
                  />

                  {/* STRENGTH */}

                  <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-[10px] font-black uppercase tracking-[0.13em] text-white/35">
                        Password strength
                      </p>

                      {password && (
                        <p
                          className={`text-[10px] font-black ${
                            passwordScore <=
                            2
                              ? "text-red-300"
                              : passwordScore ===
                                  3
                                ? "text-amber-300"
                                : passwordScore ===
                                    4
                                  ? "text-blue-300"
                                  : "text-emerald-300"
                          }`}
                        >
                          {strengthLabel}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex gap-1.5">
                      {[
                        1,
                        2,
                        3,
                        4,
                        5,
                      ].map(
                        (level) => (
                          <div
                            key={
                              level
                            }
                            className={`h-1.5 flex-1 rounded-full transition ${
                              level <=
                              passwordScore
                                ? passwordScore <=
                                  2
                                  ? "bg-red-400"
                                  : passwordScore ===
                                      3
                                    ? "bg-amber-400"
                                    : passwordScore ===
                                        4
                                      ? "bg-blue-400"
                                      : "bg-emerald-400"
                                : "bg-white/[0.07]"
                            }`}
                          />
                        ),
                      )}
                    </div>
                  </div>

                  {/* REQUIREMENTS */}

                  <div className="grid gap-2 sm:grid-cols-2">
                    {requirements.map(
                      (
                        requirement,
                      ) => (
                        <div
                          key={
                            requirement.label
                          }
                          className="flex items-center gap-2.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5"
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-black ${
                              requirement.valid
                                ? "bg-emerald-400/10 text-emerald-300"
                                : "bg-white/[0.05] text-white/20"
                            }`}
                          >
                            {requirement.valid
                              ? "✓"
                              : "•"}
                          </span>

                          <span
                            className={`text-[10px] font-semibold ${
                              requirement.valid
                                ? "text-emerald-300"
                                : "text-white/30"
                            }`}
                          >
                            {
                              requirement.label
                            }
                          </span>
                        </div>
                      ),
                    )}
                  </div>

                  {/* CONFIRM */}

                  <PasswordField
                    id="confirmPassword"
                    label="Confirm new password"
                    value={
                      confirmPassword
                    }
                    visible={
                      showConfirm
                    }
                    onToggleVisibility={() =>
                      setShowConfirm(
                        (current) =>
                          !current,
                      )
                    }
                    onChange={(
                      event,
                    ) =>
                      setConfirmPassword(
                        event.target
                          .value,
                      )
                    }
                    disabled={
                      loading
                    }
                  />

                  {confirmPassword && (
                    <div
                      className={`-mt-2 flex items-center gap-2 text-[10px] font-black ${
                        passwordsMatch
                          ? "text-emerald-300"
                          : "text-red-300"
                      }`}
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.04]">
                        {passwordsMatch
                          ? "✓"
                          : "!"}
                      </span>

                      <span>
                        {passwordsMatch
                          ? "Passwords match"
                          : "Passwords do not match"}
                      </span>
                    </div>
                  )}

                  {/* SUBMIT */}

                  <button
                    type="submit"
                    disabled={
                      loading ||
                      !passwordIsStrong ||
                      !passwordsMatch
                    }
                    className="group relative flex min-h-13 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#635BFF] to-[#5148E8] text-sm font-black text-white shadow-[0_15px_40px_rgba(99,91,255,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(99,91,255,0.28)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        Updating password...
                      </>
                    ) : (
                      <>
                        Update password
                        <span className="text-lg transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </>
                    )}
                  </button>
                </form>

                <SecurityNote text="Use a unique password for PayNova and never share it, your OTP, PIN, or verification codes." />

                <Link
                  href="/login"
                  className="mt-6 flex items-center justify-center gap-2 text-[10px] font-black text-white/25 transition hover:text-white/60"
                >
                  ← Back to sign in
                </Link>
              </div>
            )}
          </div>

          <AuthFooter />
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   PASSWORD FIELD
============================================================ */

function PasswordField({
  id,
  label,
  value,
  visible,
  onToggleVisibility,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  onToggleVisibility: () => void;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-white/35"
      >
        {label}
      </label>

      <div className="relative">
        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
          <LockIcon />
        </div>

        <input
          id={id}
          name={id}
          type={
            visible
              ? "text"
              : "password"
          }
          autoComplete="new-password"
          placeholder="Enter a strong password"
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="min-h-13 w-full rounded-2xl border border-white/10 bg-white/[0.035] pl-11 pr-14 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/15 focus:border-[#635BFF]/50 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-50"
        />

        <button
          type="button"
          onClick={
            onToggleVisibility
          }
          disabled={disabled}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-white/20 transition hover:bg-white/[0.05] hover:text-white/60 disabled:pointer-events-none"
          aria-label={
            visible
              ? "Hide password"
              : "Show password"
          }
        >
          {visible ? (
            <EyeOffIcon />
          ) : (
            <EyeIcon />
          )}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   BRAND
============================================================ */

function AuthBrand() {
  return (
    <div className="flex justify-center">
      <Link
        href="/"
        className="flex items-center gap-3"
        aria-label="PayNova home"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/25">
          <PayNovaLogo />
        </div>

        <div>
          <p className="text-xl font-black tracking-[-0.045em] text-white">
            PayNova
          </p>

          <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#9B96FF]">
            Digital finance
          </p>
        </div>
      </Link>
    </div>
  );
}

/* ============================================================
   BACKGROUND
============================================================ */

function AuthBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <div className="absolute -left-48 -top-40 h-[520px] w-[520px] rounded-full bg-[#635BFF]/20 blur-[140px]" />

      <div className="absolute right-[-180px] top-[25%] h-[500px] w-[500px] rounded-full bg-blue-500/[0.08] blur-[150px]" />

      <div className="absolute bottom-[-220px] left-[30%] h-[500px] w-[500px] rounded-full bg-fuchsia-500/[0.06] blur-[150px]" />

      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize:
            "42px 42px",
        }}
      />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,8,13,0.35)_50%,rgba(7,8,13,0.9)_100%)]" />
    </div>
  );
}

/* ============================================================
   SECURITY
============================================================ */

function SecurityNote({
  text,
}: {
  text: string;
}) {
  return (
    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/[0.07] text-emerald-300">
        <ShieldIcon />
      </div>

      <div>
        <p className="text-[10px] font-black text-white/55">
          Your security matters
        </p>

        <p className="mt-1 text-[9px] leading-5 text-white/20">
          {text}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   FOOTER
============================================================ */

function AuthFooter() {
  return (
    <div className="mt-6 flex flex-col gap-2 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
      <p className="text-[8px] font-medium text-white/15">
        © {new Date().getFullYear()} PayNova
      </p>

      <div className="flex items-center justify-center gap-4 sm:justify-end">
        <Link
          href="/"
          className="text-[8px] font-bold text-white/20 transition hover:text-white/50"
        >
          Home
        </Link>

        <Link
          href="/support"
          className="text-[8px] font-bold text-white/20 transition hover:text-white/50"
        >
          Support
        </Link>

        <span className="flex items-center gap-1.5 text-[8px] font-bold text-white/15">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Secure
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   LOGO
============================================================ */

function PayNovaLogo({
  size = 21,
}: {
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 5.5h7.5A4.5 4.5 0 0 1 19 10v4a4.5 4.5 0 0 1-4.5 4.5H7V5.5Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      <path
        d="M7 9.5h7"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      <path
        d="M7 13.5h4"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ============================================================
   ICONS
============================================================ */

function KeyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle
        cx="8"
        cy="16"
        r="3"
      />

      <path
        d="m10.2 13.8 8-8m-2.5 2.5 2 2m-4.5.5 2 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect
        x="5"
        y="10"
        width="14"
        height="10"
        rx="2"
      />

      <path
        d="M8 10V7a4 4 0 0 1 8 0v3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"
        strokeLinejoin="round"
      />

      <circle
        cx="12"
        cy="12"
        r="2.5"
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="m3 3 18 18"
        strokeLinecap="round"
      />

      <path
        d="M10.6 6.2A9.5 9.5 0 0 1 12 6c6 0 9.5 6 9.5 6a16.2 16.2 0 0 1-3.1 3.8M6.1 6.9C3.8 8.5 2.5 12 2.5 12s3.5 6 9.5 6c1.2 0 2.3-.2 3.3-.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M12 3.5 19 7v5c0 4.5-2.8 7.2-7 9-4.2-1.8-7-4.5-7-9V7l7-3.5Z"
        strokeLinejoin="round"
      />

      <path
        d="m9 12 2 2 4-4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============================================================
   FALLBACK
============================================================ */

function ResetPasswordFallback() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07080d] px-4">
      <AuthBackground />

      <div className="relative w-full max-w-[460px]">
        <AuthBrand />

        <div className="mt-8 rounded-[30px] border border-white/10 bg-white/[0.035] p-8 text-center shadow-[0_40px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#635BFF]/10">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-[#817AFF]" />
          </div>

          <p className="mt-5 text-sm font-bold text-white/40">
            Loading secure reset link...
          </p>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   ERRORS
============================================================ */

function getFriendlyResetError(
  message: string,
) {
  const normalized =
    message.toLowerCase();

  if (
    normalized.includes(
      "expired",
    ) ||
    normalized.includes(
      "invalid token",
    ) ||
    normalized.includes(
      "reset token",
    )
  ) {
    return "This password reset link is invalid or has expired. Please request a new reset link.";
  }

  if (
    normalized.includes(
      "password",
    )
  ) {
    return message;
  }

  if (
    normalized.includes(
      "network",
    ) ||
    normalized.includes(
      "failed to fetch",
    ) ||
    normalized.includes(
      "unable to connect",
    )
  ) {
    return "Unable to connect to PayNova. Please check your internet connection and try again.";
  }

  return (
    message ||
    "Unable to reset your password. Please try again."
  );
}