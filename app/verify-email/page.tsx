"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import AuthShell from "@/components/auth/AuthShell";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

/*
 * ============================================================
 * LOADING FALLBACK
 * ============================================================
 */

function VerifyEmailLoading() {
  return (
    <AuthShell
      title="Verify your email."
      description="We're preparing your secure verification page."
      footerText="Need help?"
      footerLinkText="Return to registration"
      footerLinkHref="/register"
    >
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#635bff]/10">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#635bff]/20 border-t-[#635bff]" />
        </div>

        <p className="mt-6 text-sm font-black text-gray-700">
          Loading verification...
        </p>

        <p className="mt-2 max-w-xs text-xs leading-5 text-gray-400">
          Please wait while we securely prepare your
          verification page.
        </p>
      </div>
    </AuthShell>
  );
}

/*
 * ============================================================
 * VERIFY EMAIL CONTENT
 * ============================================================
 */

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email")?.trim() || "";

  const [code, setCode] = useState<string[]>(
    Array(CODE_LENGTH).fill(""),
  );

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef<
    Array<HTMLInputElement | null>
  >([]);

  const verificationCode = code.join("");

  const isComplete =
    verificationCode.length === CODE_LENGTH;

  /*
   * ============================================================
   * INITIAL FOCUS
   * ============================================================
   */

  useEffect(() => {
    if (!verified) {
      inputRefs.current[0]?.focus();
    }
  }, [verified]);

  /*
   * ============================================================
   * RESEND COOLDOWN
   * ============================================================
   */

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setCooldown((current) =>
        current > 0 ? current - 1 : 0,
      );
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [cooldown]);

  /*
   * ============================================================
   * FOCUS INPUT
   * ============================================================
   */

  function focusInput(index: number) {
    if (
      index < 0 ||
      index >= CODE_LENGTH
    ) {
      return;
    }

    inputRefs.current[index]?.focus();
    inputRefs.current[index]?.select();
  }

  /*
   * ============================================================
   * CODE CHANGE
   * ============================================================
   */

  function handleChange(
    index: number,
    value: string,
  ) {
    setError("");
    setMessage("");

    const digits = value
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);

    if (!digits) {
      const nextCode = [...code];
      nextCode[index] = "";
      setCode(nextCode);
      return;
    }

    const nextCode = [...code];

    digits
      .slice(0, CODE_LENGTH - index)
      .split("")
      .forEach((digit, offset) => {
        nextCode[index + offset] = digit;
      });

    setCode(nextCode);

    const nextIndex = index + digits.length;

    if (nextIndex < CODE_LENGTH) {
      focusInput(nextIndex);
    } else {
      inputRefs.current[
        CODE_LENGTH - 1
      ]?.blur();
    }
  }

  /*
   * ============================================================
   * KEYBOARD NAVIGATION
   * ============================================================
   */

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace") {
      event.preventDefault();

      const nextCode = [...code];

      if (nextCode[index]) {
        nextCode[index] = "";
        setCode(nextCode);
        return;
      }

      if (index > 0) {
        nextCode[index - 1] = "";
        setCode(nextCode);
        focusInput(index - 1);
      }

      return;
    }

    if (
      event.key === "ArrowLeft" &&
      index > 0
    ) {
      event.preventDefault();
      focusInput(index - 1);
      return;
    }

    if (
      event.key === "ArrowRight" &&
      index < CODE_LENGTH - 1
    ) {
      event.preventDefault();
      focusInput(index + 1);
    }
  }

  /*
   * ============================================================
   * PASTE
   * ============================================================
   */

  function handlePaste(
    event: React.ClipboardEvent<HTMLInputElement>,
  ) {
    event.preventDefault();

    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, CODE_LENGTH);

    if (!pasted) {
      return;
    }

    setError("");
    setMessage("");

    const nextCode = Array(CODE_LENGTH).fill("");

    pasted
      .split("")
      .forEach((digit, index) => {
        nextCode[index] = digit;
      });

    setCode(nextCode);

    if (pasted.length === CODE_LENGTH) {
      inputRefs.current[
        CODE_LENGTH - 1
      ]?.blur();
    } else {
      focusInput(pasted.length);
    }
  }

  /*
   * ============================================================
   * VERIFY EMAIL
   * ============================================================
   */

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email) {
      setError(
        "Your verification email could not be identified. Please return to registration and try again.",
      );
      return;
    }

    if (!isComplete) {
      setError(
        "Enter the complete 6-digit verification code.",
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "/api/auth/verify-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            code: verificationCode,
          }),
        },
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : data?.detail?.message ||
              data?.message;

        throw new Error(
          detail ||
            "Unable to verify your email address.",
        );
      }

      setVerified(true);

      window.setTimeout(() => {
        router.replace("/login?verified=true");
      }, 1400);
    } catch (err) {
      setError(
        err instanceof Error
          ? getFriendlyVerificationError(
              err.message,
            )
          : "Unable to verify your email address. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * ============================================================
   * RESEND VERIFICATION CODE
   * ============================================================
   */

  async function handleResend() {
    setError("");
    setMessage("");

    if (!email) {
      setError(
        "Your email address could not be identified. Please return to registration.",
      );
      return;
    }

    if (cooldown > 0) {
      return;
    }

    try {
      setResending(true);

      const response = await fetch(
        "/api/auth/resend-verification",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
          }),
        },
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : data?.detail?.message ||
              data?.message;

        throw new Error(
          detail ||
            "Unable to resend the verification code.",
        );
      }

      setCode(
        Array(CODE_LENGTH).fill(""),
      );

      setCooldown(
        RESEND_COOLDOWN_SECONDS,
      );

      setMessage(
        "A new verification code has been sent to your email.",
      );

      window.setTimeout(() => {
        focusInput(0);
      }, 50);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to resend the verification code. Please try again.",
      );
    } finally {
      setResending(false);
    }
  }

  /*
   * ============================================================
   * VERIFIED STATE
   * ============================================================
   */

  if (verified) {
    return (
      <AuthShell
        title="Email verified."
        description="Your PayNova account has been successfully verified."
        footerText="Ready to continue?"
        footerLinkText="Sign in"
        footerLinkHref="/login"
      >
        <div className="py-5 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-emerald-50 text-3xl font-black text-emerald-600 shadow-sm">
            ✓
          </div>

          <p className="mt-7 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">
            Verification complete
          </p>

          <h2 className="mt-3 text-3xl font-black tracking-[-0.055em] text-[#080b16] sm:text-4xl">
            You&apos;re all verified.
          </h2>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-500">
            Your email address has been
            successfully verified. Your account is
            ready to use.
          </p>

          <div className="mx-auto mt-8 flex max-w-[240px] items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-left">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-sm shadow-sm">
              ✉
            </div>

            <p className="min-w-0 truncate text-xs font-bold text-gray-600">
              {email}
            </p>
          </div>

          <div className="mx-auto mt-7 h-1.5 max-w-[220px] overflow-hidden rounded-full bg-gray-100">
            <div className="h-full w-full animate-pulse rounded-full bg-[#635bff]" />
          </div>

          <p className="mt-3 text-[10px] font-medium text-gray-400">
            Redirecting you to sign in...
          </p>
        </div>
      </AuthShell>
    );
  }

  /*
   * ============================================================
   * MAIN PAGE
   * ============================================================
   */

  return (
    <AuthShell
      title="Verify your email."
      description="Enter the 6-digit verification code we sent to your email address."
      footerText="Entered the wrong email?"
      footerLinkText="Go back"
      footerLinkHref="/register"
    >
      <form
        onSubmit={handleSubmit}
        className="mt-8"
        noValidate
      >
        {/* EMAIL */}

        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-lg">
            ✉
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
              Verification email
            </p>

            <p className="mt-1 truncate text-sm font-bold text-gray-800">
              {email ||
                "Email address unavailable"}
            </p>
          </div>
        </div>

        {/* CODE */}

        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <label
              htmlFor="verification-code-0"
              className="text-xs font-bold text-gray-700"
            >
              Verification code
            </label>

            <span
              className={`text-[10px] font-black ${
                isComplete
                  ? "text-emerald-600"
                  : "text-gray-400"
              }`}
            >
              {verificationCode.length}/
              {CODE_LENGTH}
            </span>
          </div>

          <div
            className="grid grid-cols-6 gap-2 sm:gap-3"
            aria-label="Verification code"
          >
            {code.map((digit, index) => {
              const hasError = Boolean(error);

              return (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[index] =
                      element;
                  }}
                  id={`verification-code-${index}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete={
                    index === 0
                      ? "one-time-code"
                      : "off"
                  }
                  maxLength={CODE_LENGTH}
                  value={digit}
                  disabled={loading}
                  onChange={(event) =>
                    handleChange(
                      index,
                      event.target.value,
                    )
                  }
                  onKeyDown={(event) =>
                    handleKeyDown(
                      index,
                      event,
                    )
                  }
                  onPaste={handlePaste}
                  aria-label={`Verification digit ${
                    index + 1
                  }`}
                  className={`h-14 w-full rounded-2xl border bg-gray-50 text-center text-xl font-black text-gray-950 outline-none transition sm:h-16 ${
                    hasError
                      ? "border-red-200 focus:border-red-400 focus:ring-red-100"
                      : digit
                        ? "border-[#635bff]/30 bg-[#635bff]/[0.03] focus:border-[#635bff] focus:ring-[#635bff]/10"
                        : "border-gray-200 hover:border-gray-300 focus:border-[#635bff] focus:bg-white focus:ring-[#635bff]/10"
                  } focus:ring-4`}
                />
              );
            })}
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100 text-xs font-black text-red-600">
                !
              </div>

              <p className="pt-0.5 text-xs font-semibold leading-5 text-red-600">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {message && (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-black text-emerald-600">
                ✓
              </div>

              <p className="pt-0.5 text-xs font-semibold leading-5 text-emerald-700">
                {message}
              </p>
            </div>
          </div>
        )}

        {/* SUBMIT */}

        <button
          type="submit"
          disabled={
            loading ||
            resending ||
            !isComplete ||
            !email
          }
          className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#080b16] text-sm font-black text-white shadow-lg shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-[#171b2b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
              Verifying...
            </>
          ) : (
            <>
              Verify email
              <span className="text-lg">
                →
              </span>
            </>
          )}
        </button>

        {/* RESEND */}

        <div className="mt-7 text-center">
          <p className="text-xs text-gray-400">
            Didn&apos;t receive the code?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={
              resending ||
              loading ||
              cooldown > 0 ||
              !email
            }
            className="mt-2 text-xs font-black text-[#635bff] transition hover:text-[#5147e8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resending
              ? "Sending new code..."
              : cooldown > 0
                ? `Resend available in ${cooldown}s`
                : "Resend verification code"}
          </button>
        </div>
      </form>

      {/* SECURITY NOTE */}

      <div className="mt-7 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-600">
          ✓
        </div>

        <div>
          <p className="text-xs font-bold text-emerald-800">
            Keep your verification code private
          </p>

          <p className="mt-1 text-[11px] leading-5 text-emerald-700/70">
            PayNova will never ask you to send
            your verification code to another
            person.
          </p>
        </div>
      </div>

      {/* HELP */}

      <div className="mt-6 text-center">
        <Link
          href="/register"
          className="text-xs font-bold text-gray-400 transition hover:text-[#635bff]"
        >
          ← Return to registration
        </Link>
      </div>
    </AuthShell>
  );
}

/*
 * ============================================================
 * PAGE
 *
 * useSearchParams() lives inside VerifyEmailContent,
 * which is rendered inside Suspense.
 * ============================================================
 */

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailLoading />}>
      <VerifyEmailContent />
    </Suspense>
  );
}

/*
 * ============================================================
 * FRIENDLY VERIFICATION ERRORS
 * ============================================================
 */

function getFriendlyVerificationError(
  message: string,
): string {
  const normalized =
    message.toLowerCase();

  if (
    normalized.includes("invalid") ||
    normalized.includes("incorrect") ||
    normalized.includes("wrong code")
  ) {
    return "That verification code is incorrect. Please check your email and try again.";
  }

  if (
    normalized.includes("expired") ||
    normalized.includes("expire")
  ) {
    return "This verification code has expired. Please request a new code.";
  }

  if (
    normalized.includes("already verified")
  ) {
    return "Your email address has already been verified. You can sign in to PayNova.";
  }

  if (
    normalized.includes("not found") ||
    normalized.includes("user not found")
  ) {
    return "We couldn't find an account associated with this email address.";
  }

  if (
    normalized.includes("too many") ||
    normalized.includes("rate limit")
  ) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (
    normalized.includes("network") ||
    normalized.includes("failed to fetch")
  ) {
    return "Unable to connect to PayNova. Please check your internet connection and try again.";
  }

  return (
    message ||
    "Unable to verify your email address. Please try again."
  );
}