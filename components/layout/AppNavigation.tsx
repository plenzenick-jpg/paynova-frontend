"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { clearAuthSession, getStoredUser } from "@/lib/auth";

type IconName =
  | "dashboard"
  | "wallet"
  | "transactions"
  | "tasks"
  | "investments"
  | "withdraw"
  | "deposit"
  | "settings"
  | "notifications"
  | "support"
  | "referrals"
  | "menu"
  | "close"
  | "logout"
  | "chevron";

type NavigationItem = {
  label: string;
  shortLabel?: string;
  href: string;
  icon: IconName;
};

const primaryNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
  },
  {
    label: "Wallet",
    href: "/wallet",
    icon: "wallet",
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: "transactions",
  },
  {
    label: "Task Wallet",
    shortLabel: "Tasks",
    href: "/tasks",
    icon: "tasks",
  },
  {
    label: "Investments",
    href: "/investments",
    icon: "investments",
  },
];

const accountNavigation: NavigationItem[] = [
  {
    label: "Deposit",
    href: "/deposit",
    icon: "deposit",
  },
  {
    label: "Withdrawals",
    href: "/withdrawal",
    icon: "withdraw",
  },
  {
    label: "Referrals",
    href: "/referrals",
    icon: "referrals",
  },
  {
    label: "Support",
    href: "/support",
    icon: "support",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "settings",
  },
];

function AppIcon({
  name,
  size = 20,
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

    case "wallet":
      return (
        <svg {...common}>
          <path d="M5 7a3 3 0 0 1 3-3h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a3 3 0 0 1-3-3V7Z" />
          <path d="M5 8h15" />
          <path d="M16 13h5" />
          <circle
            cx="16"
            cy="13"
            r="0.8"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );

    case "transactions":
      return (
        <svg {...common}>
          <path d="M6 7h12" />
          <path d="m15 4 3 3-3 3" />
          <path d="M18 17H6" />
          <path d="m9 14-3 3 3 3" />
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

    case "investments":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7 15 4-4 3 2 5-6" />
          <path d="M15 7h4v4" />
        </svg>
      );

    case "withdraw":
      return (
        <svg {...common}>
          <path d="M12 4v12" />
          <path d="m7 11 5 5 5-5" />
          <path d="M5 20h14" />
        </svg>
      );

    case "deposit":
      return (
        <svg {...common}>
          <path d="M12 20V8" />
          <path d="m7 13 5-5 5 5" />
          <path d="M5 4h14" />
        </svg>
      );

    case "settings":
      return (
        <svg {...common}>
          <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
          <path d="M19.4 15a1.9 1.9 0 0 0 .04 2.05l.05.06a2 2 0 1 1-2.83 2.83l-.06-.05a1.9 1.9 0 0 0-2.05-.04 1.9 1.9 0 0 0-1.05 1.72V21.7a2 2 0 1 1-4 0v-.09a1.9 1.9 0 0 0-1.05-1.72 1.9 1.9 0 0 0-2.05.04l-.06.05a2 2 0 1 1-2.83-2.83l.05-.06A1.9 1.9 0 0 0 3.6 15a1.9 1.9 0 0 0-1.72-1.05H1.8a2 2 0 1 1 0-4h.09A1.9 1.9 0 0 0 3.6 8.9a1.9 1.9 0 0 0-.04-2.05l-.05-.06a2 2 0 1 1 2.83-2.83l.06.05a1.9 1.9 0 0 0 2.05.04A1.9 1.9 0 0 0 9.5 2.33V2.3a2 2 0 1 1 4 0v.09a1.9 1.9 0 0 0 1.05 1.72 1.9 1.9 0 0 0 2.05-.04l.06-.05a2 2 0 1 1 2.83 2.83l-.05.06A1.9 1.9 0 0 0 19.4 9c.14.64.68 1.1 1.34 1.1h.09a2 2 0 1 1 0 4h-.09c-.66 0-1.2.46-1.34 1.1Z" />
        </svg>
      );

    case "notifications":
      return (
        <svg {...common}>
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
      );

    case "support":
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H12l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-8Z" />
          <path d="M8 8h8" />
          <path d="M8 11.5h5" />
        </svg>
      );

    case "referrals":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M16 14.5a4.5 4.5 0 0 1 4.5 4.5" />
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

    case "logout":
      return (
        <svg {...common}>
          <path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
          <path d="m14 8 4 4-4 4" />
          <path d="M18 12H9" />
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
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-green-400 via-green-500 to-green-700 shadow-lg shadow-green-600/20">
      <div className="absolute h-[21px] w-[21px] rounded-[7px] border-[2.5px] border-white" />
      <div className="absolute h-[2.5px] w-3.5 rounded-full bg-white" />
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
          ? "bg-green-50 text-green-700"
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"
      }`}
    >
      {active && (
        <span className="absolute left-0 h-6 w-1 rounded-r-full bg-green-600" />
      )}

      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] transition ${
          active
            ? "bg-green-600 text-white shadow-md shadow-green-600/20"
            : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
        }`}
      >
        <AppIcon name={item.icon} size={17} />
      </span>

      <span className="min-w-0 flex-1 truncate">{item.label}</span>

      {active && (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-600" />
      )}
    </Link>
  );
}

