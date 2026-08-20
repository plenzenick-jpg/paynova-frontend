"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import {
  getStoredUser,
  getAccessToken,
  clearAuthSession,
} from "@/lib/auth";

import PayNovaLogo from "@/components/brand/PayNovaLogo";
import InstallAppCard from "@/components/pwa/InstallAppCard";
import InstallAppButton from "@/components/pwa/InstallAppButton";
import CommunityPrompt from "@/components/community/CommunityPrompt";

import {
  getWallet,
  getTransactions,
  Wallet,
  Transaction,
} from "@/lib/api";

/*
 * ============================================================
 * DASHBOARD PAGE
 * ============================================================
 */

export default function DashboardPage() {
  return <DashboardContent />;
}

/*
 * ============================================================
 * DASHBOARD CONTENT
 * ============================================================
 */

function DashboardContent() {
  const router = useRouter();

  /*
   * ==========================================================
   * AUTHENTICATION STATE
   * ==========================================================
   */

  const [authChecking, setAuthChecking] =
    useState(true);

  const [user, setUser] =
    useState<ReturnType<typeof getStoredUser>>(null);

  /*
   * ==========================================================
   * DASHBOARD DATA
   * ==========================================================
   */

  const [wallet, setWallet] =
    useState<Wallet | null>(null);

  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  /*
   * ==========================================================
   * ACCOUNT MENU
   * ==========================================================
   */

  const [accountMenuOpen, setAccountMenuOpen] =
    useState(false);

  const accountMenuRef =
    useRef<HTMLDivElement | null>(null);

  /*
   * ==========================================================
   * AUTHENTICATION CHECK
   * ==========================================================
   *
   * This runs before dashboard data is requested.
   *
   * If there is no token or stored user:
   *
   * 1. Clear stale authentication data.
   * 2. Redirect to /login.
   *
   * The dashboard is not rendered until this check finishes.
   */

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

  /*
   * ==========================================================
   * SESSION MONITOR
   * ==========================================================
   *
   * Checks periodically whether the authentication session
   * still exists.
   */

  useEffect(() => {
    if (authChecking) {
      return;
    }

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

    return () => {
      window.clearInterval(interval);
    };
  }, [authChecking, router]);

  /*
   * ==========================================================
   * LOAD DASHBOARD DATA
   * ==========================================================
   */

  const loadDashboard = useCallback(
    async () => {
      const token = getAccessToken();

      if (!token) {
        clearAuthSession();
        router.replace("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [
          walletData,
          transactionData,
        ] = await Promise.all([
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

        const normalizedMessage =
          message.toLowerCase();

        const authenticationError =
          normalizedMessage.includes("401") ||
          normalizedMessage.includes(
            "unauthorized",
          ) ||
          normalizedMessage.includes(
            "authentication",
          ) ||
          normalizedMessage.includes(
            "token",
          ) &&
            normalizedMessage.includes(
              "expired",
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
    },
    [router],
  );

  /*
   * ==========================================================
   * INITIAL DASHBOARD LOAD
   * ==========================================================
   */

  useEffect(() => {
    if (authChecking) {
      return;
    }

    loadDashboard();
  }, [
    authChecking,
    loadDashboard,
  ]);

  /*
   * ==========================================================
   * ACCOUNT MENU — ESCAPE KEY
   * ==========================================================
   */

  useEffect(() => {
    if (!accountMenuOpen) {
      return;
    }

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

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [accountMenuOpen]);

  /*
   * ==========================================================
   * ACCOUNT MENU — CLICK OUTSIDE
   * ==========================================================
   */

  useEffect(() => {
    if (!accountMenuOpen) {
      return;
    }

    const handlePointerDown = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(
          target,
        )
      ) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handlePointerDown,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handlePointerDown,
      );
    };
  }, [accountMenuOpen]);

  /*
   * ==========================================================
   * LOGOUT
   * ==========================================================
   */

  function handleLogout() {
    setAccountMenuOpen(false);

    clearAuthSession();

    setUser(null);
    setWallet(null);
    setTransactions([]);

    router.replace("/login");
  }

  /*
   * ==========================================================
   * RETRY
   * ==========================================================
   */

  function handleRetry() {
    loadDashboard();
  }

  /*
   * ==========================================================
   * AUTHENTICATION LOADING SCREEN
   * ==========================================================
   *
   * Prevents the dashboard from briefly appearing before
   * the authentication check completes.
   */

  if (authChecking) {
    return <DashboardAuthLoading />;
  }

  /*
   * ==========================================================
   * USER INFORMATION
   * ==========================================================
   */

  const firstName =
    user?.first_name || "there";

  const userInitial =
    firstName
      .charAt(0)
      .toUpperCase();

  /*
   * ==========================================================
   * BALANCES
   * ==========================================================
   */

  const availableBalance =
    Number(
      wallet?.available_balance ?? 0,
    );

  const mainBalance =
    Number(
      wallet?.main_balance ?? 0,
    );

  const taskBalance =
    Number(
      wallet?.task_balance ?? 0,
    );

  const investmentBalance =
    Number(
      wallet?.investment_balance ?? 0,
    );

  const totalBalance =
    mainBalance +
    taskBalance +
    investmentBalance;

  /*
   * ==========================================================
   * RENDER
   * ==========================================================
   */

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0a1020]">

      {/* ====================================================
          COMMUNITY PROMPT
      ==================================================== */}

      <CommunityPrompt />

      {/* ====================================================
          HEADER
      ==================================================== */}

      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/90 backdrop-blur-xl">

        <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between px-5 sm:px-8">

          {/* BRAND */}

          <Link
            href="/dashboard"
            aria-label="PayNova dashboard"
            className="transition-opacity hover:opacity-90"
          >
            <PayNovaLogo
              size="md"
              showName
            />
          </Link>

          {/* HEADER ACTIONS */}

          <div className="flex items-center gap-2 sm:gap-3">

            {/* DESKTOP NOTIFICATIONS */}

            <Link
              href="/notifications"
              className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 sm:block"
            >
              Notifications
            </Link>

            {/* ACCOUNT MENU */}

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
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white shadow-sm transition hover:scale-105 hover:bg-[#635BFF] focus:outline-none focus:ring-4 focus:ring-[#635BFF]/15"
              >
                {userInitial}
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 top-12 z-50 w-[290px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-950/10"
                >

                  {/* USER INFORMATION */}

                  <div className="border-b border-gray-100 bg-gray-50/80 px-4 py-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-950 text-sm font-black text-white">
                        {userInitial}
                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-black text-gray-950">
                          {firstName}
                        </p>

                        <p className="mt-0.5 truncate text-xs font-medium text-gray-400">
                          {user?.email ||
                            "PayNova account"}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* MENU ITEMS */}

                  <div className="p-2">

                    <AccountMenuLink
                      href="/settings"
                      title="Account settings"
                      description="Manage your account"
                      icon="⚙"
                      onClick={() =>
                        setAccountMenuOpen(
                          false,
                        )
                      }
                    />

                    <AccountMenuLink
                      href="/notifications"
                      title="Notifications"
                      description="View account updates"
                      icon="◉"
                      onClick={() =>
                        setAccountMenuOpen(
                          false,
                        )
                      }
                    />

                  </div>

                  {/* LOGOUT */}

                  <div className="border-t border-gray-100 p-2">

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >

                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-sm">
                        ↪
                      </span>

                      <div>

                        <p>
                          Log out
                        </p>

                        <p className="mt-0.5 text-[11px] font-medium text-red-400">
                          Sign out of this account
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
          MAIN CONTENT
      ==================================================== */}

      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 lg:py-10">

        {/* ==================================================
            WELCOME
        ================================================== */}

        <section>

          <p className="text-sm font-semibold text-gray-400">
            Personal dashboard
          </p>

          <div className="mt-2 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

            <div className="min-w-0">

              <h1 className="text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                Welcome back, {firstName}.
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
                Manage your wallet, earnings,
                investments and financial activity
                from one place.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-3">

              <InstallAppButton />

              <Link
                href="/transactions"
                className="inline-flex w-fit items-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-black text-gray-700 shadow-sm transition hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:text-[#635BFF]"
              >
                View transactions

                <span className="ml-2">
                  →
                </span>
              </Link>

            </div>

          </div>

        </section>

        {/* ==================================================
            INSTALL APP CARD
        ================================================== */}

        <div className="mt-6">
          <InstallAppCard />
        </div>

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-start gap-3">

              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-black text-red-600">
                !
              </span>

              <span>
                {error}
              </span>

            </div>

            <button
              type="button"
              onClick={handleRetry}
              disabled={loading}
              className="w-fit shrink-0 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Retrying..."
                : "Retry"}
            </button>

          </div>
        )}

        {/* ==================================================
            BALANCE HERO
        ================================================== */}

        <section className="mt-8">

          <div className="relative overflow-hidden rounded-[28px] bg-gray-950 p-7 text-white shadow-xl shadow-gray-950/10 sm:p-9">

            {/* Decorative glow */}

            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#635BFF]/30 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

            <div className="relative">

              {/* HEADER */}

              <div className="flex items-center justify-between">

                <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/40">
                  Available balance
                </p>

                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-white/50">
                  NGN
                </span>

              </div>

              {/* MAIN BALANCE */}

              <div className="mt-3 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">

                <div>

                  <p className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">

                    {loading
                      ? "Loading..."
                      : formatNaira(
                          availableBalance,
                        )}

                  </p>

                  <p className="mt-2 text-xs font-medium text-white/40">
                    Funds currently available
                  </p>

                </div>

                {/* ACTIONS */}

                <div className="flex flex-wrap gap-3">

                  <Link
                    href="/deposit"
                    className="rounded-xl bg-white px-5 py-3 text-xs font-black text-gray-950 transition hover:-translate-y-0.5 hover:bg-gray-100"
                  >
                    Deposit
                  </Link>

                  <Link
                    href="/withdraw"
                    className="rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-xs font-black text-white transition hover:-translate-y-0.5 hover:bg-white/15"
                  >
                    Withdraw
                  </Link>

                </div>

              </div>

              {/* BALANCE SUMMARY */}

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">

                <HeroBalance
                  label="Main"
                  value={
                    loading
                      ? "..."
                      : formatNaira(
                          mainBalance,
                        )
                  }
                />

                <HeroBalance
                  label="Task earnings"
                  value={
                    loading
                      ? "..."
                      : formatNaira(
                          taskBalance,
                        )
                  }
                />

                <HeroBalance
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

        <section className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <BalanceCard
            title="Main balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    mainBalance,
                  )
            }
            detail="Primary wallet"
            href="/wallet"
          />

          <BalanceCard
            title="Task earnings"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    taskBalance,
                  )
            }
            detail="Money earned from tasks"
            href="/tasks"
          />

          <BalanceCard
            title="Investment"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    investmentBalance,
                  )
            }
            detail="Investment balance"
            href="/investments"
          />

          <BalanceCard
            title="Total balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    totalBalance,
                  )
            }
            detail="Across PayNova balances"
            href="/wallet"
          />

        </section>

        {/* ==================================================
            LOWER CONTENT
        ================================================== */}

        <section className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">

          {/* =================================================
              RECENT ACTIVITY
          ================================================= */}

          <div className="rounded-[26px] border border-gray-200 bg-white p-6">

            <div className="flex items-center justify-between gap-4">

              <div>

                <h2 className="text-lg font-black">
                  Recent activity
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Your latest wallet transactions.
                </p>

              </div>

              <Link
                href="/transactions"
                className="shrink-0 text-xs font-bold text-[#635BFF] transition hover:text-[#5148df]"
              >
                View all →
              </Link>

            </div>

            <div className="mt-6">

              {loading ? (
                <LoadingTransactions />
              ) : transactions.length === 0 ? (
                <EmptyTransactions />
              ) : (
                <div className="space-y-3">

                  {transactions
                    .slice(0, 5)
                    .map(
                      (transaction) => (
                        <TransactionRow
                          key={
                            transaction.id
                          }
                          transaction={
                            transaction
                          }
                        />
                      ),
                    )}

                </div>
              )}

            </div>

          </div>

          {/* =================================================
              QUICK ACTIONS
          ================================================= */}

          <div className="rounded-[26px] border border-gray-200 bg-white p-6">

            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#635BFF]">
              Quick actions
            </p>

            <div className="mt-5 space-y-3">

              <QuickAction
                href="/deposit"
                title="Deposit funds"
                description="Add money to your wallet"
                icon="＋"
              />

              <QuickAction
                href="/tasks"
                title="Task Wallet"
                description="Find opportunities to earn"
                icon="✓"
              />

              <QuickAction
                href="/investments"
                title="Investments"
                description="Explore available plans"
                icon="↗"
              />

              <QuickAction
                href="/withdraw"
                title="Withdraw funds"
                description="Send money to your bank"
                icon="₦"
              />

            </div>

          </div>

        </section>

        {/* ==================================================
            FOOTER NAVIGATION
        ================================================== */}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">

          <NavigationCard
            href="/wallet"
            title="Wallet"
            description="Manage your PayNova balances"
            icon="◈"
          />

          <NavigationCard
            href="/investments"
            title="Investments"
            description="Track your active investments"
            icon="↗"
          />

          <NavigationCard
            href="/settings"
            title="Settings"
            description="Manage your account preferences"
            icon="⚙"
          />

        </section>

      </div>

    </main>
  );
}

