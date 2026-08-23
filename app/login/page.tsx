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

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [remember, setRemember] =
    useState(true);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const redirectParam =
    searchParams.get("redirect");

  const registered =
    searchParams.get("registered") ===
    "true";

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
  }, [
    registered,
    registeredEmail,
  ]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail =
      email.trim().toLowerCase();

    if (
      !normalizedEmail ||
      !password
    ) {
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

      const response =
        await login(
          normalizedEmail,
          password,
        );

      saveAuthSession(
        response,
        remember,
      );

      const destination =
        getLoginDestination(
          response.user.role,
          redirectParam,
        );

      router.replace(
        destination,
      );

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? getFriendlyLoginError(
              err.message,
            )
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
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#635BFF]/20 blur-[140px]" />

        <div className="absolute right-[-180px] top-[18%] h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[150px]" />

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

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,8,13,0.35)_50%,rgba(7,8,13,0.85)_100%)]" />
      </div>

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div className="relative flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-[1180px] overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.035] shadow-[0_40px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:grid-cols-[1.05fr_0.95fr]">
          {/* ==================================================
              LEFT PANEL
          ================================================== */}

          <section className="relative hidden min-h-[720px] overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#10111a] via-[#0b0c13] to-[#08090e] p-10 lg:flex lg:flex-col xl:p-12">
            <div
              className="pointer-events-none absolute -right-20 top-20 h-72 w-72 rounded-full bg-[#635BFF]/15 blur-[110px]"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-500/10 blur-[100px]"
              aria-hidden="true"
            />

            {/* BRAND */}

            <Link
              href="/"
              className="group relative inline-flex w-fit items-center gap-3"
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

            {/* HERO */}

            <div className="relative mt-auto">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#635BFF]/20 bg-[#635BFF]/10 text-[#A7A3FF]">
                <SparkIcon />
              </div>

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#938EFF]">
                Welcome back
              </p>

              <h1 className="mt-4 max-w-lg text-5xl font-black leading-[1.02] tracking-[-0.065em] text-white xl:text-6xl">
                Your money.
                <br />
                Your control.
              </h1>

              <p className="mt-6 max-w-lg text-sm font-medium leading-7 text-white/40">
                Access your PayNova wallet, payments,
                investments, tasks and financial tools
                from one secure account.
              </p>

              {/* FEATURE CARDS */}

              <div className="mt-10 grid max-w-xl gap-3 sm:grid-cols-3">
                <FeatureCard
                  title="Secure"
                  description="Protected access"
                  icon={<ShieldIcon />}
                />

                <FeatureCard
                  title="Fast"
                  description="Simple transactions"
                  icon={<BoltIcon />}
                />

                <FeatureCard
                  title="Connected"
                  description="One financial hub"
                  icon={<WalletIcon />}
                />
              </div>
            </div>

            <p className="relative mt-10 text-[9px] font-medium tracking-wide text-white/20">
              © {new Date().getFullYear()} PayNova.
              Secure digital finance.
            </p>
          </section>

          {/* ==================================================
              RIGHT PANEL
          ================================================== */}

          <section className="flex min-h-[720px] flex-col bg-[#0a0b11]/95 p-5 sm:p-8 md:p-10 xl:p-12">
            {/* MOBILE BRAND */}

            <div className="mb-10 flex items-center justify-between lg:hidden">
              <Link
                href="/"
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/20">
                  <PayNovaLogo />
                </div>

                <div>
                  <p className="text-lg font-black tracking-[-0.045em]">
                    PayNova
                  </p>

                  <p className="text-[7px] font-black uppercase tracking-[0.18em] text-[#9B96FF]">
                    Digital finance
                  </p>
                </div>
              </Link>

              <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] text-emerald-300">
                Secure access
              </span>
            </div>

            {/* FORM AREA */}

            <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center">
              <div className="mb-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#635BFF]/15 bg-[#635BFF]/10 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#817AFF]" />

                  <span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#A7A3FF]">
                    Account login
                  </span>
                </div>

                <h2 className="text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl">
                  Welcome back.
                </h2>

                <p className="mt-3 max-w-md text-sm font-medium leading-6 text-white/35">
                  Sign in securely to continue to
                  your PayNova account.
                </p>
              </div>

              {/* ALERTS */}

              {success && (
                <div
                  role="status"
                  className="mb-5 rounded-2xl border border-emerald-400/15 bg-emerald-500/[0.07] p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-xs font-black text-emerald-300">
                      ✓
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-black text-emerald-300">
                        Account ready
                      </p>

                      <p className="mt-1 text-xs leading-5 text-emerald-200/50">
                        {success}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-2xl border border-red-400/15 bg-red-500/[0.07] p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-xs font-black text-red-300">
                      !
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-black text-red-300">
                        Sign in failed
                      </p>

                      <p className="mt-1 text-xs leading-5 text-red-200/50">
                        {error}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* FORM */}

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                noValidate
              >
                <DarkInput
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(
                      event.target.value,
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  disabled={loading}
                />

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="password"
                      className="text-[10px] font-black uppercase tracking-[0.14em] text-white/35"
                    >
                      Password
                    </label>

                    <Link
                      href="/forgot-password"
                      className={`text-[10px] font-black text-[#9B96FF] transition hover:text-white ${
                        loading
                          ? "pointer-events-none opacity-50"
                          : ""
                      }`}
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative mt-2">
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
                          : "border-white/15 bg-white/[0.04]"
                      }`}
                    >
                      {remember && (
                        <span className="text-[9px] font-black text-white">
                          ✓
                        </span>
                      )}
                    </span>

                    <span className="text-[10px] font-semibold text-white/35">
                      Remember me
                    </span>
                  </label>

                  <div className="flex items-center gap-2 text-[9px] font-bold text-white/20">
                    <LockIcon />
                    Secure sign in
                  </div>
                </div>

                {/* SUBMIT */}

                <button
                  type="submit"
                  disabled={loading}
                  className="group relative flex min-h-13 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#635BFF] to-[#5148E8] px-5 text-sm font-black text-white shadow-[0_15px_40px_rgba(99,91,255,0.2)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(99,91,255,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="absolute inset-0 bg-white/0 transition group-hover:bg-white/[0.04]" />

                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in to PayNova</span>

                      <span
                        aria-hidden="true"
                        className="text-lg transition-transform duration-200 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* DIVIDER */}

              <div className="my-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/[0.07]" />

                <span className="text-[8px] font-black uppercase tracking-[0.18em] text-white/15">
                  PayNova
                </span>

                <div className="h-px flex-1 bg-white/[0.07]" />
              </div>

              {/* REGISTER */}

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4.5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-black text-white/70">
                      New to PayNova?
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-white/25">
                      Create your account and get started.
                    </p>
                  </div>

                  <Link
                    href="/register"
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-[10px] font-black text-white/60 transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/10 hover:text-white"
                  >
                    Create account
                    <span className="ml-2 text-sm">
                      →
                    </span>
                  </Link>
                </div>
              </div>

              {/* SECURITY NOTE */}

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/[0.07] text-emerald-300">
                  <ShieldIcon size={15} />
                </div>

                <div>
                  <p className="text-[10px] font-black text-white/55">
                    Your security matters
                  </p>

                  <p className="mt-1 text-[9px] leading-5 text-white/20">
                    Never share your password, OTP,
                    PIN, or verification codes with
                    anyone.
                  </p>
                </div>
              </div>
            </div>

            {/* FOOTER */}

            <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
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
          </section>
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
        className="text-[10px] font-black uppercase tracking-[0.14em] text-white/35"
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
          className="min-h-13 w-full rounded-2xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/15 focus:border-[#635BFF]/50 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-50"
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
  const [visible, setVisible] =
    useState(false);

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
        className="min-h-13 w-full rounded-2xl border border-white/10 bg-white/[0.035] pl-11 pr-14 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/15 focus:border-[#635BFF]/50 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-50"
      />

      <button
        type="button"
        tabIndex={-1}
        onClick={() =>
          setVisible(
            (current) => !current,
          )
        }
        disabled={disabled}
        className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-white/25 transition hover:bg-white/[0.05] hover:text-white/60 disabled:pointer-events-none"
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
   FEATURE CARD
============================================================ */

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-[#A7A3FF]">
        {icon}
      </div>

      <p className="mt-4 text-xs font-black text-white/70">
        {title}
      </p>

      <p className="mt-1 text-[9px] leading-4 text-white/20">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoginLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07080d] px-4">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/20">
          <PayNovaLogo size={25} />
        </div>

        <div className="mt-5 flex items-center gap-3 text-sm font-bold text-white/35">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/15 border-t-[#817AFF]" />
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

function BoltIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M13.5 2 5 13h6l-.5 9L19 11h-6l.5-9Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M5 7.5A2.5 2.5 0 0 1 7.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7.5A2.5 2.5 0 0 1 5 16.5v-9Z"
        strokeLinejoin="round"
      />

      <path
        d="M5 9h14"
        strokeLinecap="round"
      />

      <path
        d="M16 14h5"
        strokeLinecap="round"
      />

      <circle
        cx="16"
        cy="14"
        r="0.8"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Z"
        strokeLinejoin="round"
      />

      <path
        d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"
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

  return getSafeRedirect(
    redirect,
  );
}

function isSafeAdminRedirect(
  redirect: string,
): boolean {
  if (!redirect.startsWith("/")) {
    return false;
  }

  if (
    redirect.startsWith("//")
  ) {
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

  if (
    redirect.startsWith("//")
  ) {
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
    normalized.includes(
      "invalid credentials",
    ) ||
    normalized.includes(
      "invalid email",
    ) ||
    normalized.includes(
      "invalid password",
    )
  ) {
    return "The email or password you entered is incorrect.";
  }

  if (
    normalized.includes(
      "inactive",
    ) ||
    normalized.includes(
      "deactivated",
    )
  ) {
    return "Your PayNova account is currently inactive. Please contact support.";
  }

  if (
    normalized.includes(
      "not verified",
    ) ||
    normalized.includes(
      "verification",
    )
  ) {
    return "Please verify your account before signing in.";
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
    "Unable to sign in. Please try again."
  );
}
