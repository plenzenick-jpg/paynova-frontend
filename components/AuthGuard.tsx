"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getToken } from "@/lib/auth";

type AuthGuardProps = {
  children: ReactNode;
};

function PayNovaLoader() {
  return (
    <main className="flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f9fc] px-6">
      {/* Ambient background */}
      <div
        className="pointer-events-none fixed -left-32 -top-32 h-72 w-72 rounded-full bg-[#635BFF]/10 blur-3xl"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none fixed -bottom-32 -right-32 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col items-center text-center">
        {/* Logo */}
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-[18px] bg-[#635BFF]/15" />

          <div className="relative flex h-14 w-14 items-center justify-center rounded-[18px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] text-lg font-black text-white shadow-xl shadow-[#635BFF]/20">
            P
          </div>
        </div>

        {/* Loading indicator */}
        <div className="mt-6 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#635BFF] [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#635BFF] [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#635BFF]" />
        </div>

        <p className="mt-4 text-sm font-black tracking-[-0.01em] text-slate-900">
          Loading PayNova
        </p>

        <p className="mt-1 text-[11px] font-medium text-slate-400">
          Securing your session...
        </p>
      </div>
    </main>
  );
}

export default function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    if (mounted) {
      setChecking(false);
    }

    return () => {
      mounted = false;
    };
  }, [router]);

  if (checking) {
    return <PayNovaLoader />;
  }

  return <>{children}</>;
}