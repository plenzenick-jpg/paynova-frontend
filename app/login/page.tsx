"use client";

import Link from "next/link";
import {
  FormEvent,
  Suspense,
  useEffect,
  useState,
} from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import { login } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";

/* ============================================================
   PAGE
============================================================ */

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}

/* ============================================================
   LOGIN CONTENT
============================================================ */

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const redirectParam = searchParams.get("redirect");

  const registered =
    searchParams.get("registered") === "true";

  const registeredEmail =
    searchParams.get("email");

  useEffect(() => {
    if (!registered) {
      return;
    }

    setSuccess(
      "Your PayNova account was created successfully. You can now sign in.",
    );

    if (registeredEmail) {
      setEmail(registeredEmail);
    }
  }, [registered, registeredEmail]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError(
        "Please enter your email and password.",
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail,
      )
    ) {
      setError(
        "Please enter a valid email address.",
      );
      return;
    }

    try {
      setLoading(true);

      const response = await login(
        normalizedEmail,
        password,
      );

      saveAuthSession(response, remember);

      const destination =
        getLoginDestination(
          response.user.role,
          redirectParam,
        );

      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? getFriendlyLoginError(err.message)
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07080d] text-white">
      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#635BFF]/12 blur-[130px]" />

        <div className="absolute right-[-160px] top-[20%] h-[420px] w-[420px] rounded-full bg-blue-500/[0.07] blur-[140px]" />

        <div className="absolute bottom-[-180px] left-[35%] h-[400px] w-[400px] rounded-full bg-purple-500/[0.05] blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,8,13,0.25)_45%,rgba(7,8,13,0.85)_100%)]" />
      </div>

      {/* ======================================================
          APP SHELL
      ====================================================== */}

      <div className="relative flex min-h-screen flex-col">
        {/* ====================================================
            TOP HEADER
        ==================================================== */}

        <header className="flex h-[72px] shrink-0 items-center border-b border-white/[0.06] bg-[#08090f]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1180px] items-center justify-between">
            <Link
              href="/"
              className="group flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#6d66ff] to-[#5048e8] shadow-[0_8px_25px_rgba(99,91,255,0.22)] transition group-hover:scale-[1.03]">
                <PayNovaLogo size={21} />
              </div>

              <div className="leading-none">
                <p className="text-[17px] font-black tracking-[-0.045em]">
                  PayNova
                </p>

                <p className="mt-1 text-[7px] font-black uppercase tracking-[0.2em] text-[#918cff]">
                  Digital finance
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.045] px-3 py-1.5 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />

                <span className="text-[8px] font-black uppercase tracking-[0.13em] text-emerald-300/70">
                  Secure
                </span>
              </div>

              <Link
                href="/register"
                className="inline-flex min-h-9 items-center rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 text-[9px] font-black text-white/55 transition hover:border-[#635BFF]/25 hover:bg-[#635BFF]/10 hover:text-white"
              >
                Create account
              </Link>
            </div>
          </div>
        </header>

        {/* ====================================================
            MAIN
        ==================================================== */}

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="w-full max-w-[520px]">
            {/* ==================================================
                WELCOME CARD
            ================================================== */}

            <div className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0c0d14]/90 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
              {/* CARD TOP */}
              <div className="relative overflow-hidden border-b border-white/[0.06] px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
                <div
                  className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#635BFF]/10 blur-[80px]"
                  aria-hidden="true"
                />

                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#635BFF]/15 bg-[#635BFF]/10 text-[#a6a2ff]">
                      <LoginIcon />
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.025] px-3 py-1.5">
                      <LockIcon />

                      <span className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
                        Secure access
                      </span>
                    </div>
                  </div>

                  <p className="mt-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#918cff]">
                    Account login
                  </p>

                  <h1 className="mt-2 text-[30px] font-black tracking-[-0.055em] text-white sm:text-[34px]">
                    Welcome back.
                  </h1>

                  <p className="mt-2 max-w-md text-[12px] font-medium leading-5 text-white/30">
                    Sign in to access your wallet,
                    payments, investments and
                    PayNova services.
                  </p>
                </div>
              </div>

              {/* =================================================
                  FORM
              ================================================= */}

              <div className="px-5 py-6 sm:px-8 sm:py-8">
                {/* SUCCESS */}
                {success && (
                  <div
                    role="status"
                    className="mb-5 rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.045] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                        <CheckIcon />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-[0.08em] text-emerald-300">
                          Account ready
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-emerald-200/45">
                          {success}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ERROR */}
                {error && (
                  <div
                    role="alert"
                    className="mb-5 rounded-2xl border border-red-400/10 bg-red-400/[0.045] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
                        <AlertIcon />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-[0.08em] text-red-300">
                          Sign in failed
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-red-200/45">
                          {error}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  {/* EMAIL */}
                  <DarkInput
                    label="Email address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={loading}
                  />

                  {/* PASSWORD */}
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="password"
                        className="text-[9px] font-black uppercase tracking-[0.15em] text-white/30"
                      >
                        Password
                      </label>

                      <Link
                        href="/forgot-password"
                        className={`text-[9px] font-black text-[#918cff] transition hover:text-white ${
                          loading
                            ? "pointer-events-none opacity-50"
                            : ""
                        }`}
                      >
                        Forgot password?
                      </Link>
                    </div>

                    <div className="mt-2">
                      <DarkPasswordInput
                        id="password"
                        value={password}
                        onChange={(event) => {
                          setPassword(
                            event.target.value,
                          );

                          if (error) {
                            setError("");
                          }
                        }}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* OPTIONS */}
                  <div className="flex items-center justify-between gap-4">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={remember}
                        disabled={loading}
                        onChange={(event) =>
                          setRemember(
                            event.target.checked,
                          )
                        }
                        className="peer sr-only"
                      />

                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-md border transition ${
                          remember
                            ? "border-[#635BFF] bg-[#635BFF]"
                            : "border-white/10 bg-white/[0.035]"
                        }`}
                      >
                        {remember && (
                          <span className="text-[9px] font-black text-white">
                            ✓
                          </span>
                        )}
                      </span>

                      <span className="text-[10px] font-semibold text-white/30">
                        Remember me
                      </span>
                    </label>

                    <div className="flex items-center gap-1.5 text-[8px] font-bold text-white/20">
                      <ShieldIcon size={13} />
                      Protected session
                    </div>
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative flex min-h-[52px] w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#635BFF] to-[#5148E8] px-5 text-[12px] font-black text-white shadow-[0_14px_35px_rgba(99,91,255,0.18)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(99,91,255,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="absolute inset-0 bg-white/0 transition group-hover:bg-white/[0.04]" />

                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue to PayNova</span>

                        <span
                          aria-hidden="true"
                          className="text-base transition-transform duration-200 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </>
                    )}
                  </button>
                </form>

                {/* =================================================
                    DIVIDER
                ================================================= */}

                <div className="my-7 flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/[0.06]" />

                  <span className="text-[7px] font-black uppercase tracking-[0.2em] text-white/15">
                    PayNova
                  </span>

                  <div className="h-px flex-1 bg-white/[0.06]" />
                </div>

                {/* =================================================
                    REGISTER CARD
                ================================================= */}

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[11px] font-black text-white/65">
                        New to PayNova?
                      </p>

                      <p className="mt-1 text-[9px] leading-4 text-white/20">
                        Create your account and get started.
                      </p>
                    </div>

                    <Link
                      href="/register"
                      className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 text-[9px] font-black text-white/55 transition hover:border-[#635BFF]/25 hover:bg-[#635BFF]/10 hover:text-white"
                    >
                      Create account

                      <span className="ml-2 text-sm">
                        →
                      </span>
                    </Link>
                  </div>
                </div>

                {/* =================================================
                    SECURITY NOTE
                ================================================= */}

                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/[0.06] text-emerald-300/70">
                    <ShieldIcon size={14} />
                  </div>

                  <div>
                    <p className="text-[9px] font-black text-white/45">
                      Keep your account secure
                    </p>

                    <p className="mt-1 text-[9px] leading-4 text-white/20">
                      Never share your password,
                      OTP, PIN, or verification
                      codes with anyone.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================================================
                FOOTER
            ================================================== */}

            <div className="mt-5 flex items-center justify-between px-2">
              <p className="text-[8px] font-medium text-white/15">
                © {new Date().getFullYear()} PayNova
              </p>

              <div className="flex items-center gap-4">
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

                <span className="hidden items-center gap-1.5 text-[8px] font-bold text-white/15 sm:flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Secure
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   DARK INPUT
============================================================ */

function DarkInput({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  value,
  onChange,
  disabled,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="text-[9px] font-black uppercase tracking-[0.15em] text-white/30"
      >
        {label}
      </label>

      <div className="relative mt-2">
        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
          <MailIcon />
        </div>

        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="min-h-[52px] w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] pl-11 pr-4 text-[12px] font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/[0.12] focus:border-[#635BFF]/45 focus:bg-white/[0.04] focus:ring-4 focus:ring-[#635BFF]/[0.07] disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
    </div>
  );
}

/* ============================================================
   PASSWORD INPUT
============================================================ */

function DarkPasswordInput({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
        <LockIcon />
      </div>

      <input
        id={id}
        name={id}
        type={visible ? "text" : "password"}
        placeholder="Enter your password"
        autoComplete="current-password"
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="min-h-[52px] w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] pl-11 pr-14 text-[12px] font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/[0.12] focus:border-[#635BFF]/45 focus:bg-white/[0.04] focus:ring-4 focus:ring-[#635BFF]/[0.07] disabled:cursor-not-allowed disabled:opacity-50"
      />

      <button
        type="button"
        tabIndex={-1}
        onClick={() =>
          setVisible((current) => !current)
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
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoginLoading() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07080d] px-4 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <div className="relative flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-[0_12px_35px_rgba(99,91,255,0.2)]">
          <PayNovaLogo size={25} />
        </div>

        <div className="mt-5 flex items-center gap-3 text-[11px] font-bold text-white/30">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/10 border-t-[#817AFF]" />
          Loading PayNova...
        </div>
      </div>
    </main>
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

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
      />

      <path
        d="m4 7 8 6 8-6"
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

      <circle cx="12" cy="12" r="2.5" />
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

function ShieldIcon({
  size = 17,
}: {
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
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

function LoginIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"
        strokeLinecap="round"
      />

      <path
        d="M14 3.5h6.5V10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M20.5 3.5 12.5 11.5"
        strokeLinecap="round"
      />

      <path
        d="M8.5 12h6"
        strokeLinecap="round"
      />

      <path
        d="m12 9.5 2.5 2.5-2.5 2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="m6 12 4 4 8-9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M12 4v9"
        strokeLinecap="round"
      />

      <circle
        cx="12"
        cy="17"
        r="1"
        fill="currentColor"
        stroke="none"
      />

      <path
        d="M10.1 3.8 3.4 16a2 2 0 0 0 1.8 3h13.6a2 2 0 0 0 1.8-3L13.9 3.8a2.1 2.1 0 0 0-3.8 0Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============================================================
   REDIRECT HELPERS
============================================================ */

function getLoginDestination(
  role: string,
  redirect: string | null,
): string {
  const normalizedRole =
    role.trim().toUpperCase();

  if (
    normalizedRole === "OWNER" ||
    normalizedRole === "ADMIN"
  ) {
    if (
      redirect &&
      isSafeAdminRedirect(redirect)
    ) {
      return redirect;
    }

    return "/admin";
  }

  return getSafeRedirect(redirect);
}

function isSafeAdminRedirect(
  redirect: string,
): boolean {
  if (!redirect.startsWith("/")) {
    return false;
  }

  if (redirect.startsWith("//")) {
    return false;
  }

  if (
    redirect === "/login" ||
    redirect.startsWith("/login?") ||
    redirect === "/register" ||
    redirect.startsWith("/register?")
  ) {
    return false;
  }

  return (
    redirect === "/admin" ||
    redirect.startsWith("/admin/")
  );
}

function getSafeRedirect(
  redirect: string | null,
): string {
  if (!redirect) {
    return "/dashboard";
  }

  if (!redirect.startsWith("/")) {
    return "/dashboard";
  }

  if (redirect.startsWith("//")) {
    return "/dashboard";
  }

  if (
    redirect === "/login" ||
    redirect.startsWith("/login?") ||
    redirect === "/register" ||
    redirect.startsWith("/register?")
  ) {
    return "/dashboard";
  }

  return redirect;
}

/* ============================================================
   ERROR MESSAGES
============================================================ */

function getFriendlyLoginError(
  message: string,
): string {
  const normalized =
    message.toLowerCase();

  if (
    normalized.includes("incorrect") ||
    normalized.includes("invalid credentials") ||
    normalized.includes("invalid email") ||
    normalized.includes("invalid password")
  ) {
    return "The email or password you entered is incorrect.";
  }

  if (
    normalized.includes("inactive") ||
    normalized.includes("deactivated")
  ) {
    return "Your PayNova account is currently inactive. Please contact support.";
  }

  if (
    normalized.includes("not verified") ||
    normalized.includes("verification")
  ) {
    return "Please verify your account before signing in.";
  }

  if (
    normalized.includes("network") ||
    normalized.includes("failed to fetch") ||
    normalized.includes("unable to connect")
  ) {
    return "Unable to connect to PayNova. Please check your internet connection and try again.";
  }

  return (
    message ||
    "Unable to sign in. Please try again."
  );
}