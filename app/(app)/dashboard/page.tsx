"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  type Wallet,
  type Transaction,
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
  | "refresh"
  | "eye"
  | "eyeOff"
  | "help"
  | "chevron"
  | "activity"
  | "calendar";

/* ============================================================
   ICON
============================================================ */

function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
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
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v11h14V9" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );

    case "wallet":
      return (
        <svg {...common}>
          <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19a2 2 0 0 1 2 2v12H5a2 2 0 0 1-2-2V7.5Z" />
          <path d="M3 8h17" />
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
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.7-1.7.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H6.6v-2.4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L8 7.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0-1.6 1h.2V13h-.2a1.7 1.7 0 0 0-1.6 1Z" />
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

    case "eye":
      return (
        <svg {...common}>
          <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );

    case "eyeOff":
      return (
        <svg {...common}>
          <path d="m3 3 18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8" />
          <path d="M6.6 6.7C3.8 8.4 2.5 12 2.5 12S6 19 12 19c1.2 0 2.3-.2 3.3-.6" />
        </svg>
      );

    case "help":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.7 9a2.4 2.4 0 1 1 4.1 1.7c-.9.8-1.8 1.2-1.8 2.8" />
          <path d="M12 17h.01" />
        </svg>
      );

    case "chevron":
      return (
        <svg {...common}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      );

    case "activity":
      return (
        <svg {...common}>
          <path d="M3 12h4l2-7 4 14 2-7h6" />
        </svg>
      );

    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );

    default:
      return null;
  }
}

/* ============================================================
   LOGO
============================================================ */

function PayNovaLogo() {
  return (
    <Link
      href="/dashboard"
      className="flex items-center gap-2.5"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#0f2748] shadow-[0_8px_24px_rgba(10,43,78,.35)]">
        <span className="text-sm font-black text-white">
          P
        </span>
      </div>

      <span className="text-[18px] font-black tracking-[-0.055em] text-white">
        Pay<span className="text-[#8db7e8]">Nova</span>
      </span>
    </Link>
  );
}

/* ============================================================
   NAVIGATION
============================================================ */

const navigation = [
  {
    href: "/dashboard",
    label: "Home",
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
    label: "Invest",
    icon: "investment" as IconName,
  },
];

/* ============================================================
   PAGE
============================================================ */

