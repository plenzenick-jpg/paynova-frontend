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
    <main className="min-h-screen bg-[#f6f7fb] text-[#080b16]">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        {/* =====================================================
            LEFT BRAND PANEL
        ===================================================== */}

        <section className="relative hidden min-h-screen overflow-hidden bg-[#080b16] lg:flex">
          {/* Ambient glow */}

          <div
            aria-hidden="true"
            className="
              absolute
              -left-32
              top-20
              h-96
              w-96
              rounded-full
              bg-[#635BFF]/20
              blur-[110px]
            "
          />

          <div
            aria-hidden="true"
            className="
              absolute
              -right-24
              bottom-10
              h-96
              w-96
              rounded-full
              bg-[#a855f7]/15
              blur-[110px]
            "
          />

          {/* Grid */}

          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.055]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.9) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />

          {/* Soft gradient overlay */}

          <div
            aria-hidden="true"
            className="
              absolute
              inset-0
              bg-gradient-to-br
              from-[#635BFF]/10
              via-transparent
              to-[#7c3aed]/10
            "
          />

          <div className="relative z-10 flex min-h-screen w-full flex-col justify-between p-10 xl:p-14">
            {/* =================================================
                LOGO
            ================================================= */}

            <Link
              href="/"
              className="group flex w-fit items-center gap-3"
              aria-label="PayNova home"
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-br
                  from-[#817aff]
                  to-[#635BFF]
                  text-sm
                  font-black
                  text-white
                  shadow-lg
                  shadow-[#635BFF]/30
                  transition
                  duration-300
                  group-hover:scale-105
                "
              >
                P
              </div>

              <span className="text-xl font-black tracking-[-0.04em] text-white">
                PayNova
              </span>
            </Link>

            {/* =================================================
                BRAND CONTENT
            ================================================= */}

            <div className="max-w-2xl">
              {/* Badge */}

              <div
                className="
                  mb-7
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/10
                  bg-white/[0.055]
                  px-4
                  py-2
                  text-xs
                  font-semibold
                  text-white/60
                  backdrop-blur-xl
                "
              >
                <span
                  className="
                    h-2
                    w-2
                    rounded-full
                    bg-[#8b83ff]
                    shadow-[0_0_14px_rgba(139,131,255,.9)]
                  "
                />

                Your money. Your tasks. Your future.
              </div>

              {/* Heading */}

              <h1
                className="
                  max-w-3xl
                  text-5xl
                  font-black
                  leading-[0.96]
                  tracking-[-0.065em]
                  text-white
                  xl:text-7xl
                "
              >
                Everything you need to move your money{" "}
                <span
                  className="
                    bg-gradient-to-r
                    from-[#9d98ff]
                    via-[#b8a8ff]
                    to-[#c084fc]
                    bg-clip-text
                    text-transparent
                  "
                >
                  forward.
                </span>
              </h1>

              {/* Description */}

              <p
                className="
                  mt-7
                  max-w-xl
                  text-base
                  leading-7
                  text-white/45
                  xl:text-lg
                "
              >
                Manage your wallet, discover earning
                opportunities, track your activity and explore
                investments from one connected PayNova account.
              </p>

              {/* =================================================
                  MINI FEATURE CARDS
              ================================================= */}

              <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
                <BrandFeature
                  title="Wallet"
                  description="One place for your funds"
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

            {/* =================================================
                FOOTER
            ================================================= */}

            <div className="flex items-center justify-between gap-6 text-xs text-white/25">
              <span>
                © {new Date().getFullYear()} PayNova
              </span>

              <span>
                Secure financial platform
              </span>
            </div>
          </div>
        </section>

        {/* =====================================================
            RIGHT AUTH AREA
        ===================================================== */}

        <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div
            className="
              w-full
              max-w-[440px]
              animate-[authEnter_.45s_ease-out]
            "
          >
            {/* =================================================
                MOBILE LOGO
            ================================================= */}

            <Link
              href="/"
              className="mb-8 flex w-fit items-center gap-3 lg:hidden"
              aria-label="PayNova home"
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-br
                  from-[#817aff]
                  to-[#635BFF]
                  text-sm
                  font-black
                  text-white
                  shadow-lg
                  shadow-[#635BFF]/20
                "
              >
                P
              </div>

              <span className="text-xl font-black tracking-[-0.04em] text-[#080b16]">
                PayNova
              </span>
            </Link>

            {/* =================================================
                AUTH CARD
            ================================================= */}

            <div
              className="
                rounded-[28px]
                border
                border-gray-200/80
                bg-white
                p-6
                shadow-[0_25px_80px_rgba(16,24,40,0.08)]
                sm:p-9
              "
            >
              {/* Header */}

              <div>
                <p
                  className="
                    text-[10px]
                    font-black
                    uppercase
                    tracking-[0.2em]
                    text-[#635BFF]
                  "
                >
                  PayNova account
                </p>

                <h2
                  className="
                    mt-3
                    text-3xl
                    font-black
                    tracking-[-0.055em]
                    text-[#080b16]
                    sm:text-4xl
                  "
                >
                  {title}
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {description}
                </p>
              </div>

              {/* Form */}

              <div className="mt-7">
                {children}
              </div>

              {/* Footer navigation */}

              <div className="mt-7 text-center text-xs text-gray-400">
                {footerText}{" "}
                <Link
                  href={footerLinkHref}
                  className="
                    font-bold
                    text-[#635BFF]
                    transition
                    hover:text-[#5147e8]
                  "
                >
                  {footerLinkText}
                </Link>
              </div>
            </div>

            {/* Legal note */}

            <p className="mt-5 text-center text-[10px] leading-5 text-gray-400">
              By continuing, you agree to PayNova&apos;s terms
              and privacy policy.
            </p>
          </div>
        </section>
      </div>

      {/* =======================================================
          AUTH ANIMATION
      ======================================================= */}

      <style jsx global>{`
        @keyframes authEnter {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </main>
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
    <div
      className="
        group
        rounded-2xl
        border
        border-white/10
        bg-white/[0.045]
        p-4
        backdrop-blur-xl
        transition
        duration-300
        hover:-translate-y-1
        hover:border-white/15
        hover:bg-white/[0.07]
      "
    >
      <div
        className="
          flex
          h-8
          w-8
          items-center
          justify-center
          rounded-lg
          bg-white/[0.08]
          text-sm
          font-black
          text-white
          transition
          group-hover:bg-[#635BFF]/20
        "
      >
        {icon}
      </div>

      <p className="mt-3 text-sm font-black text-white">
        {title}
      </p>

      <p className="mt-1 text-[10px] leading-4 text-white/30">
        {description}
      </p>
    </div>
  );
}