/*
 * ============================================================
 * AUTHENTICATION LOADING
 * ============================================================
 */

function DashboardAuthLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f9fc] px-5">

      <div className="flex flex-col items-center text-center">

        <PayNovaLogo
          size="lg"
          showName
        />

        <div className="mt-8 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#635BFF]" />

        <p className="mt-4 text-sm font-bold text-gray-500">
          Securing your session...
        </p>

      </div>

    </main>
  );
}

/*
 * ============================================================
 * HERO BALANCE
 * ============================================================
 */

function HeroBalance({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>

      <p className="text-[10px] font-bold uppercase tracking-wider text-white/30">
        {label}
      </p>

      <p className="mt-1 text-sm font-black text-white/80">
        {value}
      </p>

    </div>
  );
}

/*
 * ============================================================
 * BALANCE CARD
 * ============================================================
 */

function BalanceCard({
  title,
  value,
  detail,
  href,
}: {
  title: string;
  value: string;
  detail: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-[22px] border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#635BFF]/20 hover:shadow-lg hover:shadow-gray-200/40"
    >

      <div className="flex items-start justify-between">

        <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {title}
        </p>

        <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
          →
        </span>

      </div>

      <p className="mt-3 text-2xl font-black tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-gray-400">
        {detail}
      </p>

    </Link>
  );
}

