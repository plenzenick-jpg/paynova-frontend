"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import {
  getStoredUser,
  getToken,
} from "@/lib/auth";

type AdminGuardProps = {
  children: ReactNode;
};

export default function AdminGuard({
  children,
}: AdminGuardProps) {
  const router = useRouter();

  const [checking, setChecking] =
    useState(true);

  const [authorized, setAuthorized] =
    useState(false);

  useEffect(() => {
    const token = getToken();
    const user = getStoredUser();

    // ========================================================
    // NO AUTHENTICATION
    // ========================================================

    if (!token || !user) {
      router.replace("/login");
      return;
    }

    // ========================================================
    // ADMIN ACCESS CHECK
    // ========================================================

    if (
      user.role !== "ADMIN" &&
      user.role !== "OWNER"
    ) {
      router.replace("/dashboard");
      return;
    }

    // ========================================================
    // AUTHORIZED
    // ========================================================

    setAuthorized(true);
    setChecking(false);
  }, [router]);

  // ==========================================================
  // CHECKING
  // ==========================================================

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f9fc]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-lg font-black text-white shadow-lg shadow-[#635BFF]/20">
            P
          </div>

          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-200">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#635BFF]" />
          </div>

          <p className="text-sm font-semibold text-gray-400">
            Checking admin access...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // UNAUTHORIZED
  // ==========================================================

  if (!authorized) {
    return null;
  }

  // ==========================================================
  // ADMIN CONTENT
  // ==========================================================

  return <>{children}</>;
}