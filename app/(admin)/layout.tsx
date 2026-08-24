import type { ReactNode } from "react";

import AdminGuard from "@/components/admin/AdminGuard";
import AdminNavigation from "@/components/admin/AdminNavigation";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AdminGuard>
      <div className="relative min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
        {/* ============================================================
            ADMIN AMBIENT BACKGROUND
        ============================================================ */}

        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          {/* Violet atmosphere */}
          <div className="absolute -left-[180px] -top-[140px] h-[520px] w-[520px] rounded-full bg-violet-600/[0.08] blur-[150px]" />

          {/* Blue atmosphere */}
          <div className="absolute right-[-180px] top-[20%] h-[460px] w-[460px] rounded-full bg-blue-500/[0.045] blur-[150px]" />

          {/* Emerald atmosphere */}
          <div className="absolute bottom-[-220px] left-[35%] h-[520px] w-[520px] rounded-full bg-emerald-500/[0.035] blur-[160px]" />

          {/* Subtle grid */}
          <div
            className="absolute inset-0 opacity-[0.022]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          {/* Soft top vignette */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/20 to-transparent" />
        </div>

        {/* ============================================================
            NAVIGATION
        ============================================================ */}

        <div className="relative z-40">
          <AdminNavigation />
        </div>

        {/* ============================================================
            MAIN ADMIN CONTENT
        ============================================================ */}

        <main
          className="
            relative
            z-10
            min-h-screen
            transition-[margin]
            duration-300
            ease-out
            lg:ml-[260px]
          "
        >
          <div
            className="
              mx-auto
              w-full
              max-w-[1600px]
              px-4
              pb-28
              pt-5

              sm:px-6
              sm:pb-24
              sm:pt-7

              lg:px-8
              lg:pb-14
              lg:pt-8

              xl:px-10
              2xl:px-12
            "
          >
            {children}
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}