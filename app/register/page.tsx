"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";

import AuthShell from "@/components/auth/AuthShell";
import AuthInput from "@/components/auth/AuthInput";
import PasswordInput from "@/components/auth/PasswordInput";

import { register } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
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

  /*
   * ============================================================
   * REFERRAL CODE
   * ============================================================
   *
   * Supports:
   *
   * /register?ref=ABC123
   *
   * and:
   *
   * /register?referral_code=ABC123
   */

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

  /*
   * ============================================================
   * PASSWORD STRENGTH
   * ============================================================
   */

  const passwordStrength =
    useMemo(() => {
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

      if (!password) {
        return {
          score: 0,
          label: "",
        };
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

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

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

    /*
     * Required fields
     */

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

    /*
     * Name validation
     */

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

    /*
     * Email validation
     */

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

    /*
     * Password validation
     */

    if (password.length < 8) {
      setError(
        "Your password must be at least 8 characters long.",
      );

      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match.",
      );

      return;
    }

    /*
     * Terms
     */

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

      /*
       * Send the user to login after registration.
       *
       * The email is passed so the login page can
       * automatically populate it.
       */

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
      description="Join PayNova and bring your payments, earnings and financial activity together."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerLinkHref="/login"
    >
      <form
        onSubmit={handleSubmit}
        className="auth-form"
        noValidate
      >
        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white">
                !
              </div>

              <p>{error}</p>
            </div>
          </div>
        )}

        {/* NAME */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AuthInput
            label="First name"
            name="first_name"
            placeholder="John"
            autoComplete="given-name"
            value={firstName}
            onChange={(event) =>
              setFirstName(
                event.target.value,
              )
            }
            disabled={loading}
          />

          <AuthInput
            label="Last name"
            name="last_name"
            placeholder="Doe"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) =>
              setLastName(
                event.target.value,
              )
            }
            disabled={loading}
          />
        </div>

        {/* EMAIL */}

        <AuthInput
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(event) =>
            setEmail(
              event.target.value,
            )
          }
          disabled={loading}
        />

        {/* PASSWORD */}

        <div>
          <PasswordInput
            label="Password"
            name="password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value,
              )
            }
            disabled={loading}
          />

          {password && (
            <div className="mt-3">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(
                  (level) => (
                    <div
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition ${
                        level <=
                        passwordStrength.score
                          ? "bg-[#635BFF]"
                          : "bg-gray-200"
                      }`}
                    />
                  ),
                )}
              </div>

              <p className="mt-2 text-[11px] font-semibold text-gray-400">
                {passwordStrength.label}
              </p>
            </div>
          )}
        </div>

        {/* CONFIRM PASSWORD */}

        <PasswordInput
          label="Confirm password"
          name="confirm_password"
          value={confirmPassword}
          onChange={(event) =>
            setConfirmPassword(
              event.target.value,
            )
          }
          disabled={loading}
        />

        {confirmPassword && (
          <p
            className={`-mt-2 text-[11px] font-semibold ${
              password === confirmPassword
                ? "text-emerald-600"
                : "text-red-500"
            }`}
          >
            {password === confirmPassword
              ? "Passwords match"
              : "Passwords do not match"}
          </p>
        )}

        {/* REFERRAL */}

        <div>
          <AuthInput
            label="Referral code"
            name="referral_code"
            placeholder="Optional"
            autoComplete="off"
            value={referralCode}
            onChange={(event) =>
              setReferralCode(
                event.target.value.toUpperCase(),
              )
            }
            required={false}
            disabled={loading}
          />

          {referralCode && (
            <p className="mt-2 text-[11px] font-medium text-gray-400">
              Referral code will be applied when
              your account is created.
            </p>
          )}
        </div>

        {/* TERMS */}

        <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-gray-500">
          <input
            type="checkbox"
            checked={acceptedTerms}
            disabled={loading}
            onChange={(event) =>
              setAcceptedTerms(
                event.target.checked,
              )
            }
            className="mt-1 h-4 w-4 shrink-0 accent-[#635BFF]"
          />

          <span>
            I agree to the{" "}
            <Link
              href="/terms"
              className="font-bold text-[#635BFF]"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="font-bold text-[#635BFF]"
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
          className="auth-submit"
        >
          {loading ? (
            <>
              <span className="auth-spinner" />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <span>→</span>
            </>
          )}
        </button>
      </form>

      {/* SECURITY */}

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

/*
 * ============================================================
 * FRIENDLY REGISTER ERRORS
 * ============================================================
 */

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

  if (
    normalized.includes("password")
  ) {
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