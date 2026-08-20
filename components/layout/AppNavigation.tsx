"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  getUnreadNotificationCount,
} from "@/lib/api";

import {
  getStoredUser,
  clearAuthSession,
} from "@/lib/auth";

const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "⌂",
  },
  {
    label: "Wallet",
    href: "/wallet",
    icon: "◈",
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: "↔",
  },
  {
    label: "Deposits",
    href: "/deposits",
    icon: "+",
  },
  {
    label: "Withdraw",
    href: "/withdrawals",
    icon: "↗",
  },
  {
    label: "Investments",
    href: "/investments",
    icon: "◒",
  },
  {
    label: "Task Wallet",
    href: "/tasks",
    icon: "✓",
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: "♢",
  },
];

export default function AppNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const user = getStoredUser();

  const firstName = user?.first_name || "User";
  const lastName = user?.last_name || "";

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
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

  useEffect(() => {
    let mounted = true;

    async function loadUnreadCount() {
      try {
        const count = await getUnreadNotificationCount();

        if (mounted) {
          setUnreadCount(count);
        }
      } catch {
        if (mounted) {
          setUnreadCount(0);
        }
      }
    }

    loadUnreadCount();

    const interval = window.setInterval(
      loadUnreadCount,
      30000,
    );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [pathname]);

  return (
    <>
      {/* =====================================================
          DESKTOP SIDEBAR
      ====================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] border-r border-gray-200 bg-white lg:flex lg:flex-col">
        {/* BRAND */}

        <div className="flex h-20 items-center px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white shadow-lg shadow-[#635BFF]/20">
              P
            </div>

            <span className="text-xl font-black tracking-[-0.05em] text-[#080b16]">
              PayNova
            </span>
          </Link>
        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Main menu
          </p>

          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition-all duration-200 ${
                  active
                    ? "bg-[#635BFF]/10 text-[#635BFF]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black transition ${
                    active
                      ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
                      : "bg-gray-100 text-gray-400 group-hover:bg-gray-200 group-hover:text-gray-600"
                  }`}
                >
                  {item.icon}
                </span>

                <span className="flex-1">
                  {item.label}
                </span>

                {item.href === "/notifications" &&
                  unreadCount > 0 && (
                    <span className="flex min-w-[22px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                      {unreadCount > 99
                        ? "99+"
                        : unreadCount}
                    </span>
                  )}
              </Link>
            );
          })}

          <div className="my-5 border-t border-gray-100" />

          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Account
          </p>

          <Link
            href="/profile"
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
              isActive("/profile")
                ? "bg-[#635BFF]/10 text-[#635BFF]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-sm">
              ◉
            </span>

            Profile
          </Link>

          <Link
            href="/settings"
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
              isActive("/settings")
                ? "bg-[#635BFF]/10 text-[#635BFF]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-sm">
              ⚙
            </span>

            Settings
          </Link>
        </nav>

        {/* USER CARD */}

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
              {firstName.charAt(0).toUpperCase()}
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
              className="text-gray-400 transition hover:text-red-500"
              title="Log out"
              aria-label="Log out"
            >
              ↪
            </button>
          </div>
        </div>
      </aside>

      {/* =====================================================
          MOBILE / TABLET HEADER
      ====================================================== */}

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex h-[68px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#817aff] to-[#635BFF] text-sm font-black text-white shadow-md">
              P
            </div>

            <span className="text-lg font-black tracking-[-0.04em]">
              PayNova
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/* NOTIFICATIONS */}

            <Link
              href="/notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100"
              aria-label="Notifications"
            >
              ♢

              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[8px] font-black text-white">
                  {unreadCount > 9
                    ? "9+"
                    : unreadCount}
                </span>
              )}
            </Link>

            {/* MENU */}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-950 text-white"
              aria-label="Open navigation"
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================
          MOBILE DRAWER BACKDROP
      ====================================================== */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-gray-950/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* =====================================================
          MOBILE DRAWER
      ====================================================== */}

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

            <span className="font-black">
              PayNova
            </span>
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

        {/* USER */}

        <div className="border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-black">
                {firstName} {lastName}
              </p>

              <p className="truncate text-xs text-gray-400">
                {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* MOBILE NAV */}

        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Navigation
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

                  <span className="flex-1">
                    {item.label}
                  </span>

                  {item.href === "/notifications" &&
                    unreadCount > 0 && (
                      <span className="flex min-w-[22px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                        {unreadCount > 99
                          ? "99+"
                          : unreadCount}
                      </span>
                    )}
                </button>
              );
            })}
          </div>

          <div className="my-5 border-t border-gray-100" />

          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
            Account
          </p>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${
                isActive("/profile")
                  ? "bg-[#635BFF]/10 text-[#635BFF]"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                ◉
              </span>

              Profile
            </button>

            <button
              type="button"
              onClick={() => navigate("/settings")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${
                isActive("/settings")
                  ? "bg-[#635BFF]/10 text-[#635BFF]"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                ⚙
              </span>

              Settings
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-red-500 transition hover:bg-red-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
                ↪
              </span>

              Log out
            </button>
          </div>
        </nav>
      </aside>

      {/* DESKTOP CONTENT SPACER */}

      <div className="hidden lg:block lg:w-[250px]" />
    </>
  );
}