"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import {
  clearAuthSession,
  getStoredUser,
} from "@/lib/auth";

const navigationItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "⌂",
  },
  {
    label: "Wallet",
    href: "/wallet",
    icon: "₦",
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: "↕",
  },
  {
    label: "Task Wallet",
    href: "/tasks",
    icon: "✓",
  },
  {
    label: "Investments",
    href: "/investments",
    icon: "↗",
  },
];

export default function AppNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = getStoredUser();

  const firstName = user?.first_name || "User";
  const lastName = user?.last_name || "";

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`
      .toUpperCase();

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname.startsWith(href);
  }

  function handleLogout() {
    clearAuthSession();
    router.replace("/login");
  }

  return (
    <>
      {/* ===================================================== */}
      {/* DESKTOP SIDEBAR */}
      {/* ===================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-gray-200 bg-white lg:flex lg:flex-col">
        {/* BRAND */}

        <div className="flex h-20 items-center border-b border-gray-100 px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white shadow-lg shadow-[#635BFF]/20">
              P
            </div>

            <span className="text-xl font-black tracking-[-0.045em] text-gray-950">
              PayNova
            </span>
          </Link>
        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Workspace
          </p>

          {navigationItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition-all duration-200 ${
                  active
                    ? "bg-[#635BFF]/10 text-[#635BFF]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black transition ${
                    active
                      ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
                      : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                  }`}
                >
                  {item.icon}
                </span>

                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="my-6 border-t border-gray-100" />

          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Account
          </p>

          <Link
            href="/withdrawals"
            className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
              isActive("/withdrawals")
                ? "bg-[#635BFF]/10 text-[#635BFF]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-sm font-black">
              ↓
            </span>

            Withdrawals
          </Link>

          <Link
            href="/deposit"
            className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
              isActive("/deposit")
                ? "bg-[#635BFF]/10 text-[#635BFF]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-sm font-black">
              +
            </span>

            Deposit
          </Link>

          <Link
            href="/settings"
            className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
              isActive("/settings")
                ? "bg-[#635BFF]/10 text-[#635BFF]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-sm font-black">
              ⚙
            </span>

            Settings
          </Link>
        </nav>

        {/* USER AREA */}

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black text-gray-900">
                {firstName} {lastName}
              </p>

              <p className="truncate text-[11px] text-gray-400">
                {user?.email || "PayNova account"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-500"
            >
              ↪
            </button>
          </div>
        </div>
      </aside>

      {/* ===================================================== */}
      {/* MOBILE TOP BAR */}
      {/* ===================================================== */}

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white">
              P
            </div>

            <span className="text-lg font-black tracking-[-0.04em] text-gray-950">
              PayNova
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100"
            >
              ♢
            </Link>

            <button
              type="button"
              onClick={() =>
                setMobileOpen(!mobileOpen)
              }
              aria-label="Open navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-lg font-black text-gray-700"
            >
              {mobileOpen ? "×" : "☰"}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}

        {mobileOpen && (
          <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-xl">
            <nav className="space-y-1">
              {navigationItems.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() =>
                      setMobileOpen(false)
                    }
                    className={`flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-bold ${
                      active
                        ? "bg-[#635BFF]/10 text-[#635BFF]"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 font-black">
                      {item.icon}
                    </span>

                    {item.label}
                  </Link>
                );
              })}

              <div className="my-2 border-t border-gray-100" />

              <Link
                href="/settings"
                onClick={() =>
                  setMobileOpen(false)
                }
                className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                  ⚙
                </span>

                Settings
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-sm font-bold text-red-500 hover:bg-red-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
                  ↪
                </span>

                Log out
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* ===================================================== */}
      {/* MOBILE BOTTOM NAVIGATION */}
      {/* ===================================================== */}

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {navigationItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-bold transition ${
                  active
                    ? "text-[#635BFF]"
                    : "text-gray-400"
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm font-black ${
                    active
                      ? "bg-[#635BFF]/10"
                      : ""
                  }`}
                >
                  {item.icon}
                </span>

                {item.label === "Task Wallet"
                  ? "Tasks"
                  : item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}