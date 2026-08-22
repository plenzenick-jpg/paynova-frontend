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

import AuthShell from "@/components/auth/AuthShell";
import AuthInput from "@/components/auth/AuthInput";
import PasswordInput from "@/components/auth/PasswordInput";

import { register } from "@/lib/api";

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterLoading />}>
      <RegisterContent />
    </Suspense>
  );
}

function RegisterLoading() {
  return (
    <main className="min-h-screen bg-[#f5faf7]">
      <div className="flex min-h-screen items-center justify-center px-5">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 shadow-lg shadow-emerald-600/20">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          </div>

          <p className="text-sm font-semibold text-gray-400">
            Loading PayNova...
          </p>
        </div>
      </div>
    </main>
  );
}

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [referralCode, setReferralCode] = useState("");

  const [acceptedTerms, setAcceptedTerms] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const urlReferral =
      searchParams.get("ref") ||
      searchParams.get("referral_code");

    if (urlReferral) {
      setReferralCode(
        urlReferral.trim().toUpperCase(),
      );
    }
  }, [searchParams]);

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
      setError(
        "Please complete all required fields.",
      );
      return;
    }

    if (cleanFirstName.length < 2) {
      setError(
        "Please enter a valid first name.",
      );
      return;
    }

    if (cleanLastName.length < 2) {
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

    if (passwordStrength.score < 3) {
      setError(
        "Please choose a stronger password.",
      );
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
        referral_code:
        cleanReferral || undefined,
      });

// Send welcome email after successful registration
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

      router.replace(
        `/login?${params.toString()}`,
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? getFriendlyRegisterError(
              error.message,
            )
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create your account."
      description="Join PayNova and bring your payments, earnings, and financial activity together."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerLinkHref="/login"
    >
      <form
        onSubmit={handleSubmit}
        className="auth-form"
        noValidate
      >
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm leading-5 text-red-700"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white">
                !
              </div>

              <p className="font-medium">
                {error}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AuthInput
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

          <AuthInput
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

        <AuthInput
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

        <div>
          <PasswordInput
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
          />

          {password && (
            <div className="mt-3">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(
                  (level) => (
                    <div
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        level <=
                        passwordStrength.score
                          ? "bg-emerald-500"
                          : "bg-gray-200"
                      }`}
                    />
                  ),
                )}
              </div>

              <div className="mt-2 flex items-center justify-between">
                <p
                  className={`text-[11px] font-bold ${
                    passwordStrength.score <= 2
                      ? "text-red-500"
                      : passwordStrength.score === 3
                        ? "text-amber-600"
                        : "text-emerald-600"
                  }`}
                >
                  {passwordStrength.label}
                </p>

                <p className="text-[10px] font-medium text-gray-400">
                  Use 8+ characters
                </p>
              </div>
            </div>
          )}
        </div>

        <PasswordInput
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
        />

        {confirmPassword && (
          <div
            className={`-mt-2 flex items-center gap-2 text-[11px] font-bold ${
              password === confirmPassword
                ? "text-emerald-600"
                : "text-red-500"
            }`}
          >
            <span>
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

        <div>
          <AuthInput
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
            required={false}
            disabled={loading}
          />

          {referralCode && (
            <div className="mt-2 flex items-start gap-2 text-[11px] font-medium leading-5 text-gray-400">
              <span className="text-emerald-500">
                ✓
              </span>

              <p>
                Referral code will be applied when
                your account is created.
              </p>
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50/60 p-3.5 text-xs leading-5 text-gray-500 transition hover:border-gray-200 hover:bg-gray-50">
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
            className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
          />

          <span>
            I agree to{" "}
            <Link
              href="/terms"
              className="font-bold text-emerald-600 transition hover:text-emerald-700"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="font-bold text-emerald-600 transition hover:text-emerald-700"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="auth-submit group"
        >
          {loading ? (
            <>
              <span className="auth-spinner" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create account</span>

              <span
                aria-hidden="true"
                className="text-lg transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </>
          )}
        </button>
      </form>

      <div className="auth-security-note">
        <div className="auth-security-icon">
          ✓
        </div>

        <div>
          <strong>
            Your information is protected
          </strong>

          <p>
            PayNova uses secure authentication to
            protect your account credentials.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}

function getFriendlyRegisterError(
  message: string,
): string {
  const normalized =
    message.toLowerCase();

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
    normalized.includes("failed to fetch")
  ) {
    return "Unable to connect to PayNova. Please check your internet connection and try again.";
  }

  return (
    message ||
    "Unable to create your account. Please try again."
  );
}