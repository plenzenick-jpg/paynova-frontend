"use client";

import Link from "next/link";
import {
  FormEvent,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { register } from "@/lib/api";

/* ============================================================
   PAGE
============================================================ */

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterLoading />}>
      <RegisterContent />
    </Suspense>
  );
}

/* ============================================================
   REGISTER CONTENT
============================================================ */

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const referralFromUrl = useMemo(() => {
    const value =
      searchParams.get("ref") ||
      searchParams.get("referral_code");

    return value?.trim().toUpperCase() || "";
  }, [searchParams]);

  useEffect(() => {
    if (referralFromUrl) {
      setReferralCode(referralFromUrl);
    }
  }, [referralFromUrl]);

  /* ==========================================================
     PASSWORD STRENGTH
  ========================================================== */

  const passwordStrength = useMemo(() => {
    if (!password) {
      return {
        score: 0,
        label: "",
      };
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
      return {
        score,
        label: "Weak password",
      };
    }

    if (score === 3) {
      return {
        score,
        label: "Fair password",
      };
    }

    if (score === 4) {
      return {
        score,
        label: "Good password",
      };
    }

    return {
      score,
      label: "Strong password",
    };
  }, [password]);

  /* ==========================================================
     SUBMIT
  ========================================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanReferral = referralCode
      .trim()
      .toUpperCase();

    if (
      !cleanFirstName ||
      !cleanLastName ||
      !cleanEmail ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (cleanFirstName.length < 2) {
      setError("Please enter a valid first name.");
      return;
    }

    if (cleanLastName.length < 2) {
      setError("Please enter a valid last name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Your password must be at least 8 characters long.",
      );
      return;
    }

    if (passwordStrength.score < 3) {
      setError("Please choose a stronger password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError(
        "Please accept the Terms of Service and Privacy Policy.",
      );
      return;
    }

    try {
      setLoading(true);

      await register({
        first_name: cleanFirstName,
        last_name: cleanLastName,
        email: cleanEmail,
        password,
        referral_code: cleanReferral || undefined,
      });

      /*
       * Welcome email remains separate from registration.
       * A mail failure should never invalidate account creation.
       */

      try {
        await fetch("/api/email/welcome-test", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: cleanEmail,
            firstName: cleanFirstName,
          }),
        });
      } catch (emailError) {
        console.error(
          "Welcome email could not be sent:",
          emailError,
        );
      }

      const params = new URLSearchParams();

      params.set("registered", "true");
      params.set("email", cleanEmail);

      router.replace(`/login?${params.toString()}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? getFriendlyRegisterError(err.message)
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     PAGE
  ========================================================== */

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07080d] text-white">
      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div
        className="pointer-events-none fixed inset-0"
        aria-hidden="true"
      >
        <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#635BFF]/16 blur-[130px]" />

        <div className="absolute right-[-180px] top-[25%] h-[420px] w-[420px] rounded-full bg-blue-500/[0.06] blur-[140px]" />

        <div className="absolute bottom-[-220px] left-[25%] h-[420px] w-[420px] rounded-full bg-fuchsia-500/[0.05] blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,8,13,0.25)_55%,rgba(7,8,13,0.85)_100%)]" />
      </div>

      {/* ======================================================
          APP SHELL
      ====================================================== */}

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-4 py-5 sm:px-6 lg:px-8">
        {/* ==================================================
            HEADER
        ================================================== */}

        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/20 transition group-hover:scale-[1.03]">
              <PayNovaLogo size={19} />
            </div>

            <div>
              <p className="text-lg font-black tracking-[-0.05em]">
                PayNova
              </p>

              <p className="text-[7px] font-black uppercase tracking-[0.2em] text-[#9B96FF]">
                Digital finance
              </p>
            </div>
          </Link>

          <Link
            href="/login"
            className="inline-flex min-h-10 items-center rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 text-[10px] font-black text-white/55 transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/10 hover:text-white"
          >
            Sign in
            <span className="ml-2 text-sm">→</span>
          </Link>
        </header>

        {/* ==================================================
            MAIN
        ================================================== */}

        <div className="flex flex-1 items-center justify-center py-8 sm:py-12">
          <div className="w-full max-w-[560px]">
            {/* ==================================================
                TOP MINI DASHBOARD CARD
            ================================================== */}

            <div className="mb-4 overflow-hidden rounded-[24px] border border-white/[0.07] bg-[#101118]/80 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.25)] backdrop-blur-xl sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.18em] text-white/25">
                    Welcome to PayNova
                  </p>

                  <p className="mt-1 text-sm font-black tracking-[-0.025em] text-white/75">
                    Set up your account
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF]/10 text-[#A7A3FF]">
                  <UserPlusIcon />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <MiniStatus
                  number="01"
                  label="Account"
                  active
                />

                <MiniStatus
                  number="02"
                  label="Wallet"
                />

                <MiniStatus
                  number="03"
                  label="Dashboard"
                />
              </div>
            </div>

            {/* ==================================================
                REGISTER CARD
            ================================================== */}

            <section className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0d0e15]/95 shadow-[0_30px_100px_rgba(0,0,0,0.42)] backdrop-blur-2xl">
              {/* CARD HEADER */}

              <div className="border-b border-white/[0.06] px-5 py-6 sm:px-7 sm:py-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#635BFF]/15 bg-[#635BFF]/10 text-[#A7A3FF]">
                    <SparkIcon />
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.17em] text-[#938EFF]">
                      Create account
                    </p>

                    <h1 className="mt-2 text-2xl font-black tracking-[-0.055em] sm:text-3xl">
                      Get started with PayNova.
                    </h1>

                    <p className="mt-2 max-w-md text-xs font-medium leading-5 text-white/30">
                      Create your account to access your
                      wallet, payments, investments, tasks,
                      and earnings.
                    </p>
                  </div>
                </div>
              </div>

              {/* FORM */}

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                {error && (
                  <div
                    role="alert"
                    className="mb-5 rounded-2xl border border-red-400/15 bg-red-500/[0.06] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-xs font-black text-red-300">
                        !
                      </div>

                      <div>
                        <p className="text-xs font-black text-red-300">
                          Registration failed
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-red-200/50">
                          {error}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="space-y-4"
                  noValidate
                >
                  {/* NAME */}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <DashboardInput
                      label="First name"
                      name="first_name"
                      placeholder="John"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(event) => {
                        setFirstName(event.target.value);

                        if (error) {
                          setError("");
                        }
                      }}
                      disabled={loading}
                    />

                    <DashboardInput
                      label="Last name"
                      name="last_name"
                      placeholder="Doe"
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(event) => {
                        setLastName(event.target.value);

                        if (error) {
                          setError("");
                        }
                      }}
                      disabled={loading}
                    />
                  </div>

                  {/* EMAIL */}

                  <DashboardInput
                    label="Email address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    inputMode="email"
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
                    <DashboardPasswordInput
                      label="Password"
                      name="password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);

                        if (error) {
                          setError("");
                        }
                      }}
                      disabled={loading}
                      autoComplete="new-password"
                    />

                    {password && (
                      <div className="mt-3 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-3">
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <div
                              key={level}
                              className={`h-1.5 flex-1 rounded-full transition ${
                                level <=
                                passwordStrength.score
                                  ? level <= 2
                                    ? "bg-red-400"
                                    : level === 3
                                      ? "bg-amber-400"
                                      : "bg-emerald-400"
                                  : "bg-white/[0.07]"
                              }`}
                            />
                          ))}
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <p
                            className={`text-[9px] font-black ${
                              passwordStrength.score <= 2
                                ? "text-red-300"
                                : passwordStrength.score === 3
                                  ? "text-amber-300"
                                  : "text-emerald-300"
                            }`}
                          >
                            {passwordStrength.label}
                          </p>

                          <p className="text-[8px] font-semibold text-white/20">
                            8+ characters
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* CONFIRM PASSWORD */}

                  <DashboardPasswordInput
                    label="Confirm password"
                    name="confirm_password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(
                        event.target.value,
                      );

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={loading}
                    autoComplete="new-password"
                  />

                  {confirmPassword && (
                    <div
                      className={`-mt-1 flex items-center gap-2 text-[9px] font-black ${
                        password === confirmPassword
                          ? "text-emerald-300"
                          : "text-red-300"
                      }`}
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.04]">
                        {password === confirmPassword
                          ? "✓"
                          : "!"}
                      </span>

                      <span>
                        {password === confirmPassword
                          ? "Passwords match"
                          : "Passwords do not match"}
                      </span>
                    </div>
                  )}

                  {/* REFERRAL */}

                  <DashboardInput
                    label="Referral code"
                    name="referral_code"
                    placeholder="Optional"
                    autoComplete="off"
                    value={referralCode}
                    onChange={(event) => {
                      setReferralCode(
                        event.target.value.toUpperCase(),
                      );

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={loading}
                    required={false}
                  />

                  {referralCode && (
                    <div className="-mt-1 flex items-center gap-2 text-[9px] font-medium text-white/25">
                      <span className="text-emerald-300">
                        ✓
                      </span>

                      Referral code will be applied to
                      your account.
                    </div>
                  )}

                  {/* TERMS */}

                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-white/10 hover:bg-white/[0.035]">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      disabled={loading}
                      onChange={(event) => {
                        setAcceptedTerms(
                          event.target.checked,
                        );

                        if (error) {
                          setError("");
                        }
                      }}
                      className="peer sr-only"
                    />

                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition ${
                        acceptedTerms
                          ? "border-[#635BFF] bg-[#635BFF]"
                          : "border-white/15 bg-white/[0.04]"
                      }`}
                    >
                      {acceptedTerms && (
                        <span className="text-[9px] font-black text-white">
                          ✓
                        </span>
                      )}
                    </span>

                    <span className="text-[9px] leading-5 text-white/30">
                      I agree to{" "}
                      <Link
                        href="/terms"
                        className="font-black text-[#9B96FF] hover:text-white"
                      >
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="font-black text-[#9B96FF] hover:text-white"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  {/* SUBMIT */}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative flex min-h-13 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#635BFF] to-[#5148E8] px-5 text-sm font-black text-white shadow-[0_15px_40px_rgba(99,91,255,0.18)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(99,91,255,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="absolute inset-0 bg-white/0 transition group-hover:bg-white/[0.04]" />

                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                        <span>
                          Creating account...
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          Create PayNova account
                        </span>

                        <span className="text-lg transition-transform duration-200 group-hover:translate-x-1">
                          →
                        </span>
                      </>
                    )}
                  </button>
                </form>

                {/* SECURITY */}

                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/[0.06] text-emerald-300">
                    <ShieldIcon size={15} />
                  </div>

                  <div>
                    <p className="text-[9px] font-black text-white/50">
                      Secure account setup
                    </p>

                    <p className="mt-1 text-[8px] leading-5 text-white/20">
                      Never share your password, OTP, PIN,
                      or verification codes with anyone.
                    </p>
                  </div>
                </div>

                {/* LOGIN */}

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-5">
                  <div>
                    <p className="text-[10px] font-black text-white/55">
                      Already have an account?
                    </p>

                    <p className="mt-1 text-[8px] text-white/20">
                      Sign in to continue to PayNova.
                    </p>
                  </div>

                  <Link
                    href="/login"
                    className="inline-flex min-h-10 items-center rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 text-[9px] font-black text-white/55 transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/10 hover:text-white"
                  >
                    Sign in
                    <span className="ml-2 text-sm">
                      →
                    </span>
                  </Link>
                </div>
              </div>
            </section>

            {/* FOOTER */}

            <p className="mt-5 text-center text-[8px] font-medium tracking-wide text-white/15">
              © {new Date().getFullYear()} PayNova ·
              Secure digital finance
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   DASHBOARD INPUT
============================================================ */