export default function DashboardPage() {
  const router = useRouter();
  const pathname = usePathname();

  const [authChecking, setAuthChecking] = useState(true);

  const [user, setUser] =
    useState<ReturnType<typeof getStoredUser>>(null);

  const [wallet, setWallet] = useState<Wallet | null>(null);

  const [transactions, setTransactions] = useState<
    Transaction[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [balanceVisible, setBalanceVisible] =
    useState(true);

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
        err instanceof Error ? err.message : "";

      const normalized = message.toLowerCase();

      const authenticationError =
        normalized.includes("401") ||
        normalized.includes("unauthorized") ||
        normalized.includes("authentication") ||
        (normalized.includes("token") &&
          normalized.includes("expired"));

      if (authenticationError) {
        clearAuthSession();
        router.replace("/login");
        return;
      }

      setError(
        message || "Unable to load your dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authChecking) {
      loadDashboard();
    }
  }, [authChecking, loadDashboard]);

  /* ==========================================================
     LOGOUT
  ========================================================== */

  function handleLogout() {
    clearAuthSession();
    setUser(null);
    setWallet(null);
    setTransactions([]);
    router.replace("/login");
  }

  /* ==========================================================
     LOADING
  ========================================================== */

  if (authChecking) {
    return <DashboardLoading />;
  }

  /* ==========================================================
     USER
  ========================================================== */

  const firstName = user?.first_name || "there";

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

  const recentTransactions = useMemo(
    () => transactions.slice(0, 4),
    [transactions],
  );

  /* ==========================================================
     DATE
  ========================================================== */

  const today = new Intl.DateTimeFormat("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050b14] text-[#0b1728]">
      <CommunityPrompt />

      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-[-100px] top-[-120px] h-[300px] w-[300px] rounded-full bg-[#12365e]/30 blur-[110px]" />

        <div className="absolute right-[-120px] top-[35%] h-[300px] w-[300px] rounded-full bg-[#102d50]/20 blur-[120px]" />
      </div>

      {/* ======================================================
          MOBILE APP SHELL
      ====================================================== */}

      <div className="relative z-10 mx-auto min-h-screen w-full max-w-[620px] bg-[#f5f7fa] shadow-2xl shadow-black/30">
        {/* ====================================================
            TOP HEADER
        ==================================================== */}

        <header className="sticky top-0 z-30 border-b border-[#dce3eb] bg-[#f5f7fa]/95 backdrop-blur-xl">
          <div className="flex h-[68px] items-center justify-between px-5">
            <PayNovaLogo />

            <div className="flex items-center gap-2">
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#dce3eb] bg-white text-[#1a2c42] shadow-sm"
              >
                <Icon name="bell" size={18} />

                <span className="absolute right-[8px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#245b91] ring-2 ring-white" />
              </Link>

              <Link
                href="/settings"
                aria-label="Account settings"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1f3a] text-sm font-black text-white shadow-[0_6px_18px_rgba(11,31,58,.22)]"
              >
                {userInitial}
              </Link>
            </div>
          </div>
        </header>

        {/* ====================================================
            CONTENT
        ==================================================== */}

        <div className="px-4 pb-[118px] pt-5 sm:px-5">
          {/* ==================================================
              GREETING + DATE
          ================================================== */}

          <section className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#6f8093]">
                Good to see you
              </p>

              <h1 className="mt-1 truncate text-[25px] font-black tracking-[-0.05em] text-[#0b1f3a]">
                {firstName}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#dce3eb] bg-white px-3 py-2 text-[9px] font-bold text-[#65778a] shadow-sm">
              <Icon
                name="calendar"
                size={12}
              />

              {today}
            </div>
          </section>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-black text-red-700">
                Dashboard couldn't load
              </p>

              <p className="mt-1 text-[10px] leading-4 text-red-500">
                {error}
              </p>

              <button
                type="button"
                onClick={loadDashboard}
                disabled={loading}
                className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-[10px] font-black text-white disabled:opacity-50"
              >
                Retry
              </button>
            </div>
          )}

          {/* ==================================================
              FINANCIAL OVERVIEW
          ================================================== */}

          <section className="mt-6">
            <div className="relative overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_14px_45px_rgba(15,35,58,.09)]">
              {/* Wallet watermark */}

              <div className="pointer-events-none absolute -right-8 -top-4 opacity-[0.045]">
                <svg
                  width="190"
                  height="190"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#0b1f3a"
                  strokeWidth="0.75"
                >
                  <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19a2 2 0 0 1 2 2v12H5a2 2 0 0 1-2-2V7.5Z" />
                  <path d="M3 8h17" />
                  <path d="M16 12h5v4h-5a2 2 0 1 1 0-4Z" />
                </svg>
              </div>

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#8291a2]">
                      Total balance
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      <span className="rounded-md bg-[#eef3f8] px-2 py-1 text-[8px] font-black text-[#607389]">
                        NGN
                      </span>

                      <span className="text-[9px] font-bold text-[#9aa7b5]">
                        Portfolio
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setBalanceVisible(
                        (value) => !value,
                      )
                    }
                    aria-label={
                      balanceVisible
                        ? "Hide balance"
                        : "Show balance"
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f4f7] text-[#617387]"
                  >
                    <Icon
                      name={
                        balanceVisible
                          ? "eye"
                          : "eyeOff"
                      }
                      size={16}
                    />
                  </button>
                </div>

                <p className="mt-3 text-[34px] font-black tracking-[-0.06em] text-[#081a30]">
                  {loading
                    ? "••••••"
                    : balanceVisible
                      ? formatNaira(totalBalance)
                      : "••••••••"}
                </p>

                <div className="mt-5 grid grid-cols-3 divide-x divide-[#e9edf2] border-t border-[#edf0f4] pt-4">
                  <BalanceItem
                    label="Main"
                    value={mainBalance}
                    visible={balanceVisible}
                    loading={loading}
                  />

                  <BalanceItem
                    label="Tasks"
                    value={taskBalance}
                    visible={balanceVisible}
                    loading={loading}
                  />

                  <BalanceItem
                    label="Invest"
                    value={investmentBalance}
                    visible={balanceVisible}
                    loading={loading}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================
              QUICK ACTIONS
          ================================================== */}

          <section className="mt-7">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
                  Quick actions
                </p>

                <h2 className="mt-1 text-[17px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                  What do you need?
                </h2>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <QuickAction
                href="/deposit"
                icon="deposit"
                title="Deposit"
                description="Fund wallet"
                tone="navy"
              />

              <QuickAction
                href="/withdrawal"
                icon="withdraw"
                title="Withdraw"
                description="Cash out"
                tone="blue"
              />

              <QuickAction
                href="/tasks"
                icon="tasks"
                title="Earn"
                description="Complete tasks"
                tone="green"
              />

              <QuickAction
                href="/investments"
                icon="investment"
                title="Invest"
                description="Grow funds"
                tone="orange"
              />
            </div>
          </section>

          {/* ==================================================
              AVAILABLE BALANCE
          ================================================== */}

          <section className="mt-4">
            <Link
              href="/wallet"
              className="flex items-center justify-between rounded-2xl border border-[#dce4ec] bg-[#eaf0f6] px-4 py-4 transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1f3a] text-white">
                  <Icon name="wallet" size={17} />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#708196]">
                    Available to use
                  </p>

                  <p className="mt-1 text-sm font-black text-[#0b1f3a]">
                    {loading
                      ? "••••"
                      : balanceVisible
                        ? formatNaira(
                            availableBalance,
                          )
                        : "••••••"}
                  </p>
                </div>
              </div>

              <Icon
                name="chevron"
                size={17}
              />
            </Link>
          </section>

          {/* ==================================================
              RECENT ACTIVITY
          ================================================== */}

          <section className="mt-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
                  Activity
                </p>

                <h2 className="mt-1 text-[17px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                  Recent transactions
                </h2>
              </div>

              <Link
                href="/transactions"
                className="text-[10px] font-black text-[#285b8f]"
              >
                View all
              </Link>
            </div>

            <div className="mt-3 overflow-hidden rounded-[23px] border border-[#dfe5eb] bg-white shadow-[0_8px_30px_rgba(15,35,58,.05)]">
              {loading ? (
                <LoadingTransactions />
              ) : recentTransactions.length === 0 ? (
                <EmptyTransactions />
              ) : (
                <div className="divide-y divide-[#edf0f3]">
                  {recentTransactions.map(
                    (transaction) => (
                      <TransactionRow
                        key={transaction.id}
                        transaction={transaction}
                        balanceVisible={
                          balanceVisible
                        }
                      />
                    ),
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ==================================================
              ACCOUNT STATUS
          ================================================== */}

          <section className="mt-5">
            <Link
              href="/settings"
              className="flex items-center justify-between rounded-2xl border border-[#dce4ec] bg-white px-4 py-4 shadow-[0_6px_22px_rgba(15,35,58,.04)]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf3ee] text-[#26734a]">
                  <Icon
                    name="shield"
                    size={17}
                  />
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-[#8190a0]">
                    Account status
                  </p>

                  <p className="mt-1 text-xs font-black text-[#15304c]">
                    {user?.is_verified
                      ? "Verified & secure"
                      : "Active account"}
                  </p>
                </div>
              </div>

              <Icon
                name="chevron"
                size={16}
              />
            </Link>
          </section>

          {/* ==================================================
              REFRESH
          ================================================== */}

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="mx-auto mt-6 flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-black text-[#7b8b9d] disabled:opacity-50"
          >
            <Icon
              name="refresh"
              size={13}
            />

            {loading
              ? "Refreshing..."
              : "Refresh dashboard"}
          </button>

          {/* ==================================================
              LOGOUT
          ================================================== */}

          <button
            type="button"
            onClick={handleLogout}
            className="mx-auto mt-1 flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold text-[#a3adb8]"
          >
            <Icon
              name="logout"
              size={13}
            />

            Log out
          </button>
        </div>

        {/* ====================================================
            FLOATING HELP
        ==================================================== */}

        <Link
          href="/support"
          aria-label="Open PayNova support"
          className="fixed bottom-[88px] right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#0b1f3a] text-white shadow-[0_12px_30px_rgba(6,25,47,.28)] transition active:scale-95"
        >
          <Icon
            name="help"
            size={19}
          />
        </Link>

        {/* ====================================================
            FIXED BOTTOM NAV
        ==================================================== */}

        <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[620px] border-t border-[#dce3eb] bg-white/95 px-3 pb-[calc(env(safe-area-inset-bottom)+6px)] pt-2 backdrop-blur-xl">
          <div className="grid grid-cols-4">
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
      </div>
    </main>
  );
}

/* ============================================================
   BALANCE ITEM
============================================================ */

function BalanceItem({
  label,
  value,
  visible,
  loading,
}: {
  label: string;
  value: number;
  visible: boolean;
  loading: boolean;
}) {
  return (
    <div className="min-w-0 px-2 first:pl-0 last:pr-0">
      <p className="text-[8px] font-black uppercase tracking-[0.1em] text-[#9aa6b3]">
        {label}
      </p>

      <p className="mt-1 truncate text-[10px] font-black text-[#263b52]">
        {loading
          ? "••••"
          : visible
            ? formatNaira(value)
            : "••••••"}
      </p>
    </div>
  );
}

/* ============================================================
   QUICK ACTION
============================================================ */

function QuickAction({
  href,
  icon,
  title,
  description,
  tone,
}: {
  href: string;
  icon: IconName;
  title: string;
  description: string;
  tone: "navy" | "blue" | "green" | "orange";
}) {
  const tones = {
    navy: {
      icon: "bg-[#e9f0f7] text-[#173a60]",
      arrow: "text-[#7890a8]",
    },
    blue: {
      icon: "bg-[#eaf3fb] text-[#3176b5]",
      arrow: "text-[#6c9ac1]",
    },
    green: {
      icon: "bg-[#e9f5ef] text-[#31805a]",
      arrow: "text-[#6da386]",
    },
    orange: {
      icon: "bg-[#fff3e5] text-[#bc6f24]",
      arrow: "text-[#c79668]",
    },
  };

  const style = tones[tone];

  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-[22px] border border-[#dfe5eb] bg-white p-4 shadow-[0_6px_24px_rgba(15,35,58,.045)] transition active:scale-[0.985]"
    >
      <div className="flex items-start justify-between">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}
        >
          <Icon
            name={icon}
            size={18}
          />
        </span>

        <span
          className={style.arrow}
        >
          <Icon
            name="arrow"
            size={13}
          />
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-black tracking-[-0.025em] text-[#142b43]">
          {title}
        </p>

        <p className="mt-1 text-[9px] font-medium text-[#8a98a7]">
          {description}
        </p>
      </div>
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
  active,
}: {
  href: string;
  label: string;
  icon: IconName;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl transition ${
        active
          ? "text-[#0b1f3a]"
          : "text-[#9aa5b1]"
      }`}
    >
      <span
        className={`flex h-8 w-10 items-center justify-center rounded-xl ${
          active
            ? "bg-[#e8eef5]"
            : ""
        }`}
      >
        <Icon
          name={icon}
          size={18}
          strokeWidth={
            active ? 2.1 : 1.7
          }
        />
      </span>

      <span
        className={`text-[8px] font-black ${
          active
            ? "text-[#0b1f3a]"
            : "text-[#9aa5b1]"
        }`}
      >
        {label}
      </span>
    </Link>
  );
}

/* ============================================================
   TRANSACTION ROW
============================================================ */

function TransactionRow({
  transaction,
  balanceVisible,
}: {
  transaction: Transaction;
  balanceVisible: boolean;
}) {
  const amount = Number(transaction.amount);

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
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            positive
              ? "bg-[#eaf5ef] text-[#32825a]"
              : "bg-[#fceded] text-[#bd5b5b]"
          }`}
        >
          <Icon
            name={
              positive
                ? "deposit"
                : "withdraw"
            }
            size={16}
          />
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-black text-[#243a50]">
            {formatTransactionType(
              transaction.transaction_type,
            )}
          </p>

          <p className="mt-1 truncate text-[9px] text-[#9aa6b2]">
            {transaction.description ||
              transaction.status ||
              "Transaction"}
          </p>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p
          className={`text-xs font-black ${
            positive
              ? "text-[#287a51]"
              : "text-[#bb5a5a]"
          }`}
        >
          {positive ? "+" : "−"}

          {balanceVisible
            ? formatNaira(
                Math.abs(amount),
              )
            : "••••"}
        </p>

        {transaction.created_at && (
          <p className="mt-1 text-[8px] text-[#a6afb8]">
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
   EMPTY TRANSACTIONS
============================================================ */

function EmptyTransactions() {
  return (
    <div className="px-5 py-9 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf2f7] text-[#55708c]">
        <Icon
          name="transactions"
          size={20}
        />
      </div>

      <p className="mt-3 text-xs font-black text-[#243a50]">
        No activity yet
      </p>

      <p className="mx-auto mt-1.5 max-w-[250px] text-[9px] leading-4 text-[#99a5b1]">
        Deposits, withdrawals, task
        earnings and other wallet
        activity will appear here.
      </p>

      <Link
        href="/deposit"
        className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#0b1f3a] px-4 text-[9px] font-black text-white"
      >
        <Icon
          name="plus"
          size={12}
        />

        Make a deposit
      </Link>
    </div>
  );
}

/* ============================================================
   LOADING TRANSACTIONS
============================================================ */

function LoadingTransactions() {
  return (
    <div className="space-y-0 divide-y divide-[#edf0f3]">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex h-[72px] animate-pulse items-center gap-3 px-4"
        >
          <div className="h-10 w-10 rounded-xl bg-[#edf1f5]" />

          <div className="flex-1">
            <div className="h-2.5 w-28 rounded-full bg-[#edf1f5]" />

            <div className="mt-2 h-2 w-20 rounded-full bg-[#f1f3f6]" />
          </div>

          <div className="h-2.5 w-16 rounded-full bg-[#edf1f5]" />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   AUTH LOADING
============================================================ */

function DashboardLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050b14] px-5">
      <div className="text-center">
        <PayNovaLogo />

        <div className="relative mx-auto mt-9 flex h-10 w-10 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#5d88b4]/10" />

          <span className="relative h-8 w-8 animate-spin rounded-full border-2 border-white/[0.08] border-t-[#8db7e8]" />
        </div>

        <p className="mt-4 text-xs font-bold text-white/35">
          Securing your session...
        </p>
      </div>
    </main>
  );
}

/* ============================================================
   FORMATTERS
============================================================ */

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTransactionType(
  type: string,
) {
  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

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