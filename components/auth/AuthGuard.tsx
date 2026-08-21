"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  clearAuthSession,
  getAccessToken,
} from "@/lib/auth";

interface AuthGuardProps {
  children: ReactNode;
}

export default function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [status, setStatus] = useState<
    "checking" | "authorized" | "redirecting"
  >("checking");

  useEffect(() => {
    let mounted = true;

    const redirectToLogin = () => {
      if (mounted) {
        setStatus("redirecting");
      }

      const redirectPath =
        pathname && pathname !== "/login"
          ? pathname
          : "/dashboard";

      router.replace(
        `/login?redirect=${encodeURIComponent(
          redirectPath,
        )}`,
      );
    };

    const validateSession = () => {
      const token = getAccessToken();

      if (!token) {
        redirectToLogin();
        return;
      }

      if (isTokenExpired(token)) {
        clearAuthSession();
        redirectToLogin();
        return;
      }

      if (mounted) {
        setStatus("authorized");
      }
    };

    validateSession();

    return () => {
      mounted = false;
    };
  }, [pathname, router]);

  if (status !== "authorized") {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}

/* ============================================================
   JWT EXPIRATION
   ============================================================ */

function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return true;
    }

    const payload = JSON.parse(
      decodeBase64Url(parts[1]),
    );

    /*
     * The client does not verify the JWT signature.
     * The backend remains the source of truth.
     *
     * This check only prevents obviously expired or
     * malformed tokens from being treated as active
     * on the client.
     */
    if (typeof payload.exp !== "number") {
      return false;
    }

    const currentTime = Math.floor(
      Date.now() / 1000,
    );

    return payload.exp <= currentTime;
  } catch {
    return true;
  }
}

function decodeBase64Url(value: string): string {
  const normalized = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padding =
    (4 - (normalized.length % 4)) % 4;

  const padded =
    normalized + "=".repeat(padding);

  const binary = atob(padded);

  const bytes = Uint8Array.from(
    binary,
    (character) => character.charCodeAt(0),
  );

  return new TextDecoder().decode(bytes);
}

/* ============================================================
   LOADING SCREEN
   ============================================================ */

function AuthLoadingScreen() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#f7f9fc] px-6"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex w-full max-w-xs flex-col items-center text-center">
        {/* Brand mark */}
        <div className="relative flex h-16 w-16 items-center justify-center">
          <div
            className="absolute inset-0 animate-spin rounded-[20px] border-[3px] border-slate-200 border-t-[#16a34a]"
            aria-hidden="true"
          />

          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-gradient-to-br from-green-500 to-green-700 text-sm font-black text-white shadow-xl shadow-green-600/20">
            P
          </div>
        </div>

        {/* Copy */}
        <h1 className="mt-6 text-base font-black tracking-[-0.02em] text-slate-950">
          Securing PayNova
        </h1>

        <p className="mt-1.5 text-xs font-medium leading-5 text-slate-400">
          Checking your account session...
        </p>

        {/* Loading indicator */}
        <div
          className="mt-5 flex items-center gap-1.5"
          aria-hidden="true"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-600 [animation-delay:0ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-600 [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-600 [animation-delay:300ms]" />
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   LOGOUT
   ============================================================ */

export function logout() {
  clearAuthSession();

  /*
   * replace() prevents the protected page from being
   * returned to through the browser's back button.
   */
  window.location.replace("/login");
}