function DashboardInput({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  inputMode,
  value,
  onChange,
  disabled = false,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="text-[9px] font-black uppercase tracking-[0.14em] text-white/30"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        className="mt-2 min-h-12 w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/[0.13] focus:border-[#635BFF]/45 focus:bg-white/[0.04] focus:ring-4 focus:ring-[#635BFF]/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}

/* ============================================================
   PASSWORD INPUT
============================================================ */

function DashboardPasswordInput({
  label,
  name,
  value,
  onChange,
  disabled,
  autoComplete,
}: {
  label: string;
  name: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={name}
        className="text-[9px] font-black uppercase tracking-[0.14em] text-white/30"
      >
        {label}
      </label>

      <div className="relative mt-2">
        <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/20">
          <LockIcon />
        </div>

        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          placeholder="••••••••"
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="min-h-12 w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] pl-11 pr-14 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/[0.13] focus:border-[#635BFF]/45 focus:bg-white/[0.04] focus:ring-4 focus:ring-[#635BFF]/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
        />

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-white/20 transition hover:bg-white/[0.05] hover:text-white/60 disabled:pointer-events-none"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   MINI STATUS
============================================================ */

function MiniStatus({
  number,
  label,
  active = false,
}: {
  number: string;
  label: string;
  active?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-2.5 ${
        active
          ? "border-[#635BFF]/20 bg-[#635BFF]/[0.07]"
          : "border-white/[0.05] bg-white/[0.018]"
      }`}
    >
      <p
        className={`text-[8px] font-black ${
          active
            ? "text-[#A7A3FF]"
            : "text-white/20"
        }`}
      >
        {number}
      </p>

      <p className="mt-1 text-[8px] font-semibold text-white/30">
        {label}
      </p>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function RegisterLoading() {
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
   USER PLUS ICON
============================================================ */

function UserPlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="9" cy="8" r="3.5" />

      <path
        d="M3.5 20c.6-3.5 2.5-5.5 5.5-5.5s4.9 2 5.5 5.5"
        strokeLinecap="round"
      />

      <path
        d="M17 8v6M14 11h6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ============================================================
   LOCK ICON
============================================================ */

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

/* ============================================================
   EYE
============================================================ */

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

/* ============================================================
   EYE OFF
============================================================ */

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

/* ============================================================
   SHIELD
============================================================ */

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

/* ============================================================
   SPARK
============================================================ */

function SparkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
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
   ERROR HANDLING
============================================================ */

function getFriendlyRegisterError(
  message: string,
): string {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("already exists") ||
    normalized.includes("already registered") ||
    normalized.includes("email already")
  ) {
    return "An account with this email already exists. Please sign in instead.";
  }

  if (
    normalized.includes("referral") &&
    normalized.includes("invalid")
  ) {
    return "The referral code you entered is invalid. Please check it and try again.";
  }

  if (normalized.includes("password")) {
    return message;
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
    "Unable to create your account. Please try again."
  );
}