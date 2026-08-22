"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  getStoredUser,
  getAccessToken,
  clearAuthSession,
} from "@/lib/auth";

import CommunityPrompt from "@/components/community/CommunityPrompt";

import {
  getWallet,
  getTransactions,
  Wallet,
  Transaction,
} from "@/lib/api";

/* ============================================================
   TYPES
============================================================ */

type IconName =
  | "home"
  | "wallet"
  | "tasks"
  | "investment"
  | "transactions"
  | "deposit"
  | "withdraw"
  | "bell"
  | "settings"
  | "user"
  | "logout"
  | "arrow"
  | "plus"
  | "chart"
  | "shield"
  | "refresh";

/* ============================================================
   ICONS
============================================================ */

function Icon({
  name,
  size = 20,
  strokeWidth = 1.9,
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
    case "home":
      return (
        <svg {...common}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9v12h13V9" />
          <path d="M9.5 21v-6h5v6" />
        </svg>
      );

    case "wallet":
      return (
        <svg {...common}>
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19a2 2 0 0 1 2 2v13H5a2 2 0 0 1-2-2V6.5Z" />
          <path d="M3 7h16" />
          <path d="M16 12h5v4h-5a2 2 0 1 1 0-4Z" />
        </svg>
      );

    case "tasks":
      return (
        <svg {...common}>
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <path d="M8 8h8" />
          <path d="M8 12h2" />
          <path d="m8 16 1.5 1.5L12 15" />
          <path d="M13 12h3" />
        </svg>
      );

    case "investment":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7 15 4-4 3 2 5-7" />
          <path d="M15 6h4v4" />
        </svg>
      );

    case "transactions":
      return (
        <svg {...common}>
          <path d="M7 7h13" />
          <path d="m17 4 3 3-3 3" />
          <path d="M17 17H4" />
          <path d="m7 14-3 3 3 3" />
        </svg>
      );

    case "deposit":
      return (
        <svg {...common}>
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
      );

    case "withdraw":
      return (
        <svg {...common}>
          <path d="M12 21V9" />
          <path d="m7 14 5-5 5 5" />
          <path d="M5 3h14" />
        </svg>
      );

    case "bell":
      return (
        <svg {...common}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
      );

    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.7-1.7.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H6.6v-2.4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L8 7.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V13h-.2a1.7 1.7 0 0 0-1.6 1Z" />
        </svg>
      );

    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );

    case "logout":
      return (
        <svg {...common}>
          <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" />
          <path d="m14 8 4 4-4 4" />
          <path d="M18 12H9" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );

    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );

    case "chart":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7 15 3-3 3 2 5-6" />
        </svg>
      );

    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3 20 6v5c0 5-3.2 8.5-8 10-4.8-1.5-8-5-8-10V6l8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "refresh":
      return (
        <svg {...common}>
          <path d="M20 11a8 8 0 0 0-14.7-4L3 10" />
          <path d="M3 5v5h5" />
          <path d="M4 13a8 8 0 0 0 14.7 4L21 14" />
          <path d="M21 19v-5h-5" />
        </svg>
      );

    default:
      return null;
  }
}

/* ============================================================
   PAYNOVA WORDMARK
   Green-only replacement for the old logo component.
============================================================ */

function PayNovaWordmark({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) {
  const styles = {
    sm: {
      mark: "h-8 w-8 rounded-[10px]",
      icon: 16,
      text: "text-[17px]",
    },
    md: {
      mark: "h-9 w-9 rounded-[11px]",
      icon: 18,
      text: "text-[19px]",
    },
    lg: {
      mark: "h-12 w-12 rounded-[14px]",
      icon: 23,
      text: "text-[25px]",
    },
  };

  const style = styles[size];

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`flex shrink-0 items-center justify-center bg-[#168a45] text-white shadow-[0_8px_20px_-8px_rgba(22,138,69,0.55)] ${style.mark}`}
      >
        <svg
          width={style.icon}
          height={style.icon}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 7.5h7.5A4.5 4.5 0 0 1 19 12v0a4.5 4.5 0 0 1-4.5 4.5H7"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M7 7.5v9"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M10 12h6"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>

      <span
        className={`font-black tracking-[-0.055em] text-[#102018] ${style.text}`}
      >
        Pay<span className="text-[#168a45]">Nova</span>
      </span>
    </div>
  );
}

