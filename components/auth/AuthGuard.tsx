"use client";

import {
  ReactNode,
  useEffect,
  useState,
} from "react";
import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  getAccessToken,
  clearAuthSession,
} from "@/lib/auth";

interface AuthGuardProps {
  children: ReactNode;
}

interface AuthGuardOptions {
  redirectAuthenticated?: boolean;
}

export default function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    function checkAuthentication() {
      const token = getAccessToken();

      /*
       * No token:
       * User is not authenticated.
       */
      if (!token) {
        if (active) {
          setAuthorized(false);
          setChecking(false);
        }

        const redirect = pathname || "/dashboard";

        router.replace(
          `/login?redirect=${encodeURIComponent(
            redirect,
          )}`,
        );

        return;
      }

      /*
       * Basic JWT validation.
       *
       * We don't trust this as backend authentication.
       * The backend remains the real authority.
       *
       * This simply prevents obviously expired/
       * malformed tokens from keeping the user
       * inside the protected UI.
       */
      if (isTokenExpired(token)) {
        clearAuthSession();

        if (active) {
          setAuthorized(false);
          setChecking(false);
        }

        router.replace(
          `/login?redirect=${encodeURIComponent(
            pathname || "/dashboard",
          )}`,
        );

        return;
      }

      if (active) {
        setAuthorized(true);
        setChecking(false);
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [pathname, router]);

  /*
   * Keep the loading screen visible while
   * authentication is being checked.
   */
  if (checking) {
    return <AuthLoadingScreen />;
  }

  /*
   * Don't render protected content if the
   * authentication check failed.
   */
  if (!authorized) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}

/*
 * ============================================================
 * JWT EXPIRATION CHECK
 * ============================================================
 *
 * This does NOT verify the JWT signature.
 *
 * It only checks the exp claim when available.
 * The backend is still responsible for actual
 * authentication and authorization.
 */
function isTokenExpired(
  token: string,
): boolean {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return true;
    }

    const payload = JSON.parse(
      base64UrlDecode(parts[1]),
    );

    /*
     * If there is no exp claim, allow the token
     * through and let the backend validate it.
     */
    if (
      typeof payload.exp !== "number"
    ) {
      return false;
    }

    const currentTime =
      Math.floor(Date.now() / 1000);

    return payload.exp <= currentTime;
  } catch {
    /*
     * A malformed JWT should not be trusted.
     */
    return true;
  }
}

/*
 * Decode JWT base64url payload safely.
 */
function base64UrlDecode(
  value: string,
): string {
  const normalized = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded =
    normalized +
    "=".repeat(
      (4 - (normalized.length % 4)) % 4,
    );

  return decodeURIComponent(
    Array.from(
      atob(padded),
      (character) =>
        `%${character
          .charCodeAt(0)
          .toString(16)
          .padStart(2, "0")}`,
    ).join(""),
  );
}

/*
 * ============================================================
 * LOADING SCREEN
 * ============================================================
 */

function AuthLoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f9fc]">
      <div className="flex flex-col items-center">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-2xl border-4 border-gray-200 border-t-[#635BFF]" />

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white shadow-lg shadow-[#635BFF]/20">
            P
          </div>
        </div>

        <p className="mt-5 text-sm font-bold text-gray-700">
          Loading PayNova
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Securing your session...
        </p>
      </div>
    </main>
  );
}

/*
 * ============================================================
 * LOGOUT
 * ============================================================
 */

export function logout() {
  clearAuthSession();

  /*
   * replace() prevents the protected page from
   * remaining in the browser history.
   */
  window.location.replace("/login");
}