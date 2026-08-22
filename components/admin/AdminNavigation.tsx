"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { clearAuthSession, getStoredUser } from "@/lib/auth";

type IconName =
  | "dashboard"
  | "users"
  | "wallet"
  | "deposit"
  | "withdrawal"
  | "investment"
  | "tasks"
  | "settings"
  | "logout"
  | "menu"
  | "close"
  | "chevron";

type NavigationItem = {
  label: string;
  href: string;
  icon: IconName;
};

const navigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "dashboard",
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: "users",
  },
  {
    label: "Wallets",
    href: "/admin/wallets",
    icon: "wallet",
  },
  {
    label: "Deposits",
    href: "/admin/deposits",
    icon: "deposit",
  },
  {
    label: "Withdrawals",
    href: "/admin/withdrawals",
    icon: "withdrawal",
  },
  {
    label: "Investments",
    href: "/admin/investments",
    icon: "investment",
  },
  {
    label: "Tasks",
    href: "/admin/tasks",
    icon: "tasks",
  },
];

const settingsItem: NavigationItem = {
  label: "Settings",
  href: "/admin/settings",
  icon: "settings",
};

function AppIcon({
  name,
  size = 18,
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );

    case "users":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );

    case "wallet":
      return (
        <svg {...common}>
          <path d="M5 7.5A2.5 2.5 0 0 1 7.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7.5A2.5 2.5 0 0 1 5 16.5v-9Z" />
          <path d="M5 9h14" />
          <path d="M16 14h5" />
          <circle
            cx="16"
            cy="14"
            r="0.8"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );

    case "deposit":
      return (
        <svg {...common}>
          <path d="M12 19V5" />
          <path d="m6 11 6-6 6 6" />
          <path d="M5 19h14" />
        </svg>
      );

    case "withdrawal":
      return (
        <svg {...common}>
          <path d="M12 5v14" />
          <path d="m18 13-6 6-6-6" />
          <path d="M5 5h14" />
        </svg>
      );

    case "investment":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7 15 4-4 3 2 5-6" />
          <path d="M15 7h4v4" />
        </svg>
      );

    case "tasks":
      return (
        <svg {...common}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6" />
          <path d="M9 12h6" />
          <path d="m9 16 1.5 1.5L14 14" />
        </svg>
      );

    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 1.7-.06-.06A1.7 1.7 0 0 0 16.16 18a1.7 1.7 0 0 0-1.16 1.61V19.7h-2.4v-.09A1.7 1.7 0 0 0 11.44 18a1.7 1.7 0 0 0-1.88.34l-.06.06-1.7-1.7.06-.06A1.7 1.7 0 0 0 8.2 15a1.7 1.7 0 0 0-1.61-1.16H6.5v-2.4h.09A1.7 1.7 0 0 0 8.2 10a1.7 1.7 0 0 0-.34-1.88L7.8 8.06l1.7-1.7.06.06A1.7 1.7 0 0 0 10.56 6a1.7 1.7 0 0 0 1.16-1.61V4.3h2.4v.09A1.7 1.7 0 0 0 15.84 6a1.7 1.7 0 0 0 1.88-.34l.06-.06 1.7 1.7-.06.06A1.7 1.7 0 0 0 19.8 10a1.7 1.7 0 0 0 1.61 1.16h.09v2.4h-.09A1.7 1.7 0 0 0 19.4 15Z" />
        </svg>
      );

    case "logout":
      return (
        <svg {...common}>
          <path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
          <path d="m14 8 4 4-4 4" />
          <path d="M18 12H9" />
        </svg>
      );

    case "menu":
      return (
        <svg {...common}>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
      );

    case "close":
      return (
        <svg {...common}>
          <path d="m6 6 12 12" />
          <path d="m18 6-12 12" />
        </svg>
      );

    case "chevron":
      return (
        <svg {...common}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      );

    default:
      return null;
  }
}

