"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { clearAuthSession, getStoredUser } from "@/lib/auth";

const navigation = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "⌂",
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: "◉",
  },
  {
    label: "Wallets",
    href: "/admin/wallets",
    icon: "◈",
  },
  {
    label: "Deposits",
    href: "/admin/deposits",
    icon: "↓",
  },
  {
    label: "Withdrawals",
    href: "/admin/withdrawals",
    icon: "↑",
  },
  {
    label: "Investments",
    href: "/admin/investments",
    icon: "◒",
  },
  {
    label: "Tasks",
    href: "/admin/tasks",
    icon: "✓",
  },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);

  const user = getStoredUser();

  const firstName = user?.first_name || "Admin";
  const lastName = user?.last_name || "";

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  function navigate(href: string) {
    setMobileOpen(false);
    router.push(href);
  }

  function handleLogout() {
    clearAuthSession();
    setMobileOpen(false);
    router.replace("/login");
  }

  return (
    <>
      {/* ================================================== */}
      {/* DESKTOP SIDEBAR */}
      {/* ================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-gray-200 bg-white lg:flex lg:flex-col">
        {/* BRAND */}

        <div className="flex h-20 items-center px-6">
          <Link
            href="/admin"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white shadow-lg shadow-[#635BFF]/20">
              P
            </div>

            <div>
              <p className="text-xl font-black tracking-[-0.05em] text-[#080b16]">
                PayNova
              </p>

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                Admin Panel
              </p>
            </div>
          </Link>
        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Management
          </p>

          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition-all duration-200 ${
                  active
                    ? "bg-[#635BFF]/10 text-[#635BFF]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black transition ${
                    active
                      ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
                      : "bg-gray-100 text-gray-400 group-hover:bg-gray-200 group-hover:text-gray-600"
                  }`}
                >
                  {item.icon}
                </span>

                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="my-5 border-t border-gray-100" />

          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            System
          </p>

          <Link
            href="/settings"
            className="group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-sm transition group-hover:bg-gray-200">
              ⚙
            </span>

            Settings
          </Link>
        </nav>

        {/* ADMIN PROFILE */}

        <div className="border-t border-gray-100 p-4">
          <div className="rounded-2xl bg-gray-50 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
                {firstName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black text-gray-900">
                  {firstName} {lastName}
                </p>

                <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#635BFF]">
                  {user?.role || "ADMIN"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center rounded-xl bg-white px-3 py-2 text-xs font-bold text-gray-500 transition hover:bg-red-50 hover:text-red-500"
            >
              ↪
              <span className="ml-2">
                Log out
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* ================================================== */}
      {/* MOBILE HEADER */}
      {/* ================================================== */}

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex h-[68px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/admin"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white shadow-md">
              P
            </div>

            <div>
              <p className="text-lg font-black tracking-[-0.04em]">
                PayNova
              </p>

              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                Admin
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-950 text-lg text-white"
            aria-label="Open admin navigation"
          >
            ☰
          </button>
        </div>
      </header>

      {/* ================================================== */}
      {/* MOBILE BACKDROP */}
      {/* ================================================== */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-gray-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* ================================================== */}
      {/* MOBILE DRAWER */}
      {/* ================================================== */}

      <aside
        className={`fixed inset-y-0 right-0 z-[60] flex w-[min(88vw,360px)] flex-col bg-white shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileOpen
            ? "translate-x-0"
            : "translate-x-full"
        }`}
      >
        {/* DRAWER HEADER */}

        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BFF] text-sm font-black text-white">
              P
            </div>

            <div>
              <p className="font-black">
                PayNova
              </p>

              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                Admin Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500"
            aria-label="Close navigation"
          >
            ×
          </button>
        </div>

        {/* ADMIN PROFILE */}

        <div className="border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-black">
                {firstName} {lastName}
              </p>

              <p className="truncate text-[10px] font-black uppercase tracking-wider text-[#635BFF]">
                {user?.role || "ADMIN"}
              </p>
            </div>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}

        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Management
          </p>

          <div className="space-y-1">
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${
                    active
                      ? "bg-[#635BFF]/10 text-[#635BFF]"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      active
                        ? "bg-[#635BFF] text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {item.icon}
                  </span>

                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="my-5 border-t border-gray-100" />

          <button
            type="button"
            onClick={() => navigate("/settings")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
              ⚙
            </span>

            Settings
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-red-500 transition hover:bg-red-50"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
              ↪
            </span>

            Log out
          </button>
        </nav>
      </aside>

      {/* ================================================== */}
      {/* DESKTOP CONTENT SPACER */}
      {/* ================================================== */}

      <div className="hidden lg:block lg:w-[260px]" />
    </>
  );
}