"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
  title: string;
  description: string;
  footerText: string;
  footerLinkText: string;
  footerLinkHref: string;
}

export default function AuthShell({
  children,
  title,
  description,
  footerText,
  footerLinkText,
  footerLinkHref,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
        {/* =====================================================
            DESKTOP BRAND PANEL
        ===================================================== */}

        <section className="relative hidden min-h-screen overflow-hidden bg-slate-950 lg:flex">
          {/* Ambient background */}
          <div
            aria-hidden="true"
            className="absolute -left-40 top-10 h-[440px] w-[440px] rounded-full bg-green-500/10 blur-[120px]"
          />

          <div
            aria-hidden="true"
            className="absolute -right-32 bottom-0 h-[480px] w-[480px] rounded-full bg-emerald-400/10 blur-[130px]"
          />

          {/* Subtle grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)",
              backgroundSize: "52px 52px",
            }}
          />

          {/* Gradient wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-green-500/[0.06] via-transparent to-emerald-400/[0.05]"
          />

          <div className="relative z-10 flex min-h-screen w-full flex-col justify-between p-10 xl:p-14">
            {/* Brand */}
            <Link
              href="/"
              className="group flex w-fit items-center gap-3"
              aria-label="PayNova home"
            >
              <PayNovaMark />

              <div>
                <p className="text-xl font-black tracking-[-0.045em] text-white">
                  PayNova
                </p>

                <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-white/30">
                  Digital finance
                </p>
              </div>
            </Link>

            {/* Main message */}
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.045] px-4 py-2.5 text-[11px] font-bold text-white/55 backdrop-blur-xl">
                <span
                  className="h-2 w-2 rounded-full bg-green-400 shadow-[0_0_14px_rgba(74,222,128,0.85)]"
                  aria-hidden="true"
                />

                Your money. Your tasks. Your future.
              </div>

              <h1 className="max-w-3xl text-5xl font-black leading-[0.96] tracking-[-0.065em] text-white xl:text-[68px]">
                Everything you need to move your money{" "}
                <span className="bg-gradient-to-r from-green-300 via-emerald-300 to-green-400 bg-clip-text text-transparent">
                  forward.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-sm font-medium leading-7 text-white/40 xl:text-base">
                Manage your wallet, discover earning opportunities, track your
                activity, and explore investments from one connected PayNova
                account.
              </p>

              {/* Feature cards */}
              <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
                <BrandFeature
                  title="Wallet"
                  description="Manage your funds"
                  icon="₦"
                />

                <BrandFeature
                  title="Tasks"
                  description="Earn from opportunities"
                  icon="✦"
                />

                <BrandFeature
                  title="Invest"
                  description="Track your growth"
                  icon="↗"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-6 text-[10px] font-medium text-white/20">
              <span>© {new Date().getFullYear()} PayNova</span>

              <span>Secure digital finance</span>
            </div>
          </div>
        </section>

        {/* =====================================================
            AUTH AREA
        ===================================================== */}

        <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div className="auth-enter w-full max-w-[440px]">
            {/* Mobile brand */}
            <Link
              href="/"
              className="mb-8 flex w-fit items-center gap-3 lg:hidden"
              aria-label="PayNova home"
            >
              <PayNovaMark />

              <div>
                <p className="text-xl font-black tracking-[-0.045em] text-slate-950">
                  PayNova
                </p>

                <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Digital finance
                </p>
              </div>
            </Link>

            {/* Auth card */}
            <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.07)]">
              <div className="p-6 sm:p-9">
                {/* Header */}
                <div>
                  <div className="inline-flex items-center rounded-full bg-green-50 px-3 py-1.5">
                    <span className="text-[9px] font-black uppercase tracking-[0.18em] text-green-700">
                      PayNova account
                    </span>
                  </div>

                  <h2 className="mt-4 text-[30px] font-black leading-tight tracking-[-0.055em] text-slate-950 sm:text-[36px]">
                    {title}
                  </h2>

                  <p className="mt-3 text-sm font-medium leading-6 text-slate-500">
                    {description}
                  </p>
                </div>

                {/* Form */}
                <div className="mt-7">{children}</div>

                {/* Footer navigation */}
                <div className="mt-7 border-t border-slate-100 pt-6 text-center text-xs font-medium text-slate-400">
                  {footerText}{" "}
                  <Link
                    href={footerLinkHref}
                    className="font-black text-green-600 transition hover:text-green-700"
                  >
                    {footerLinkText}
                  </Link>
                </div>
              </div>
            </div>

            {/* Legal */}
            <p className="mt-5 px-4 text-center text-[10px] font-medium leading-5 text-slate-400">
              By continuing, you agree to PayNova&apos;s terms and privacy
              policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

/* ============================================================
   PAYNOVA MARK
   ============================================================ */

function PayNovaMark() {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-green-500 to-green-700 shadow-lg shadow-green-600/20 transition duration-300 group-hover:scale-105">
      <div
        className="absolute h-5 w-5 rounded-md border-[2.5px] border-white"
        aria-hidden="true"
      />

      <div
        className="absolute h-[2.5px] w-3.5 rounded-full bg-white"
        aria-hidden="true"
      />
    </div>
  );
}

/* ============================================================
   BRAND FEATURE
   ============================================================ */

function BrandFeature({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="group rounded-[18px] border border-white/[0.08] bg-white/[0.04] p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/[0.14] hover:bg-white/[0.07]">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-sm font-black text-white transition group-hover:bg-green-500/15 group-hover:text-green-300">
        {icon}
      </div>

      <p className="mt-3 text-xs font-black text-white">
        {title}
      </p>

      <p className="mt-1 text-[10px] font-medium leading-4 text-white/30">
        {description}
      </p>
    </div>
  );
}