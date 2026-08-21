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

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}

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

  return (
    <AuthShell
      title="Welcome back."
      description="Sign in securely to continue to your PayNova account."
      footerText="Don't have an account?"
      footerLinkText="Create one"
      footerLinkHref="/register"
    >
      <form
        onSubmit={handleSubmit}
        className="auth-form"
        noValidate
      >
        {success && (
          <div
            role="status"
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-5 text-emerald-700"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-black text-white">
                ✓
              </div>

              <p className="font-medium">
                {success}
              </p>
            </div>
          </div>
        )}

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

        <AuthInput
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

        <PasswordInput
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);

            if (error) {
              setError("");
            }
          }}
          disabled={loading}
        />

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
            className={`transition ${
              loading
                ? "pointer-events-none opacity-50"
                : ""
            }`}
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="auth-submit group"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="auth-spinner" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign in</span>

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
            Your security matters
          </strong>

          <p>
            Never share your password or
            verification codes with anyone.
          </p>
        </div>
      </div>
    </AuthShell>
  );
}

function LoginLoading() {
  return (
    <AuthShell
      title="Welcome back."
      description="Sign in securely to continue to your PayNova account."
      footerText="Don't have an account?"
      footerLinkText="Create one"
      footerLinkHref="/register"
    >
      <div
        className="flex min-h-[260px] items-center justify-center"
        aria-label="Loading login"
      >
        <div className="flex items-center gap-3 text-sm font-medium text-gray-400">
          <span className="auth-spinner" />
          Loading...
        </div>
      </div>
    </AuthShell>
  );
}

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