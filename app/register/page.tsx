"use client";

import Link from "next/link";
import {
  FormEvent,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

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
  const searchParams =
    useSearchParams();

  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [referralCode, setReferralCode] =
    useState("");

  const [acceptedTerms, setAcceptedTerms] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const referralFromUrl = useMemo(() => {
    const value =
      searchParams.get("ref") ||
      searchParams.get("referral_code");

    return value?.trim().toUpperCase() || "";
  }, [searchParams]);

  useEffect(() => {
    if (referralFromUrl) {
      setReferralCode(
        referralFromUrl,
      );
    }
  }, [referralFromUrl]);

  const passwordStrength = useMemo(() => {
    if (!password) {
      return {
        score: 0,
        label: "",
      };
    }

    let score = 0;

    if (password.length >= 8) {
      score++;
    }

    if (/[A-Z]/.test(password)) {
      score++;
    }

    if (/[a-z]/.test(password)) {
      score++;
    }

    if (/[0-9]/.test(password)) {
      score++;
    }

    if (/[^A-Za-z0-9]/.test(password)) {
      score++;
    }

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

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    const cleanFirstName =
      firstName.trim();

    const cleanLastName =
      lastName.trim();

    const cleanEmail =
      email.trim().toLowerCase();

    const cleanReferral =
      referralCode.trim().toUpperCase();

    if (
      !cleanFirstName ||
      !cleanLastName ||
      !cleanEmail ||
      !password ||
      !confirmPassword
    ) {
      setError(
        "Please complete all required fields.",
      );
      return;
    }

    if (
      cleanFirstName.length < 2
    ) {
      setError(
        "Please enter a valid first name.",
      );
      return;
    }

    if (
      cleanLastName.length < 2
    ) {
      setError(
        "Please enter a valid last name.",
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        cleanEmail,
      )
    ) {
      setError(
        "Please enter a valid email address.",
      );
      return;
    }

    if (password.length < 8) {
      setError(
        "Your password must be at least 8 characters long.",
      );
      return;
    }

    if (
      passwordStrength.score < 3
    ) {
      setError(
        "Please choose a stronger password.",
      );
      return;
    }

    if (
      password !==
      confirmPassword
    ) {
      setError(
        "Passwords do not match.",
      );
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
        first_name:
          cleanFirstName,

        last_name:
          cleanLastName,

        email:
          cleanEmail,

        password,

        referral_code:
          cleanReferral || undefined,
      });

      /*
       * The backend registration request is the source of truth.
       * The welcome-email endpoint is intentionally kept separate
       * so a mail delivery issue cannot make account creation fail.
       */
      try {
        await fetch(
          "/api/email/welcome-test",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              email: cleanEmail,
              firstName:
                cleanFirstName,
            }),
          },
        );
      } catch (emailError) {
        console.error(
          "Welcome email could not be sent:",
          emailError,
        );
      }

      const params =
        new URLSearchParams();

      params.set(
        "registered",
        "true",
      );

      params.set(
        "email",
        cleanEmail,
      );

      router.replace(
        `/login?${params.toString()}`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? getFriendlyRegisterError(
              err.message,
            )
          : "Unable to create your account. Please try again.",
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
        <div className="absolute -left-48 -top-40 h-[520px] w-[520px] rounded-full bg-[#635BFF]/20 blur-[140px]" />

        <div className="absolute right-[-180px] top-[25%] h-[500px] w-[500px] rounded-full bg-fuchsia-500/[0.08] blur-[150px]" />

        <div className="absolute bottom-[-220px] left-[25%] h-[500px] w-[500px] rounded-full bg-blue-500/[0.07] blur-[150px]" />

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

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div className="relative flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-[1240px] overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.035] shadow-[0_40px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:grid-cols-[0.88fr_1.12fr]">
          {/* ==================================================
              LEFT BRAND PANEL
          ================================================== */}

          <section className="relative hidden overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#10111a] via-[#0b0c13] to-[#08090e] p-10 lg:flex lg:min-h-[780px] lg:flex-col xl:p-12">
            <div
              className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full bg-[#635BFF]/15 blur-[110px]"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-[100px]"
              aria-hidden="true"
            />

            {/* BRAND */}

            <Link
              href="/"
              className="relative flex w-fit items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/25">
                <PayNovaLogo />
              </div>

              <div>
                <p className="text-xl font-black tracking-[-0.045em]">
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
                Start your journey
              </p>

              <h1 className="mt-4 max-w-xl text-5xl font-black leading-[1.02] tracking-[-0.065em] xl:text-6xl">
                One account.
                <br />
                More possibilities.
              </h1>

              <p className="mt-6 max-w-lg text-sm font-medium leading-7 text-white/40">
                Create your PayNova account and bring
                payments, wallet activity, investments,
                tasks, and earnings together in one place.
              </p>

              <div className="mt-10 grid max-w-xl gap-3">
                <BenefitRow
                  icon={<WalletIcon />}
                  title="Manage your money"
                  description="Track balances, deposits and withdrawals."
                />

                <BenefitRow
                  icon={<ChartIcon />}
                  title="Grow with PayNova"
                  description="Access investment opportunities and task earnings."
                />

                <BenefitRow
                  icon={<ShieldIcon />}
                  title="Stay protected"
                  description="Secure account access and transaction controls."
                />
              </div>
            </div>

            <p className="relative mt-10 text-[9px] font-medium tracking-wide text-white/20">
              © {new Date().getFullYear()} PayNova.
              Secure digital finance.
            </p>
          </section>

          {/* ==================================================
              FORM PANEL
          ================================================== */}

          <section className="min-h-[780px] bg-[#0a0b11]/95 p-5 sm:p-8 md:p-10 xl:p-12">
            {/* MOBILE BRAND */}

            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link
                href="/"
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/20">
                  <PayNovaLogo size={19} />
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

              <span className="rounded-full border border-[#635BFF]/15 bg-[#635BFF]/10 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] text-[#A7A3FF]">
                Create account
              </span>
            </div>

            <div className="mx-auto flex w-full max-w-[570px] flex-col">
              {/* HEADER */}

              <div className="mb-7">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#635BFF]/15 bg-[#635BFF]/10 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#817AFF]" />

                  <span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#A7A3FF]">
                    Account registration
                  </span>
                </div>

                <h2 className="text-3xl font-black tracking-[-0.055em] sm:text-4xl">
                  Create your account.
                </h2>

                <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-white/35">
                  Join PayNova and bring your payments,
                  earnings, and financial activity together.
                </p>
              </div>

              {/* ERROR */}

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
                        Registration failed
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
                className="space-y-4"
                noValidate
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <DarkInput
                    label="First name"
                    name="first_name"
                    placeholder="John"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => {
                      setFirstName(
                        event.target.value,
                      );

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={loading}
                  />

                  <DarkInput
                    label="Last name"
                    name="last_name"
                    placeholder="Doe"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(event) => {
                      setLastName(
                        event.target.value,
                      );

                      if (error) {
                        setError("");
                      }
                    }}
                    disabled={loading}
                  />
                </div>

                <DarkInput
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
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

                {/* PASSWORD */}

                <div>
                  <DarkPasswordInput
                    label="Password"
                    name="password"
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
                    autoComplete="new-password"
                  />

                  {password && (
                    <div className="mt-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map(
                          (level) => (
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
                          ),
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <p
                          className={`text-[10px] font-black ${
                            passwordStrength.score <=
                            2
                              ? "text-red-300"
                              : passwordStrength.score ===
                                  3
                                ? "text-amber-300"
                                : "text-emerald-300"
                          }`}
                        >
                          {
                            passwordStrength.label
                          }
                        </p>

                        <p className="text-[9px] font-semibold text-white/20">
                          8+ characters recommended
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* CONFIRM PASSWORD */}

                <DarkPasswordInput
                  label="Confirm password"
                  name="confirm_password"
                  value={
                    confirmPassword
                  }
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
                    className={`-mt-1 flex items-center gap-2 text-[10px] font-black ${
                      password ===
                      confirmPassword
                        ? "text-emerald-300"
                        : "text-red-300"
                    }`}
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.04]">
                      {password ===
                      confirmPassword
                        ? "✓"
                        : "!"}
                    </span>

                    <span>
                      {password ===
                      confirmPassword
                        ? "Passwords match"
                        : "Passwords do not match"}
                    </span>
                  </div>
                )}

                {/* REFERRAL */}

                <div>
                  <DarkInput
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
                    <div className="mt-2 flex items-start gap-2 text-[10px] font-medium leading-5 text-white/25">
                      <span className="text-emerald-300">
                        ✓
                      </span>

                      <p>
                        Referral code will be applied
                        when your account is created.
                      </p>
                    </div>
                  )}
                </div>

                {/* TERMS */}

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-white/10 hover:bg-white/[0.04]">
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

                  <span className="text-[10px] leading-5 text-white/35">
                    I agree to{" "}
                    <Link
                      href="/terms"
                      className="font-black text-[#9B96FF] transition hover:text-white"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-black text-[#9B96FF] transition hover:text-white"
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
                  className="group relative mt-1 flex min-h-13 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#635BFF] to-[#5148E8] px-5 text-sm font-black text-white shadow-[0_15px_40px_rgba(99,91,255,0.2)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(99,91,255,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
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

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.018] p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/[0.07] text-emerald-300">
                  <ShieldIcon size={15} />
                </div>

                <div>
                  <p className="text-[10px] font-black text-white/55">
                    Your information is protected
                  </p>

                  <p className="mt-1 text-[9px] leading-5 text-white/20">
                    PayNova uses secure authentication to
                    protect your account credentials.
                    Never share your password, OTP, PIN,
                    or verification codes.
                  </p>
                </div>
              </div>

              {/* LOGIN LINK */}

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.06] pt-5">
                <div>
                  <p className="text-xs font-black text-white/60">
                    Already have an account?
                  </p>

                  <p className="mt-1 text-[9px] text-white/20">
                    Sign in to access your dashboard.
                  </p>
                </div>

                <Link
                  href="/login"
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-[10px] font-black text-white/60 transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/10 hover:text-white"
                >
                  Sign in
                  <span className="ml-2 text-sm">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   INPUT