function PayNovaMark() {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-gradient-to-br from-[#635BFF] to-[#4F46E5] shadow-lg shadow-[#635BFF]/20">
      <div
        className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-white/15 blur-md"
        aria-hidden="true"
      />

      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="relative"
      >
        <path
          d="M7 5.5h7.5A4.5 4.5 0 0 1 19 10v4a4.5 4.5 0 0 1-4.5 4.5H7V5.5Z"
          stroke="white"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        <path
          d="M7 9.5h7"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        <path
          d="M7 13.5h4"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function NavigationLink({
  item,
  active,
  onClick,
}: {
  item: NavigationItem;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`group relative flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-[13px] font-bold transition-all duration-200 ${
        active
          ? "bg-[#635BFF]/10 text-[#635BFF]"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"
      }`}
    >
      {active && (
        <span className="absolute left-0 h-6 w-1 rounded-r-full bg-[#635BFF]" />
      )}

      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] transition ${
          active
            ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
            : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
        }`}
      >
        <AppIcon name={item.icon} size={17} />
      </span>

      <span className="truncate">{item.label}</span>

      {active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#635BFF]" />
      )}
    </Link>
  );
}

function AdminIdentity({
  firstName,
  lastName,
  role,
}: {
  firstName: string;
  lastName: string;
  role: string;
}) {
  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 text-xs font-black text-white">
        {initials || "A"}
      </div>

      <div className="min-w-0">
        <p className="truncate text-xs font-black text-slate-900">
          {firstName} {lastName}
        </p>

        <p className="mt-0.5 truncate text-[9px] font-black uppercase tracking-[0.12em] text-[#635BFF]">
          {role}
        </p>
      </div>
    </div>
  );
}

export default function AdminNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = getStoredUser();

  const firstName = user?.first_name || "Admin";
  const lastName = user?.last_name || "";
  const role = user?.role || "ADMIN";

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleLogout() {
    clearAuthSession();

    setMobileOpen(false);
    setProfileOpen(false);

    router.replace("/login");
  }

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen && !profileOpen) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen, profileOpen]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      {/* =====================================================
          DESKTOP SIDEBAR
      ====================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-slate-200/80 bg-white lg:flex lg:flex-col">
        {/* BRAND */}

        <div className="flex h-[76px] shrink-0 items-center border-b border-slate-100 px-5">
          <Link
            href="/admin"
            className="flex items-center gap-3"
            aria-label="PayNova admin dashboard"
          >
            <PayNovaMark />

            <div className="min-w-0">
              <p className="text-[19px] font-black tracking-[-0.045em] text-slate-950">
                PayNova
              </p>

              <p className="mt-0.5 text-[9px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                Admin console
              </p>
            </div>
          </Link>
        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Admin navigation"
          className="flex-1 overflow-y-auto px-4 py-6"
        >
          <p className="mb-3 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
            Management
          </p>

          <div className="space-y-1">
            {navigation.map((item) => (
              <NavigationLink
                key={item.href}
                item={item}
                active={isActive(item.href)}
              />
            ))}
          </div>

          <div className="my-6 border-t border-slate-100" />

          <p className="mb-3 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
            System
          </p>

          <NavigationLink
            item={settingsItem}
            active={isActive(settingsItem.href)}
          />

          {/* ADMIN WORKSPACE */}

          <div className="relative mt-7 overflow-hidden rounded-[20px] bg-slate-950 p-4 text-white">
            <div
              className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#635BFF]/25 blur-2xl"
              aria-hidden="true"
            />

            <div className="relative">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BFF]/15 text-[#A5A0FF]">
                <span className="text-xs font-black">✦</span>
              </div>

              <p className="mt-4 text-sm font-black">
                Admin workspace
              </p>

              <p className="mt-1 text-[10px] font-medium leading-5 text-white/45">
                Manage users, wallets, deposits, withdrawals,
                investments and tasks from one place.
              </p>
            </div>
          </div>
        </nav>

        {/* ADMIN PROFILE */}

        <div className="border-t border-slate-100 p-4">
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="flex w-full items-center gap-3 rounded-[16px] bg-slate-50 p-3 text-left transition hover:bg-slate-100"
            >
              <AdminIdentity
                firstName={firstName}
                lastName={lastName}
                role={role}
              />

              <span
                className={`ml-auto shrink-0 text-slate-400 transition-transform duration-200 ${
                  profileOpen ? "rotate-90" : ""
                }`}
              >
                <AppIcon name="chevron" size={15} />
              </span>
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="absolute bottom-[calc(100%+10px)] left-0 right-0 overflow-hidden rounded-[18px] border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-950/10"
              >
                <Link
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <AppIcon name="settings" size={15} />
                  </span>

                  Account settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-bold text-red-600 transition hover:bg-red-50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50">
                    <AppIcon name="logout" size={15} />
                  </span>

                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* =====================================================
          MOBILE HEADER
      ====================================================== */}

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl lg:hidden">
        <div className="flex h-[68px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/admin"
            className="flex items-center gap-2.5"
            aria-label="PayNova admin dashboard"
          >
            <PayNovaMark />

            <div>
              <p className="text-[18px] font-black tracking-[-0.045em] text-slate-950">
                PayNova
              </p>

              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                Admin console
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
              mobileOpen
                ? "bg-slate-950 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
            aria-label={
              mobileOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileOpen}
          >
            <AppIcon
              name={mobileOpen ? "close" : "menu"}
              size={20}
            />
          </button>
        </div>
      </header>

      {/* =====================================================
          MOBILE BACKDROP
      ====================================================== */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* =====================================================
          MOBILE DRAWER
      ====================================================== */}

      <aside
        aria-label="Mobile admin navigation"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 right-0 z-[60] flex w-[min(88vw,370px)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          mobileOpen
            ? "translate-x-0"
            : "translate-x-full"
        }`}
      >
        {/* DRAWER HEADER */}

        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3"
          >
            <PayNovaMark />

            <div>
              <p className="text-[17px] font-black tracking-[-0.04em] text-slate-950">
                PayNova
              </p>

              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                Admin console
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
            aria-label="Close navigation"
          >
            <AppIcon name="close" size={18} />
          </button>
        </div>

        {/* MOBILE ADMIN PROFILE */}

        <div className="border-b border-slate-100 p-5">
          <div className="rounded-[18px] bg-slate-50 p-3.5">
            <AdminIdentity
              firstName={firstName}
              lastName={lastName}
              role={role}
            />
          </div>
        </div>

        {/* MOBILE NAVIGATION */}

        <nav
          aria-label="Mobile admin navigation"
          className="flex-1 overflow-y-auto px-4 py-5"
        >
          <p className="mb-3 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
            Management
          </p>

          <div className="space-y-1">
            {navigation.map((item) => (
              <NavigationLink
                key={item.href}
                item={item}
                active={isActive(item.href)}
                onClick={() => setMobileOpen(false)}
              />
            ))}
          </div>

          <div className="my-5 border-t border-slate-100" />

          <p className="mb-3 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
            System
          </p>

          <NavigationLink
            item={settingsItem}
            active={isActive(settingsItem.href)}
            onClick={() => setMobileOpen(false)}
          />

          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-[13px] font-bold text-red-600 transition hover:bg-red-50"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-red-50">
              <AppIcon name="logout" size={17} />
            </span>

            Log out
          </button>
        </nav>

        {/* DRAWER FOOTER */}

        <div className="border-t border-slate-100 p-4">
          <p className="text-center text-[9px] font-medium text-slate-400">
            PayNova administration
          </p>
        </div>
      </aside>

      {/* =====================================================
          DESKTOP CONTENT SPACER
      ====================================================== */}

      <div className="hidden w-[264px] shrink-0 lg:block" />
    </>
  );
}