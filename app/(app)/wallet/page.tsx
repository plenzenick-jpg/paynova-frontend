"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronRight,
  CircleCheck,
  Clock3,
  History,
  Landmark,
  PiggyBank,
  Wallet as WalletIcon,
  XCircle,
} from "lucide-react";

import {
  getWallet,
  getWalletDashboard,
  type Wallet,
  type WalletDashboard,
} from "@/lib/api";

function formatNaira(value: unknown): string {
  const amount = Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function toNumber(value: unknown): number {
  const amount = Number(value);

  return Number.isFinite(amount) ? amount : 0;
}

function LoadingBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-gray-100 ${className}`}
    />
  );
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [dashboard, setDashboard] =
    useState<WalletDashboard | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadWallet() {
    try {
      setLoading(true);
      setError("");

      const [walletData, dashboardData] =
        await Promise.all([
          getWallet(),
          getWalletDashboard(),
        ]);

      setWallet(walletData);
      setDashboard(dashboardData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your wallet.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [walletData, dashboardData] =
          await Promise.all([
            getWallet(),
            getWalletDashboard(),
          ]);

        if (!mounted) return;

        setWallet(walletData);
        setDashboard(dashboardData);
      } catch (err) {
        if (!mounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your wallet.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  const mainBalance = toNumber(
    wallet?.main_balance,
  );

  const taskBalance = toNumber(
    wallet?.task_balance,
  );

  const investmentBalance = toNumber(
    wallet?.investment_balance,
  );

  const availableBalance = toNumber(
    wallet?.available_balance,
  );

  const calculatedTotal =
    mainBalance +
    taskBalance +
    investmentBalance;

  const totalBalance = useMemo(() => {
    if (
      dashboard?.total_balance !== undefined &&
      dashboard?.total_balance !== null
    ) {
      return toNumber(dashboard.total_balance);
    }

    return calculatedTotal;
  }, [
    dashboard?.total_balance,
    calculatedTotal,
  ]);

  const pendingDeposits = toNumber(
    dashboard?.pending_deposits,
  );

  const pendingWithdrawals = toNumber(
    dashboard?.pending_withdrawals,
  );

  return (
    <main className="min-h-screen bg-[#f5f7fa] text-[#111827]">
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pt-9">

        {/* =====================================================
            PAGE HEADER
        ====================================================== */}

        <header className="mb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#2563eb]" />

                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#2563eb]">
                  PayNova Wallet
                </span>
              </div>

              <h1 className="text-[28px] font-black tracking-[-0.05em] text-[#111827] sm:text-[34px]">
                Your wallet
              </h1>

              <p className="mt-1.5 max-w-xl text-sm leading-6 text-gray-500">
                Manage your PayNova funds, deposits,
                withdrawals and wallet activity.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Link
                href="/deposit"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0b1f3a] px-4 text-xs font-extrabold text-white shadow-lg shadow-[#0b1f3a]/10 transition hover:bg-[#102b50] active:scale-[0.98]"
              >
                <ArrowDownToLine
                  size={15}
                  strokeWidth={2.3}
                />
                Deposit
              </Link>

              <Link
                href="/withdrawal"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-extrabold text-[#0b1f3a] transition hover:border-blue-200 hover:bg-blue-50 active:scale-[0.98]"
              >
                <ArrowUpFromLine
                  size={15}
                  strokeWidth={2.3}
                />
                Withdraw
              </Link>
            </div>
          </div>
        </header>

        {/* =====================================================
            ERROR
        ====================================================== */}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <XCircle size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-red-800">
                  Unable to load wallet
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={loadWallet}
                  className="mt-3 text-xs font-extrabold text-red-700 underline underline-offset-2"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================
            MAIN BALANCE
        ====================================================== */}

        <section className="relative overflow-hidden rounded-[28px] bg-[#0b1f3a] shadow-[0_20px_50px_rgba(11,31,58,0.16)]">
          {/* Decorative shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/[0.06]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full bg-blue-500/[0.12] blur-3xl"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-blue-400/[0.08] blur-3xl"
          />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="flex items-start justify-between gap-5">
              <div>
                <div className="flex items-center gap-2">
                  <WalletIcon
                    size={15}
                    className="text-blue-300"
                  />

                  <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-blue-200/70">
                    Total wallet balance
                  </p>
                </div>

                <p className="mt-1 text-xs text-white/40">
                  Across your PayNova balances
                </p>
              </div>

              <div className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-300" />

                <span className="text-[10px] font-black tracking-wide text-white/60">
                  NGN
                </span>
              </div>
            </div>

            {loading ? (
              <LoadingBlock className="mt-6 h-12 w-64 bg-white/10 sm:h-14" />
            ) : (
              <p className="mt-6 break-words text-[34px] font-black tracking-[-0.055em] text-white sm:text-[48px]">
                {formatNaira(totalBalance)}
              </p>
            )}

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/deposit"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-extrabold text-[#0b1f3a] transition hover:bg-blue-50 active:scale-[0.98]"
              >
                <ArrowDownToLine size={15} />
                Add money
              </Link>

              <Link
                href="/transactions"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-5 text-xs font-extrabold text-white transition hover:bg-white/10 active:scale-[0.98]"
              >
                <History size={15} />
                Transactions
              </Link>
            </div>
          </div>
        </section>

        {/* =====================================================
            BALANCE BREAKDOWN CARDS
        ====================================================== */}

        <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <WalletBalanceCard
            label="Main balance"
            value={mainBalance}
            description="Primary wallet funds"
            icon={<WalletIcon size={18} />}
            tone="navy"
            loading={loading}
          />

          <WalletBalanceCard
            label="Task earnings"
            value={taskBalance}
            description="Money earned from tasks"
            icon={<CircleCheck size={18} />}
            tone="green"
            loading={loading}
          />

          <WalletBalanceCard
            label="Investment balance"
            value={investmentBalance}
            description="Funds connected to investments"
            icon={<TrendingIcon />}
            tone="blue"
            loading={loading}
          />

          <WalletBalanceCard
            label="Available balance"
            value={availableBalance}
            description="Currently available to use"
            icon={<PiggyBank size={18} />}
            tone="amber"
            loading={loading}
          />
        </section>

        {/* =====================================================
            QUICK ACTIONS + STATUS
        ====================================================== */}

        <section className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">

          {/* QUICK ACTIONS */}

          <div className="rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#2563eb]">
                Quick actions
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#0b1f3a]">
                Manage your money
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Everything you need to move and manage
                your funds.
              </p>
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <QuickAction
                href="/deposit"
                icon={<ArrowDownToLine size={19} />}
                title="Deposit"
                description="Add money to your wallet"
                tone="blue"
              />

              <QuickAction
                href="/withdrawal"
                icon={<ArrowUpFromLine size={19} />}
                title="Withdraw"
                description="Request a withdrawal"
                tone="navy"
              />

              <QuickAction
                href="/transactions"
                icon={<History size={19} />}
                title="Transactions"
                description="Review your wallet activity"
                tone="purple"
              />

              <QuickAction
                href="/investments"
                icon={<TrendingIcon />}
                title="Invest"
                description="Explore investment plans"
                tone="green"
              />
            </div>
          </div>

          {/* ACCOUNT STATUS */}

          <div className="rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#2563eb]">
              Wallet overview
            </p>

            <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#0b1f3a]">
              Account status
            </h2>

            <div className="mt-4">
              <StatusRow
                label="Wallet"
                value="Active"
                icon={<CircleCheck size={15} />}
                tone="success"
              />

              <StatusRow
                label="Pending deposits"
                value={String(pendingDeposits)}
                icon={<Clock3 size={15} />}
                tone={
                  pendingDeposits > 0
                    ? "warning"
                    : "success"
                }
              />

              <StatusRow
                label="Pending withdrawals"
                value={String(pendingWithdrawals)}
                icon={<Clock3 size={15} />}
                tone={
                  pendingWithdrawals > 0
                    ? "warning"
                    : "success"
                }
              />
            </div>

            <Link
              href="/transactions"
              className="mt-5 flex min-h-11 items-center justify-between rounded-xl bg-[#0b1f3a] px-4 text-xs font-extrabold text-white transition hover:bg-[#102b50] active:scale-[0.99]"
            >
              <span>View wallet activity</span>

              <ChevronRight size={16} />
            </Link>
          </div>
        </section>

        {/* =====================================================
            WALLET BREAKDOWN
        ====================================================== */}

        <section className="mt-4 rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#2563eb]">
                Wallet breakdown
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#0b1f3a]">
                Where your money sits
              </h2>
            </div>

            <Link
              href="/transactions"
              className="text-xs font-extrabold text-[#2563eb] hover:text-blue-700"
            >
              See activity →
            </Link>
          </div>

          <div className="mt-6 space-y-5">
            <BreakdownRow
              label="Main balance"
              amount={mainBalance}
              total={totalBalance}
            />

            <BreakdownRow
              label="Task earnings"
              amount={taskBalance}
              total={totalBalance}
            />

            <BreakdownRow
              label="Investment balance"
              amount={investmentBalance}
              total={totalBalance}
            />
          </div>
        </section>

        {/* =====================================================
            MOBILE SPACING
        ====================================================== */}

        <div className="h-6 lg:hidden" />
      </div>
    </main>
  );
}

/* =============================================================
   BALANCE CARD
============================================================= */

function WalletBalanceCard({
  label,
  value,
  description,
  icon,
  tone,
  loading,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  tone: "navy" | "green" | "blue" | "amber";
  loading: boolean;
}) {
  const toneClasses = {
    navy: "bg-[#edf2f8] text-[#0b1f3a]",
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="min-w-0 rounded-[21px] border border-gray-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </p>

          {loading ? (
            <LoadingBlock className="mt-3 h-7 w-32" />
          ) : (
            <p className="mt-2 break-words text-xl font-black tracking-[-0.04em] text-[#0b1f3a] sm:text-2xl">
              {formatNaira(value)}
            </p>
          )}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-2 text-xs leading-5 text-gray-400">
        {description}
      </p>
    </div>
  );
}

/* =============================================================
   QUICK ACTION
============================================================= */

function QuickAction({
  href,
  icon,
  title,
  description,
  tone,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  tone: "blue" | "navy" | "purple" | "green";
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 group-hover:bg-blue-600",
    navy: "bg-[#edf2f8] text-[#0b1f3a] group-hover:bg-[#0b1f3a]",
    purple:
      "bg-purple-50 text-purple-700 group-hover:bg-purple-600",
    green:
      "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600",
  };

  return (
    <Link
      href={href}
      className="group flex min-h-[78px] items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50/70 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/40 active:scale-[0.99]"
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition group-hover:text-white ${tones[tone]}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-gray-900">
          {title}
        </p>

        <p className="mt-0.5 text-[11px] leading-4 text-gray-400">
          {description}
        </p>
      </div>

      <ChevronRight
        size={16}
        className="shrink-0 text-gray-300 transition group-hover:text-blue-600"
      />
    </Link>
  );
}

/* =============================================================
   STATUS ROW
============================================================= */

function StatusRow({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "success" | "warning";
}) {
  const success = tone === "success";

  return (
    <div className="flex min-h-[58px] items-center justify-between gap-3 border-b border-gray-100 last:border-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            success
              ? "bg-emerald-50 text-emerald-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          {icon}
        </div>

        <span className="truncate text-sm font-semibold text-gray-600">
          {label}
        </span>
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black ${
          success
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-700"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/* =============================================================
   BREAKDOWN ROW
============================================================= */

function BreakdownRow({
  label,
  amount,
  total,
}: {
  label: string;
  amount: number;
  total: number;
}) {
  const percentage =
    total > 0
      ? Math.min(
          100,
          Math.max(0, (amount / total) * 100),
        )
      : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-bold text-gray-600">
          {label}
        </span>

        <span className="shrink-0 text-xs font-black text-[#0b1f3a]">
          {formatNaira(amount)}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-[#2563eb] transition-all duration-500"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

/* =============================================================
   SMALL INVESTMENT ICON
============================================================= */

function TrendingIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 17l6-6 4 4 7-8" />
      <path d="M14 7h6v6" />
    </svg>
  );
}