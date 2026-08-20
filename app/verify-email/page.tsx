"use client";

import Link from "next/link";
import { useState } from "react";
import AuthShell from "@/components/auth/AuthShell";

export default function VerifyEmailPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);

    const nextCode = [...code];
    nextCode[index] = digit;
    setCode(nextCode);

    if (digit && index < code.length - 1) {
      document.getElementById(`verification-code-${index + 1}`)?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      document.getElementById(`verification-code-${index - 1}`)?.focus();
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();

    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) {
      return;
    }

    const nextCode = [...code];

    pasted.split("").forEach((digit, index) => {
      nextCode[index] = digit;
    });

    setCode(nextCode);

    const nextIndex = Math.min(pasted.length, 5);
    document.getElementById(`verification-code-${nextIndex}`)?.focus();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (code.join("").length !== 6) {
      setMessage("Enter the complete 6-digit verification code.");
      return;
    }

    setMessage("");
    setLoading(true);

    // Email verification API will be connected here.
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }

  async function handleResend() {
    setResending(true);
    setMessage("");

    // Resend verification API will be connected here.
    setTimeout(() => {
      setResending(false);
      setMessage("A new verification code has been sent.");
    }, 1000);
  }

  return (
    <AuthShell
      title="Verify your email."
      description="We sent a 6-digit verification code to your email address."
      footerText="Entered the wrong email?"
      footerLinkText="Go back"
      footerLinkHref="/register"
    >
      <form onSubmit={handleSubmit} className="mt-8">
        {/* EMAIL INDICATOR */}
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-lg">
            ✉
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Verification email
            </p>

            <p className="mt-1 truncate text-sm font-bold text-gray-800">
              your@email.com
            </p>
          </div>
        </div>

        {/* CODE */}
        <div className="mt-7">
          <label className="mb-3 block text-xs font-bold text-gray-700">
            Verification code
          </label>

          <div className="grid grid-cols-6 gap-2 sm:gap-3">
            {code.map((digit, index) => (
              <input
                key={index}
                id={`verification-code-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(event) =>
                  handleChange(index, event.target.value)
                }
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={handlePaste}
                aria-label={`Verification digit ${index + 1}`}
                className="h-14 w-full rounded-2xl border border-gray-200 bg-gray-50 text-center text-xl font-black text-gray-950 outline-none transition hover:border-gray-300 focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10 sm:h-16"
              />
            ))}
          </div>
        </div>

        {/* MESSAGE */}
        {message && (
          <div className="mt-5 rounded-2xl border border-[#635bff]/10 bg-[#635bff]/[0.04] px-4 py-3 text-xs font-medium text-[#635bff]">
            {message}
          </div>
        )}

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#080b16] text-sm font-black text-white shadow-lg shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-[#171b2b] disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
              Verifying...
            </>
          ) : (
            <>
              Verify email
              <span className="text-lg">→</span>
            </>
          )}
        </button>

        {/* RESEND */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400">
            Didn&apos;t receive the code?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="mt-2 text-xs font-black text-[#635bff] transition hover:text-[#5147e8] disabled:opacity-50"
          >
            {resending ? "Sending new code..." : "Resend verification code"}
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

          <p className="mt-1 text-[11px] leading-5 text-emerald-700/60">
            PayNova will never ask you to send your verification code to
            another person.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}