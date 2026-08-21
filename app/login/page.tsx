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

import AuthShell from "@/components/auth/AuthShell";
import AuthInput from "@/components/auth/AuthInput";
import PasswordInput from "@/components/auth/PasswordInput";

import { login } from "@/lib/api";
import { saveAuthSession } from "@/lib/auth";

/*
 * ============================================================
 * LOGIN PAGE
 * ============================================================
 *
 * The page itself does NOT call useSearchParams().
 *
 * This allows Next.js to prerender the route safely.
 */
export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}

/*
 * ============================================================
 * LOGIN CONTENT
 * ============================================================
 */

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /*
   * ==========================================================
   * READ URL STATE
   * ==========================================================
   */

  const redirectParam = searchParams.get("redirect");

  const registered =
    searchParams.get("registered") === "true";

  const registeredEmail =
    searchParams.get("email");

  /*
   * ==========================================================
   * REGISTRATION SUCCESS MESSAGE
   * ==========================================================
   */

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

  /*
   * ==========================================================
   * LOGIN
   * ==========================================================
   */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedEmail =
      email.trim().toLowerCase();

    /*
     * Basic validation
     */

    if (!normalizedEmail || !password) {
      setError(
        "Please enter your email and password.",
      );

      return;
    }

    if (
      !normalizedEmail.includes("@") ||
      !normalizedEmail.includes(".")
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

      /*
       * Store authenticated session.
       */
      saveAuthSession(response);

      /*
       * Only allow safe internal redirects.
       */
      const destination =
        getSafeRedirect(redirectParam);

      /*
       * Replace login page in browser history.
       */
      router.replace(destination);

      /*
       * Refresh authenticated server components.
       */
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? getFriendlyLoginError(error.message)
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * ==========================================================
   * UI
   * ==========================================================
   */

  return (
    <AuthShell
      title="Welcome back."
      description="Sign in to continue to your PayNova account."
      footerText="Don't have an account?"
      footerLinkText="Create one"
      footerLinkHref="/register"
    >
      <form
        onSubmit={handleSubmit}
        className="auth-form"
        noValidate
      >
        {/* SUCCESS MESSAGE */}

        {success && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-5 text-emerald-700"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white">
                ✓
              </div>

              <p>{success}</p>
            </div>
          </div>
        )}

        {/* ERROR MESSAGE */}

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

        {/* EMAIL */}

        <AuthInput
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(event) =>
            setEmail(event.target.value)
          }
          disabled={loading}
        />

        {/* PASSWORD */}

        <PasswordInput
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          disabled={loading}
        />

        {/* OPTIONS */}

        <div className="auth-options">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={remember}
              disabled={loading}
              onChange={(event) =>
                setRemember(event.target.checked)
              }
            />

            <span>Remember me</span>
          </label>

          <Link
            href="/forgot-password"
            className={
              loading
                ? "pointer-events-none opacity-50"
                : ""
            }
          >
            Forgot password?
          </Link>
        </div>

        {/* SUBMIT */}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="auth-spinner" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <span>→</span>
            </>
          )}
        </button>
      </form>

      {/* SECURITY MESSAGE */}

      <div className="auth-security-note">
        <div className="auth-security-icon">
          ✓
        </div>

        <div>
          <strong>Your security matters</strong>

          <p>
            Never share your password or
            verification codes with anyone.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}

/*
 * ============================================================
 * LOADING FALLBACK
 * ============================================================
 */

function LoginLoading() {
  return (
    <AuthShell
      title="Welcome back."
      description="Sign in to continue to your PayNova account."
      footerText="Don't have an account?"
      footerLinkText="Create one"
      footerLinkHref="/register"
    >
      <div
        className="flex min-h-[260px] items-center justify-center"
        aria-label="Loading login"
      >
        <div className="flex items-center gap-3 text-sm text-gray-400">
          <span className="auth-spinner" />
          Loading...
        </div>
      </div>
    </AuthShell>
  );
}

/*
 * ============================================================
 * SAFE REDIRECT
 * ============================================================
 */

function getSafeRedirect(
  redirect: string | null,
): string {
  /*
   * Default destination.
   */
  if (!redirect) {
    return "/dashboard";
  }

  /*
   * Only allow internal absolute paths.
   */
  if (!redirect.startsWith("/")) {
    return "/dashboard";
  }

  /*
   * Prevent protocol-relative URLs:
   *
   * //evil.com
   */
  if (redirect.startsWith("//")) {
    return "/dashboard";
  }

  /*
   * Don't allow authentication pages
   * as post-login destinations.
   */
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

/*
 * ============================================================
 * FRIENDLY LOGIN ERRORS
 * ============================================================
 */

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
    normalized.includes("failed to fetch")
  ) {
    return "Unable to connect to PayNova. Please check your internet connection and try again.";
  }

  return (
    message ||
    "Unable to sign in. Please try again."
  );
}