function UserAvatar({
  initials,
  size = "default",
}: {
  initials: string;
  size?: "default" | "small";
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-slate-950 font-black text-white ${
        size === "small" ? "h-9 w-9 text-[10px]" : "h-10 w-10 text-xs"
      }`}
    >
      {initials}
    </div>
  );
}

export default function AppNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<ReturnType<typeof getStoredUser>>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, [pathname]);

  const firstName = user?.first_name?.trim() || "User";
  const lastName = user?.last_name?.trim() || "";

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0) || ""}`.toUpperCase();

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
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
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      {/* =====================================================
          DESKTOP SIDEBAR
      ===================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] border-r border-slate-200/80 bg-white lg:flex lg:flex-col">
        {/* BRAND */}

        <div className="flex h-[76px] shrink-0 items-center border-b border-slate-100 px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
            aria-label="PayNova dashboard"
          >
            <PayNovaMark />

            <div>
              <p className="text-[19px] font-black tracking-[-0.045em] text-slate-950">
                PayNova
              </p>

              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Digital finance
              </p>
            </div>
          </Link>
        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
            Workspace
          </p>

          <div className="space-y-1">
            {primaryNavigation.map((item) => (
              <NavigationLink
                key={item.href}
                item={item}
                active={isActive(item.href)}
              />
            ))}
          </div>

          <div className="my-6 border-t border-slate-100" />

          <p className="mb-3 px-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
            Account
          </p>

          <div className="space-y-1">
            {accountNavigation.map((item) => (
              <NavigationLink
                key={item.href}
                item={item}
                active={isActive(item.href)}
              />
            ))}
          </div>
        </nav>

        {/* USER AREA */}

        <div className="border-t border-slate-100 p-4">
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="flex w-full items-center gap-3 rounded-[16px] bg-slate-50 p-3 text-left transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              <UserAvatar initials={initials} />

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-black text-slate-900">
                  {firstName} {lastName}
                </p>

                <p className="mt-0.5 truncate text-[10px] font-medium text-slate-400">
                  {user?.email || "PayNova account"}
                </p>
              </div>

              <span
                className={`transition-transform duration-200 ${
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
                  href="/settings"
                  role="menuitem"
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <AppIcon name="settings" size={15} />
                  </span>

                  Account settings
                </Link>

                <Link
                  href="/notifications"
                  role="menuitem"
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <AppIcon name="notifications" size={15} />
                  </span>

                  Notifications
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  role="menuitem"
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
      ===================================================== */}

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl lg:hidden">
        <div className="flex h-[68px] items-center justify-between px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          >
            <PayNovaMark />

            <div>
              <p className="text-[18px] font-black tracking-[-0.045em] text-slate-950">
                PayNova
              </p>

              <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Digital finance
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              <AppIcon name="notifications" size={19} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={
                mobileOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={mobileOpen}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                mobileOpen
                  ? "bg-green-600 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              <AppIcon
                name={mobileOpen ? "close" : "menu"}
                size={20}
              />
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}

        {mobileOpen && (
          <div className="absolute inset-x-0 top-[68px] max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-slate-100 bg-white px-4 pb-6 pt-3 shadow-2xl shadow-slate-950/10">
            <div className="mb-4 rounded-[18px] bg-slate-50 p-3">
              <div className="flex items-center gap-3">
                <UserAvatar initials={initials} size="small" />

                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-900">
                    {firstName} {lastName}
                  </p>

                  <p className="truncate text-[10px] text-slate-400">
                    {user?.email || "PayNova account"}
                  </p>
                </div>
              </div>
            </div>

            <p className="mb-2 px-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
              Workspace
            </p>

            <nav className="space-y-1">
              {primaryNavigation.map((item) => (
                <NavigationLink
                  key={item.href}
                  item={item}
                  active={isActive(item.href)}
                  onClick={() => setMobileOpen(false)}
                />
              ))}
            </nav>

            <div className="my-4 border-t border-slate-100" />

            <p className="mb-2 px-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
              Account
            </p>

            <nav className="space-y-1">
              {accountNavigation.map((item) => (
                <NavigationLink
                  key={item.href}
                  item={item}
                  active={isActive(item.href)}
                  onClick={() => setMobileOpen(false)}
                />
              ))}

              <Link
                href="/notifications"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-[13px] font-bold transition ${
                  isActive("/notifications")
                    ? "bg-green-50 text-green-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-[11px] ${
                    isActive("/notifications")
                      ? "bg-green-600 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <AppIcon name="notifications" size={17} />
                </span>

                Notifications
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-[13px] font-bold text-red-600 transition hover:bg-red-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-red-50">
                  <AppIcon name="logout" size={17} />
                </span>

                Log out
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* =====================================================
          MOBILE BOTTOM NAVIGATION
      ===================================================== */}

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {primaryNavigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[9px] font-bold transition ${
                  active
                    ? "text-green-700"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <span
                  className={`flex h-7 w-8 items-center justify-center rounded-lg transition ${
                    active
                      ? "bg-green-50 text-green-600"
                      : "text-slate-400"
                  }`}
                >
                  <AppIcon name={item.icon} size={17} />
                </span>

                <span>{item.shortLabel || item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}