/*
 * ============================================================
 * ACCOUNT MENU LINK
 * ============================================================
 */

function AccountMenuLink({
  href,
  title,
  description,
  icon,
  onClick,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50 hover:text-gray-950"
    >

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm">
        {icon}
      </span>

      <div className="min-w-0">

        <p>
          {title}
        </p>

        <p className="mt-0.5 text-[11px] font-medium text-gray-400">
          {description}
        </p>

      </div>

    </Link>
  );
}

/*
 * ============================================================
 * TRANSACTION ROW
 * ============================================================
 */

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
    <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 p-4 transition hover:border-gray-200 hover:bg-white">

      <div className="flex min-w-0 items-center gap-3">

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
            positive
              ? "bg-emerald-50 text-emerald-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {positive ? "+" : "−"}
        </div>

        <div className="min-w-0">

          <p className="truncate text-sm font-black text-gray-900">
            {formatTransactionType(
              transaction.transaction_type,
            )}
          </p>

          <p className="mt-1 truncate text-xs text-gray-400">
            {transaction.description ||
              transaction.status}
          </p>

        </div>

      </div>

      <p
        className={`ml-4 shrink-0 text-sm font-black ${
          positive
            ? "text-emerald-600"
            : "text-red-600"
        }`}
      >
        {positive ? "+" : "−"}

        {formatNaira(
          Math.abs(amount),
        )}
      </p>

    </div>
  );
}