============================================================ */

function DarkInput({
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
        className="text-[10px] font-black uppercase tracking-[0.14em] text-white/35"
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
        className="mt-2 min-h-12 w-full rounded-2xl border border-white/10 bg-white/[0.035] px-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/15 focus:border-[#635BFF]/50 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
}

/* ============================================================
   PASSWORD INPUT
============================================================ */

function DarkPasswordInput({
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
  const [visible, setVisible] =
    useState(false);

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
          <LockIcon />
        </div>

        <input
          id={name}
          name={name}
          type={
            visible
              ? "text"
              : "password"
          }
          placeholder="••••••••"
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="min-h-12 w-full rounded-2xl border border-white/10 bg-white/[0.035] pl-11 pr-14 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 hover:border-white/15 focus:border-[#635BFF]/50 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-50"
        />

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() =>
            setVisible(
              (current) => !current,
            )
          }
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-white/20 transition hover:bg-white/[0.05] hover:text-white/60 disabled:pointer-events-none"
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
   BENEFIT
============================================================ */

function BenefitRow({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-[#A7A3FF]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-black text-white/70">
          {title}
        </p>

        <p className="mt-1 text-[9px] leading-4 text-white/20">
          {description}
        </p>
      </div>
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
   ICONS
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

function ChartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M4 19V5"
        strokeLinecap="round"
      />

      <path
        d="M4 19h16"
        strokeLinecap="round"
      />

      <path
        d="m7 15 4-4 3 2 5-6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M15 7h4v4"
        strokeLinecap="round"
        strokeLinejoin="round"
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
   ERROR HANDLING
============================================================ */

function getFriendlyRegisterError(
  message: string,
): string {
  const normalized =
    message.toLowerCase();

  if (
    normalized.includes(
      "already exists",
    ) ||
    normalized.includes(
      "already registered",
    ) ||
    normalized.includes(
      "email already",
    )
  ) {
    return "An account with this email already exists. Please sign in instead.";
  }

  if (
    normalized.includes(
      "referral",
    ) &&
    normalized.includes(
      "invalid",
    )
  ) {
    return "The referral code you entered is invalid. Please check it and try again.";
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
    "Unable to create your account. Please try again."
  );
}