/* ============================================================
   NAVIGATION
============================================================ */

const navigation = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "home" as IconName,
  },
  {
    href: "/wallet",
    label: "Wallet",
    icon: "wallet" as IconName,
  },
  {
    href: "/tasks",
    label: "Tasks",
    icon: "tasks" as IconName,
  },
  {
    href: "/investments",
    label: "Investments",
    icon: "investment" as IconName,
  },
  {
    href: "/transactions",
    label: "Transactions",
    icon: "transactions" as IconName,
  },
];

/* ============================================================
   PAGE
============================================================ */

export default function DashboardPage() {
  return <DashboardContent />;
}

/* ============================================================
   DASHBOARD
============================================================ */

function DashboardContent() {
  const router = useRouter();
  const pathname = usePathname();

  const [authChecking, setAuthChecking] = useState(true);

  const [user, setUser] =
    useState<ReturnType<typeof getStoredUser>>(null);

  const [wallet, setWallet] =
    useState<Wallet | null>(null);

  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [accountMenuOpen, setAccountMenuOpen] =
    useState(false);

  const accountMenuRef =
    useRef<HTMLDivElement | null>(null);

  /* ==========================================================
     AUTH
  ========================================================== */

  useEffect(() => {
    const token = getAccessToken();
    const storedUser = getStoredUser();

    if (!token || !storedUser) {
      clearAuthSession();
      router.replace("/login");
      return;
    }

    setUser(storedUser);
    setAuthChecking(false);
  }, [router]);

  /* ==========================================================
     SESSION MONITOR
  ========================================================== */

  useEffect(() => {
    if (authChecking) return;

    const checkAuthentication = () => {
      const token = getAccessToken();
      const storedUser = getStoredUser();

      if (!token || !storedUser) {
        clearAuthSession();
        router.replace("/login");
      }
    };

    const interval = window.setInterval(
      checkAuthentication,
      5000,
    );

    return () => window.clearInterval(interval);
  }, [authChecking, router]);

  /* ==========================================================
     LOAD DASHBOARD
  ========================================================== */

  const loadDashboard = useCallback(async () => {
    const token = getAccessToken();

    if (!token) {
      clearAuthSession();
      router.replace("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [walletData, transactionData] =
        await Promise.all([
          getWallet(),
          getTransactions(),
        ]);

      setWallet(walletData);
      setTransactions(transactionData);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "";

      const normalized =
        message.toLowerCase();

      const authenticationError =
        normalized.includes("401") ||
        normalized.includes("unauthorized") ||
        normalized.includes("authentication") ||
        (
          normalized.includes("token") &&
          normalized.includes("expired")
        );

      if (authenticationError) {
        clearAuthSession();
        router.replace("/login");
        return;
      }

      setError(
        message ||
        "Unable to load your dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authChecking) {
      loadDashboard();
    }
  }, [
    authChecking,
    loadDashboard,
  ]);

  /* ==========================================================
     ACCOUNT MENU
  ========================================================== */

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
  }, [accountMenuOpen]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handlePointerDown = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(target)
      ) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handlePointerDown,
    );

    return () =>
      document.removeEventListener(
        "mousedown",
        handlePointerDown,
      );
  }, [accountMenuOpen]);

  /* ==========================================================
     LOGOUT
  ========================================================== */

  function handleLogout() {
    setAccountMenuOpen(false);
    clearAuthSession();
    setUser(null);
    setWallet(null);
    setTransactions([]);
    router.replace("/login");
  }

  /* ==========================================================
     AUTH LOADING
  ========================================================== */

  if (authChecking) {
    return <DashboardLoading />;
  }

  /* ==========================================================
     USER
  ========================================================== */

  const firstName =
    user?.first_name || "there";

  const fullName =
    `${user?.first_name || ""} ${
      user?.last_name || ""
    }`.trim() || firstName;

  const userInitial =
    firstName.charAt(0).toUpperCase();

  /* ==========================================================
     BALANCES
  ========================================================== */

  const availableBalance =
    Number(wallet?.available_balance ?? 0);

  const mainBalance =
    Number(wallet?.main_balance ?? 0);

  const taskBalance =
    Number(wallet?.task_balance ?? 0);

  const investmentBalance =
    Number(wallet?.investment_balance ?? 0);

  const totalBalance =
    mainBalance +
    taskBalance +
    investmentBalance;

  return (
    <main className="min-h-screen bg-[#f4f8f5] text-[#102018]">
      <CommunityPrompt />

      {/* ======================================================
          DESKTOP SIDEBAR
      ====================================================== */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-[#e2eae4] bg-white lg:flex lg:flex-col">
        <div className="flex h-[82px] items-center border-b border-[#edf2ee] px-7">
          <Link
            href="/dashboard"
            aria-label="PayNova dashboard"
          >
            <PayNovaWordmark size="md" />
          </Link>
        </div>

        <nav className="flex-1 px-4 py-7">
          <p className="px-3 text-[10px] font-black uppercase tracking-[0.18em] text-[#9aa69f]">
            Main menu
          </p>

          <div className="mt-4 space-y-1.5">
            {navigation.map((item) => (
              <DesktopNavItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={
                  pathname === item.href
                }
              />
            ))}
          </div>

          <p className="mt-9 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-[#9aa69f]">
            Account
          </p>

          <div className="mt-4 space-y-1.5">
            <DesktopNavItem
              href="/notifications"
              label="Notifications"
              icon="bell"
              active={
                pathname === "/notifications"
              }
            />

            <DesktopNavItem
              href="/settings"
              label="Settings"
              icon="settings"
              active={
                pathname === "/settings"
              }
            />
          </div>
        </nav>

        <div className="border-t border-[#edf2ee] p-4">
          <div className="rounded-2xl border border-[#e6eee8] bg-gradient-to-br from-[#f7fbf8] to-[#f1f8f3] p-3">
            <div className="flex items-center gap-3">
              <Avatar
                initial={userInitial}
                size="md"
              />

              <div className="min-w-0">
                <p className="truncate text-xs font-black text-[#15221a]">
                  {fullName}
                </p>

                <p className="truncate text-[10px] font-medium text-[#87948c]">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ======================================================
          MAIN
      ====================================================== */}

      <div className="lg:pl-[248px]">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="sticky top-0 z-30 border-b border-[#e4ebe6] bg-white/90 backdrop-blur-2xl">
          <div className="mx-auto flex h-[72px] max-w-[1480px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href="/dashboard"
              className="lg:hidden"
            >
              <PayNovaWordmark size="sm" />
            </Link>

            <div className="hidden lg:block">
              <p className="text-sm font-black tracking-tight text-[#15231b]">
                Dashboard
              </p>

              <p className="mt-0.5 text-[11px] font-medium text-[#8b9890]">
                Your PayNova financial overview
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#647168] transition hover:bg-[#f1f7f2] hover:text-[#168a45]"
              >
                <Icon
                  name="bell"
                  size={19}
                />

                <span className="absolute right-[9px] top-[8px] h-1.5 w-1.5 rounded-full bg-[#16a34a] ring-2 ring-white" />
              </Link>

              <div
                ref={accountMenuRef}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() =>
                    setAccountMenuOpen(
                      (open) => !open,
                    )
                  }
                  aria-expanded={
                    accountMenuOpen
                  }
                  aria-haspopup="menu"
                  aria-label="Open account menu"
                  className="rounded-full transition hover:scale-[1.03] focus:outline-none focus:ring-4 focus:ring-[#168a45]/15"
                >
                  <Avatar
                    initial={userInitial}
                    size="sm"
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-12 z-50 w-[292px] overflow-hidden rounded-[22px] border border-[#dfe8e2] bg-white shadow-2xl shadow-[#0a2414]/10"
                  >
                    <div className="bg-gradient-to-br from-[#f7fbf8] to-[#eef8f1] p-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          initial={userInitial}
                          size="lg"
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-black text-[#142019]">
                            {fullName}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-[#87948c]">
                            {user?.email}
                          </p>

                          <span className="mt-2 inline-flex rounded-full bg-[#dff4e5] px-2 py-1 text-[9px] font-black uppercase tracking-wider text-[#168a45]">
                            {user?.role || "USER"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                      <AccountMenuItem
                        href="/settings"
                        label="Account settings"
                        description="Manage your profile"
                        icon="settings"
                        onClick={() =>
                          setAccountMenuOpen(false)
                        }
                      />

                      <AccountMenuItem
                        href="/notifications"
                        label="Notifications"
                        description="View account updates"
                        icon="bell"
                        onClick={() =>
                          setAccountMenuOpen(false)
                        }
                      />
                    </div>

                    <div className="border-t border-[#edf2ee] p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-red-50"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500">
                          <Icon
                            name="logout"
                            size={17}
                          />
                        </span>

                        <div>
                          <p className="text-xs font-black text-red-600">
                            Log out
                          </p>

                          <p className="mt-0.5 text-[10px] text-red-400">
                            Sign out securely
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ====================================================
            CONTENT
        ==================================================== */}

        <div className="mx-auto max-w-[1480px] px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-12">
          {/* ==================================================
              WELCOME
          ================================================== */}

          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dfe9e2] bg-white px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-[#168a45] shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#20b35b]" />
                Personal dashboard
              </div>

              <h1 className="mt-3 text-[30px] font-black tracking-[-0.055em] text-[#102018] sm:text-[40px]">
                Welcome back, {firstName}
              </h1>

              <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#77857c] sm:text-sm">
                Everything you need to manage your
                money, earnings and investments in
                one place.
              </p>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="hidden items-center gap-2 rounded-xl border border-[#dfe8e2] bg-white px-4 py-2.5 text-xs font-black text-[#68766e] shadow-sm transition hover:border-[#b8d7c1] hover:text-[#168a45] disabled:cursor-not-allowed disabled:opacity-60 sm:flex"
            >
              <Icon
                name="refresh"
                size={15}
              />

              {loading
                ? "Refreshing..."
                : "Refresh"}
            </button>
          </section>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm">
              <div className="flex items-start gap-3 bg-red-50/80 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
                  !
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-red-800">
                    Dashboard couldn't load
                  </p>

                  <p className="mt-1 text-xs leading-5 text-red-600">
                    {error}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={loadDashboard}
                  disabled={loading}
                  className="shrink-0 rounded-lg bg-red-600 px-3 py-2 text-[10px] font-black text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* ==================================================
              PREMIUM BALANCE HERO
          ================================================== */}

          <section className="mt-7">
            <div className="relative overflow-hidden rounded-[30px] bg-[#086d37] p-5 text-white shadow-[0_24px_70px_-28px_rgba(7,122,61,0.55)] sm:p-7 lg:p-8">
              <div className="pointer-events-none absolute -right-24 -top-32 h-[330px] w-[330px] rounded-full bg-[#5de28d]/20 blur-3xl" />

              <div className="pointer-events-none absolute -bottom-40 left-[30%] h-[380px] w-[380px] rounded-full bg-[#003b20]/35 blur-3xl" />

              <div className="pointer-events-none absolute right-[32%] top-[18%] h-28 w-28 rounded-full bg-white/5 blur-2xl" />

              <div
                className="pointer-events-none absolute inset-0 opacity-[0.055]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />

              <div className="relative">
                <div className="flex flex-col justify-between gap-7 lg:flex-row">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
                        <Icon
                          name="wallet"
                          size={16}
                        />
                      </span>

                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/60">
                        Total portfolio
                      </p>
                    </div>

                    <p className="mt-4 text-[35px] font-black tracking-[-0.06em] sm:text-5xl lg:text-[54px]">
                      {loading
                        ? "Loading..."
                        : formatNaira(
                            totalBalance,
                          )}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-white/90 backdrop-blur-md">
                        NGN
                      </span>

                      <span className="text-[10px] font-medium text-white/55">
                        Combined PayNova balances
                      </span>
                    </div>
                  </div>

                  {/* ==================================================
                      CLEAR WALLET ACTION BUTTONS
                  ================================================== */}

                  <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
                    <Link
                      href="/deposit"
                      className="group flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-white px-5 text-xs font-black text-[#086d37] shadow-[0_10px_25px_-8px_rgba(0,0,0,0.35)] transition hover:bg-[#f2fff6] hover:shadow-lg active:scale-[0.98]"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e5f8eb] text-[#087a3d]">
                        <Icon
                          name="deposit"
                          size={15}
                          strokeWidth={2.1}
                        />
                      </span>

                      <span>Deposit</span>
                    </Link>

                    <Link
                      href="/withdrawal"
                      className="group flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-white/25 bg-[#0b8745] px-5 text-xs font-black text-white shadow-[0_10px_25px_-8px_rgba(0,0,0,0.25)] transition hover:border-white/35 hover:bg-[#0d9650] active:scale-[0.98]"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                        <Icon
                          name="withdraw"
                          size={15}
                          strokeWidth={2.1}
                        />
                      </span>

                      <span>Withdraw</span>
                    </Link>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-3 gap-2 border-t border-white/10 pt-6 sm:gap-5">
                  <PremiumHeroBalance
                    label="Main balance"
                    value={
                      loading
                        ? "..."
                        : formatNaira(
                            mainBalance,
                          )
                    }
                  />

                  <PremiumHeroBalance
                    label="Task earnings"
                    value={
                      loading
                        ? "..."
                        : formatNaira(
                            taskBalance,
                          )
                    }
                  />

                  <PremiumHeroBalance
                    label="Investment"
                    value={
                      loading
                        ? "..."
                        : formatNaira(
                            investmentBalance,
                          )
                    }
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================
              BALANCE CARDS
          ================================================== */}

          <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <PremiumFinancialCard
              title="Main balance"
              value={
                loading
                  ? "..."
                  : formatNaira(mainBalance)
              }
              description="Primary wallet"
              icon="wallet"
              href="/wallet"
              accent="green"
            />

            <PremiumFinancialCard
              title="Task earnings"
              value={
                loading
                  ? "..."
                  : formatNaira(taskBalance)
              }
              description="Money earned from tasks"
              icon="tasks"
              href="/tasks"
              accent="blue"
            />

            <PremiumFinancialCard
              title="Investments"
              value={
                loading
                  ? "..."
                  : formatNaira(
                      investmentBalance,
                    )
              }
              description="Current investment value"
              icon="investment"
              href="/investments"
              accent="teal"
            />

            <PremiumFinancialCard
              title="Available"
              value={
                loading
                  ? "..."
                  : formatNaira(
                      availableBalance,
                    )
              }
              description="Ready to use"
              icon="chart"
              href="/wallet"
              accent="orange"
            />
          </section>

          {/* ==================================================
              QUICK ACTIONS
          ================================================== */}

          <section className="mt-8">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#168a45]">
                  Quick actions
                </p>

                <h2 className="mt-1 text-xl font-black tracking-[-0.035em] text-[#17231c]">
                  Move money or grow it
                </h2>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <PremiumActionCard
                href="/deposit"
                title="Deposit"
                description="Add funds"
                icon="deposit"
              />

              <PremiumActionCard
                href="/withdrawal"
                title="Withdraw"
                description="Send to bank"
                icon="withdraw"
              />

              <PremiumActionCard
                href="/tasks"
                title="Earn"
                description="Complete tasks"
                icon="tasks"
              />

              <PremiumActionCard
                href="/investments"
                title="Invest"
                description="Put money to work"
                icon="investment"
              />
            </div>
          </section>

          {/* ==================================================
              LOWER GRID
          ================================================== */}

          <section className="mt-8 grid gap-5 lg:grid-cols-[1.45fr_0.75fr]">
            {/* =================================================
                TRANSACTIONS
            ================================================= */}

            <div className="overflow-hidden rounded-[26px] border border-[#dfe8e2] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#edf2ee] px-5 py-5 sm:px-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f7ec] text-[#168a45]">
                      <Icon
                        name="transactions"
                        size={15}
                      />
                    </span>

                    <h2 className="text-sm font-black text-[#17231c] sm:text-base">
                      Recent activity
                    </h2>
                  </div>

                  <p className="mt-2 text-[10px] text-[#89958e] sm:text-[11px]">
                    Your latest wallet transactions
                  </p>
                </div>

                <Link
                  href="/transactions"
                  className="group flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-black text-[#168a45] transition hover:bg-[#f1f8f3]"
                >
                  View all

                  <span className="transition group-hover:translate-x-0.5">
                    <Icon
                      name="arrow"
                      size={12}
                    />
                  </span>
                </Link>
              </div>

              <div className="p-3 sm:p-4">
                {loading ? (
                  <LoadingTransactions />
                ) : transactions.length === 0 ? (
                  <EmptyTransactions />
                ) : (
                  <div className="space-y-1">
                    {transactions
                      .slice(0, 6)
                      .map((transaction) => (
                        <TransactionRow
                          key={transaction.id}
                          transaction={
                            transaction
                          }
                        />
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* =================================================
                ACCOUNT HEALTH
            ================================================= */}

            <div className="relative overflow-hidden rounded-[26px] border border-[#dfe8e2] bg-white p-5 shadow-sm sm:p-6">
              <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-[#e3f7e8] blur-3xl" />

              <div className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e4f7e9] text-[#168a45]">
                    <Icon
                      name="shield"
                      size={21}
                    />
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f8ed] px-2.5 py-1.5 text-[9px] font-black text-[#168a45]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#20b35b]" />
                    Secure
                  </span>
                </div>

                <h2 className="mt-5 text-base font-black tracking-tight text-[#17231c]">
                  Account health
                </h2>

                <p className="mt-2 text-xs leading-5 text-[#7e8b83]">
                  Your account status and verification
                  information.
                </p>

                <div className="mt-5 space-y-2">
                  <SecurityItem
                    label="Account"
                    value="Active"
                    positive
                  />

                  <SecurityItem
                    label="Email"
                    value={
                      user?.is_verified
                        ? "Verified"
                        : "Pending"
                    }
                    positive={
                      Boolean(
                        user?.is_verified,
                      )
                    }
                  />

                  <SecurityItem
                    label="Role"
                    value={
                      user?.role || "USER"
                    }
                    positive
                  />
                </div>

                <Link
                  href="/settings"
                  className="group mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#f1f8f3] text-xs font-black text-[#168a45] transition hover:bg-[#e5f4e9]"
                >
                  <Icon
                    name="settings"
                    size={15}
                  />

                  Account settings

                  <span className="transition group-hover:translate-x-0.5">
                    <Icon
                      name="arrow"
                      size={13}
                    />
                  </span>
                </Link>
              </div>
            </div>
          </section>

          {/* ==================================================
              MOBILE REFRESH
          ================================================== */}

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="mx-auto mt-7 flex items-center gap-2 rounded-xl px-4 py-2 text-[10px] font-black text-[#829087] transition hover:text-[#168a45] sm:hidden disabled:opacity-50"
          >
            <Icon
              name="refresh"
              size={14}
            />

            {loading
              ? "Refreshing..."
              : "Refresh dashboard"}
          </button>
        </div>
      </div>

      {/* ======================================================
          MOBILE NAVIGATION
      ====================================================== */}

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#dfe8e2] bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-10px_30px_rgba(16,32,24,0.05)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {navigation.map((item) => (
            <MobileNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              active={
                pathname === item.href
              }
            />
          ))}
        </div>
      </nav>
    </main>
  );
}

/* ============================================================
   AVATAR
============================================================ */

function Avatar({
  initial,
  size,
}: {
  initial: string;
  size: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-10 w-10 text-xs",
    md: "h-10 w-10 text-xs",
    lg: "h-11 w-11 text-sm",
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#20a956] to-[#08763b] font-black text-white shadow-sm ${sizes[size]}`}
    >
      {initial}
    </div>
  );
}

/* ============================================================
   DESKTOP NAV
============================================================ */

function DesktopNavItem({
  href,
  label,
  icon,
  active = false,
}: {
  href: string;
  label: string;
  icon: IconName;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-bold transition ${
        active
          ? "bg-[#e6f7ea] text-[#168a45]"
          : "text-[#718078] hover:bg-[#f4f8f5] hover:text-[#17231c]"
      }`}
    >
      <span
        className={`transition ${
          active
            ? "text-[#168a45]"
            : "group-hover:text-[#168a45]"
        }`}
      >
        <Icon
          name={icon}
          size={18}
        />
      </span>

      <span>{label}</span>

      {active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#168a45]" />
      )}
    </Link>
  );
}

/* ============================================================
   MOBILE NAV
============================================================ */

function MobileNavItem({
  href,
  label,
  icon,
  active = false,
}: {
  href: string;
  label: string;
  icon: IconName;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl transition ${
        active
          ? "text-[#168a45]"
          : "text-[#89968e]"
      }`}
    >
      <span
        className={`flex h-7 w-8 items-center justify-center rounded-lg transition ${
          active
            ? "bg-[#e3f7e8]"
            : ""
        }`}
      >
        <Icon
          name={icon}
          size={18}
        />
      </span>

      <span className="text-[9px] font-black">
        {label === "Investments"
          ? "Invest"
          : label}
      </span>
    </Link>
  );
}

/* ============================================================
   PREMIUM FINANCIAL CARD
============================================================ */

function PremiumFinancialCard({
  title,
  value,
  description,
  icon,
  href,
  accent,
}: {
  title: string;
  value: string;
  description: string;
  icon: IconName;
  href: string;
  accent:
    | "green"
    | "blue"
    | "teal"
    | "orange";
}) {
  const accentStyles = {
    green: {
      icon: "bg-[#e5f7e9] text-[#168a45]",
      dot: "bg-[#20a956]",
    },

    blue: {
      icon: "bg-[#e9f3ff] text-[#3678c7]",
      dot: "bg-[#4b8edb]",
    },

    teal: {
      icon: "bg-[#e6f7f4] text-[#168f7a]",
      dot: "bg-[#22a88e]",
    },

    orange: {
      icon: "bg-[#fff2e5] text-[#d9812b]",
      dot: "bg-[#e7973e]",
    },
  };

  const style = accentStyles[accent];

  return (
    <Link
      href={href}
      className="group relative min-w-0 overflow-hidden rounded-[22px] border border-[#dfe8e2] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#c4dccc] hover:shadow-xl hover:shadow-[#168a45]/5 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
        >
          <Icon
            name={icon}
            size={18}
          />
        </div>

        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f7faf8] text-[#b1bdb5] transition group-hover:bg-[#eaf7ed] group-hover:text-[#168a45]">
          <Icon
            name="arrow"
            size={13}
          />
        </span>
      </div>

      <p className="mt-5 truncate text-[9px] font-black uppercase tracking-[0.13em] text-[#8b9790]">
        {title}
      </p>

      <p className="mt-1 truncate text-[17px] font-black tracking-[-0.04em] text-[#142019] sm:text-xl">
        {value}
      </p>

      <div className="mt-2 flex min-w-0 items-center gap-1.5">
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
        />

        <p className="truncate text-[9px] font-medium text-[#99a49d]">
          {description}
        </p>
      </div>
    </Link>
  );
}

/* ============================================================
   PREMIUM ACTION CARD
============================================================ */

function PremiumActionCard({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: IconName;
}) {
  return (
    <Link
      href={href}
      className="group relative flex min-h-[112px] overflow-hidden rounded-[21px] border border-[#dfe8e2] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#bdd8c5] hover:shadow-xl hover:shadow-[#168a45]/5 sm:min-h-[120px] sm:p-5"
    >
      <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-[#eff9f1] transition duration-300 group-hover:scale-150" />

      <div className="relative flex w-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f7eb] text-[#168a45]">
            <Icon
              name={icon}
              size={18}
            />
          </span>

          <span className="flex h-7 w-7 items-center justify-center rounded-lg text-[#b5c0b9] transition group-hover:translate-x-0.5 group-hover:text-[#168a45]">
            <Icon
              name="arrow"
              size={13}
            />
          </span>
        </div>

        <div>
          <p className="text-xs font-black text-[#18241d]">
            {title}
          </p>

          <p className="mt-1 text-[9px] font-medium text-[#89958d]">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ============================================================
   HERO BALANCE
============================================================ */

function PremiumHeroBalance({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />

        <p className="truncate text-[8px] font-black uppercase tracking-[0.12em] text-white/50 sm:text-[9px]">
          {label}
        </p>
      </div>

      <p className="mt-1.5 truncate text-[10px] font-black text-white/90 sm:text-xs">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   ACCOUNT MENU ITEM
============================================================ */

function AccountMenuItem({
  href,
  label,
  description,
  icon,
  onClick,
}: {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-[#f4f8f5]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf6ed] text-[#168a45]">
        <Icon
          name={icon}
          size={16}
        />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-black text-[#26332b]">
          {label}
        </p>

        <p className="mt-0.5 truncate text-[10px] font-medium text-[#929d96]">
          {description}
        </p>
      </div>
    </Link>
  );
}

/* ============================================================
   SECURITY ITEM
============================================================ */

function SecurityItem({
  label,
  value,
  positive = true,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#edf2ee] bg-[#f8fbf9] px-3.5 py-3">
      <span className="text-[10px] font-bold text-[#7d8a82]">
        {label}
      </span>

      <span
        className={`flex items-center gap-1.5 text-[10px] font-black ${
          positive
            ? "text-[#168a45]"
            : "text-[#c8842e]"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            positive
              ? "bg-[#20b35b]"
              : "bg-[#e09b42]"
          }`}
        />

        {value}
      </span>
    </div>
  );
}

/* ============================================================
   TRANSACTION ROW
============================================================ */

function TransactionRow({
  transaction,
}: {
  transaction: Transaction;
}) {
  const amount =
    Number(transaction.amount);

  const type =
    transaction.transaction_type.toUpperCase();

  const positive =
    type.includes("CREDIT") ||
    type.includes("DEPOSIT") ||
    type.includes("REWARD") ||
    type.includes("PROFIT") ||
    type.includes("BONUS") ||
    type.includes("REFUND");

  return (
    <div className="group flex items-center justify-between gap-3 rounded-2xl border border-transparent px-2.5 py-3 transition hover:border-[#e8f0ea] hover:bg-[#f8fbf9] sm:px-3">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            positive
              ? "bg-[#e7f7eb] text-[#168a45]"
              : "bg-[#fff0f0] text-[#dc4a4a]"
          }`}
        >
          <Icon
            name={
              positive
                ? "deposit"
                : "withdraw"
            }
            size={17}
          />
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-black text-[#26332b] sm:text-sm">
            {formatTransactionType(
              transaction.transaction_type,
            )}
          </p>

          <div className="mt-1 flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                positive
                  ? "bg-[#20b35b]"
                  : "bg-[#dc4a4a]"
              }`}
            />

            <p className="truncate text-[9px] text-[#9aa59e]">
              {transaction.description ||
                transaction.status ||
                "Transaction"}
            </p>
          </div>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p
          className={`text-xs font-black sm:text-sm ${
            positive
              ? "text-[#168a45]"
              : "text-[#dc4a4a]"
          }`}
        >
          {positive ? "+" : "−"}
          {formatNaira(Math.abs(amount))}
        </p>

        {transaction.created_at && (
          <p className="mt-1 text-[9px] text-[#a1aaa5]">
            {formatDate(
              transaction.created_at,
            )}
          </p>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   LOADING TRANSACTIONS
============================================================ */

function LoadingTransactions() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="flex h-[66px] animate-pulse items-center gap-3 rounded-2xl bg-[#f5f8f6] px-3"
        >
          <div className="h-10 w-10 rounded-xl bg-[#e7eee9]" />

          <div className="flex-1">
            <div className="h-3 w-32 rounded-full bg-[#e7eee9]" />

            <div className="mt-2 h-2 w-20 rounded-full bg-[#e7eee9]" />
          </div>

          <div className="h-3 w-20 rounded-full bg-[#e7eee9]" />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   EMPTY TRANSACTIONS
============================================================ */

function EmptyTransactions() {
  return (
    <div className="flex min-h-[240px] items-center justify-center px-4 py-8">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6f7ea] text-[#168a45]">
          <Icon
            name="transactions"
            size={22}
          />
        </div>

        <p className="mt-4 text-sm font-black text-[#26332b]">
          No activity yet
        </p>

        <p className="mx-auto mt-1.5 max-w-xs text-[11px] leading-5 text-[#929d96]">
          Deposits, withdrawals, task
          earnings and other wallet
          activity will appear here.
        </p>

        <Link
          href="/deposit"
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#168a45] px-4 text-[10px] font-black text-white shadow-sm transition hover:bg-[#11743a]"
        >
          <Icon
            name="plus"
            size={14}
          />

          Make a deposit
        </Link>
      </div>
    </div>
  );
}

/* ============================================================
   AUTH LOADING
============================================================ */

function DashboardLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f8f5] px-5">
      <div className="flex flex-col items-center text-center">
        {/* Green-only loading branding */}
        <PayNovaWordmark size="lg" />

        <div className="relative mt-8 flex h-10 w-10 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#168a45]/10" />

          <span className="relative h-8 w-8 animate-spin rounded-full border-2 border-[#dce8df] border-t-[#168a45]" />
        </div>

        <p className="mt-4 text-xs font-bold text-[#7d8a82]">
          Securing your session...
        </p>
      </div>
    </main>
  );
}

/* ============================================================
   FORMAT NAIRA
============================================================ */

function formatNaira(amount: number) {
  return new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

/* ============================================================
   FORMAT TRANSACTION TYPE
============================================================ */

function formatTransactionType(
  type: string,
) {
  return type
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase(),
    );
}

/* ============================================================
   FORMAT DATE
============================================================ */

function formatDate(date: string) {
  try {
    return new Intl.DateTimeFormat(
      "en-NG",
      {
        day: "numeric",
        month: "short",
      },
    ).format(new Date(date));
  } catch {
    return "";
  }
}