/*
 * ============================================================
 * LOADING TRANSACTIONS
 * ============================================================
 */

function LoadingTransactions() {
  return (
    <div className="space-y-3">

      {[1, 2, 3].map(
        (item) => (
          <div
            key={item}
            className="h-[72px] animate-pulse rounded-2xl bg-gray-100"
          />
        ),
      )}

    </div>
  );
}

/*
 * ============================================================
 * EMPTY TRANSACTIONS
 * ============================================================
 */

function EmptyTransactions() {
  return (
    <div className="flex min-h-[220px] items-center justify-center">

      <div className="text-center">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-xl font-black text-gray-400">
          ₦
        </div>

        <p className="mt-4 text-sm font-bold text-gray-700">
          No transactions yet
        </p>

        <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">
          Your deposits, withdrawals,
          earnings and other wallet
          activity will appear here.
        </p>

        <Link
          href="/deposit"
          className="mt-5 inline-flex rounded-xl bg-gray-950 px-4 py-2.5 text-xs font-black text-white transition hover:bg-gray-800"
        >
          Make your first deposit
        </Link>

      </div>

    </div>
  );
}

/*
 * ============================================================
 * QUICK ACTION
 * ============================================================
 */

function QuickAction({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="group flex w-full items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#635BFF]/20 hover:bg-white hover:shadow-sm"
    >

      <div className="flex min-w-0 items-center gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-[#635BFF] shadow-sm transition group-hover:bg-[#635BFF] group-hover:text-white">
          {icon}
        </div>

        <div className="min-w-0">

          <p className="truncate text-sm font-black text-gray-900">
            {title}
          </p>

          <p className="mt-1 truncate text-xs text-gray-400">
            {description}
          </p>

        </div>

      </div>

      <span className="ml-3 text-lg text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
        →
      </span>

    </Link>
  );
}

/*
 * ============================================================
 * NAVIGATION CARD
 * ============================================================
 */

function NavigationCard({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-[22px] border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#635BFF]/20 hover:shadow-lg hover:shadow-gray-200/40"
    >

      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-sm font-black text-white transition group-hover:bg-[#635BFF]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">

        <p className="text-sm font-black text-gray-900">
          {title}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          {description}
        </p>

      </div>

      <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
        →
      </span>

    </Link>
  );
}

/*
 * ============================================================
 * FORMAT NAIRA
 * ============================================================
 */

function formatNaira(
  amount: number,
) {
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

/*
 * ============================================================
 * FORMAT TRANSACTION TYPE
 * ============================================================
 */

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