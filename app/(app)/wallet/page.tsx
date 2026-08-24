
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronRight,
  CircleCheck,
  Clock3,
  History,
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

/* ============================================================
   HELPERS
============================================================ */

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

/* ============================================================
   LOADING
============================================================ */

function LoadingBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-[#edf1f5] ${className}`}
    />
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);

  const [dashboard, setDashboard] =
    useState<WalletDashboard | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [balanceVisible, setBalanceVisible] =
    useState(true);

  const loadWallet = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        walletData,
        dashboardData,
      ] = await Promise.all([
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
  }, []);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [
          walletData,
          dashboardData,
        ] = await Promise.all([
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

  /* ==========================================================
     BALANCES
  ========================================================== */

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
      return toNumber(
        dashboard.total_balance,
      );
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
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      {/* ======================================================
          DASHBOARD-STYLE ATMOSPHERE
      ====================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute left-[-100px] top-[-120px] h-[300px] w-[300px] rounded-full bg-[#12365e]/[0.07] blur-[110px]" />

        <div className="absolute right-[-120px] top-[35%] h-[300px] w-[300px] rounded-full bg-[#102d50]/[0.04] blur-[120px]" />

        <div className="absolute inset-0 opacity-[0.018] [background-image:linear-gradient(rgba(15,35,58,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(15,35,58,0.8)_1px,transparent_1px)] [background-size:42px_42px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[620px] px-4 pb-[118px] pt-5 sm:px-5">
        {/* ====================================================
            INTRO
        ==================================================== */}

        <section>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
            PayNova Wallet
          </p>

          <h1 className="mt-1 text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a]">
            Your wallet
          </h1>

          <p className="mt-2 max-w-xl text-[11px] leading-5 text-[#8795a4]">
            Manage your balances, fund your wallet,
            withdraw money and review your wallet activity.
          </p>
        </section>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-[20px] border border-red-200 bg-red-50 p-4 shadow-[0_7px_25px_rgba(180,40,40,.04)]"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <XCircle size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-800">
                  Unable to load wallet
                </p>

                <p className="mt-1 break-words text-[10px] leading-5 text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => void loadWallet()}
                  disabled={loading}
                  className="mt-3 inline-flex min-h-9 items-center rounded-xl bg-red-100 px-3.5 text-[9px] font-black text-red-700 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            MAIN BALANCE CARD
        ==================================================== */}

        <section className="mt-6">
          <div className="relative overflow-hidden rounded-[28px] bg-[#0b1f3a] p-5 shadow-[0_18px_55px_rgba(11,31,58,.16)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/[0.05]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 top-[-20px] h-40 w-40 rounded-full bg-blue-500/[0.10] blur-3xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-blue-400/[0.07] blur-3xl"
            />

            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <WalletIcon
                      size={14}
                      className="text-blue-300"
                    />

                    <p className="text-[9px] font-black uppercase tracking-[0.17em] text-blue-200/75">
                      Total wallet balance
                    </p>
                  </div>

                  <p className="mt-1 text-[10px] font-semibold text-white/35">
                    Across your PayNova balances
                  </p>
                </div>

                <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[8px] font-black tracking-wide text-white/60">
                  NGN
                </span>
              </div>

              <div className="mt-6 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  {loading ? (
                    <LoadingBlock className="h-11 w-52 max-w-full bg-white/10" />
                  ) : (
                    <p className="break-words text-[34px] font-black tracking-[-0.06em] text-white">
                      {balanceVisible
                        ? formatNaira(totalBalance)
                        : "••••••••"}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setBalanceVisible(
                      (value) => !value,
                    )
                  }
                  className="flex h-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] px-3 text-[9px] font-black text-white/60 transition hover:bg-white/10"
                  aria-label={
                    balanceVisible
                      ? "Hide balances"
                      : "Show balances"
                  }
                >
                  {balanceVisible
                    ? "Hide"
                    : "Show"}
                </button>
              </div>

              <div className="mt-6 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-4">
                <WalletMiniBalance
                  label="Main"
                  value={mainBalance}
                  loading={loading}
                  visible={balanceVisible}
                />

                <WalletMiniBalance
                  label="Tasks"
                  value={taskBalance}
                  loading={loading}
                  visible={balanceVisible}
                />

                <WalletMiniBalance
                  label="Invest"
                  value={investmentBalance}
                  loading={loading}
                  visible={balanceVisible}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <Link
                  href="/deposit"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-[10px] font-black text-[#0b1f3a] transition hover:bg-blue-50 active:scale-[0.98]"
                >
                  <ArrowDownToLine size={14} />
                  Add money
                </Link>

                <Link
                  href="/withdrawal"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 text-[10px] font-black text-white transition hover:bg-white/10 active:scale-[0.98]"
                >
                  <ArrowUpFromLine size={14} />
                  Withdraw
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================
            BALANCE CARDS
        ==================================================== */}

        <section className="mt-4 grid grid-cols-2 gap-3">
          <BalanceCard
            label="Main balance"
            value={mainBalance}
            description="Primary wallet funds"
            icon={<WalletIcon size={17} />}
            tone="navy"
            loading={loading}
            visible={balanceVisible}
          />

          <BalanceCard
            label="Task earnings"
            value={taskBalance}
            description="Money earned from tasks"
            icon={<CircleCheck size={17} />}
            tone="green"
            loading={loading}
            visible={balanceVisible}
          />

          <BalanceCard
            label="Investment"
            value={investmentBalance}
            description="Funds connected to investments"
            icon={<TrendingIcon />}
            tone="blue"
            loading={loading}
            visible={balanceVisible}
          />

          <BalanceCard
            label="Available"
            value={availableBalance}
            description="Currently ready to use"
            icon={<PiggyBank size={17} />}
            tone="amber"
            loading={loading}
            visible={balanceVisible}
          />
        </section>

        {/* ====================================================
            QUICK ACTIONS
        ==================================================== */}

        <section className="mt-7">
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
            Quick actions
          </p>

          <h2 className="mt-1 text-[18px] font-black tracking-[-0.035em] text-[#0b1f3a]">
            Manage your money
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <QuickAction
              href="/deposit"
              title="Deposit"
              description="Add money to wallet"
              icon={<ArrowDownToLine size={18} />}
              tone="blue"
            />

            <QuickAction
              href="/withdrawal"
              title="Withdraw"
              description="Cash out your funds"
              icon={<ArrowUpFromLine size={18} />}
              tone="navy"
            />

            <QuickAction
              href="/transactions"
              title="Transactions"
              description="Review wallet activity"
              icon={<History size={18} />}
              tone="purple"
            />

            <QuickAction
              href="/investments"
              title="Invest"
              description="Put your funds to work"
              icon={<TrendingIcon />}
              tone="green"
            />
          </div>
        </section>

        {/* ====================================================
            AVAILABLE BALANCE
        ==================================================== */}

        <section className="mt-4">
          <Link
            href="/wallet"
            className="flex items-center justify-between rounded-[22px] border border-[#dce4ec] bg-[#eaf0f6] px-4 py-4 shadow-[0_7px_24px_rgba(15,35,58,.04)] transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1f3a] text-white">
                <WalletIcon size={17} />
              </div>

              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#708196]">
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

            <ChevronRight
              size={17}
              className="text-[#617387]"
            />
          </Link>
        </section>

        {/* ====================================================
            WALLET STATUS
        ==================================================== */}

        <section className="mt-7">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
                Wallet overview
              </p>

              <h2 className="mt-1 text-[18px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                Activity status
              </h2>
            </div>

            <Link
              href="/transactions"
              className="text-[10px] font-black text-[#285b8f]"
            >
              View all
            </Link>
          </div>

          <div className="mt-3 overflow-hidden rounded-[23px] border border-[#dfe5eb] bg-white shadow-[0_8px_28px_rgba(15,35,58,.045)]">
            <StatusRow
              label="Wallet"
              value="Active"
              tone="success"
              icon={<CircleCheck size={15} />}
            />

            <StatusRow
              label="Pending deposits"
              value={String(pendingDeposits)}
              tone={
                pendingDeposits > 0
                  ? "warning"
                  : "success"
              }
              icon={<Clock3 size={15} />}
            />

            <StatusRow
              label="Pending withdrawals"
              value={String(pendingWithdrawals)}
              tone={
                pendingWithdrawals > 0
                  ? "warning"
                  : "success"
              }
              icon={<Clock3 size={15} />}
            />

            <Link
              href="/transactions"
              className="flex min-h-11 items-center justify-between bg-[#f8fafc] px-4 text-[10px] font-black text-[#285b8f] transition hover:bg-[#f2f6fa]"
            >
              <span>Review wallet activity</span>

              <ChevronRight size={15} />
            </Link>
          </div>
        </section>

        {/* ====================================================
            WALLET BREAKDOWN
        ==================================================== */}

        <section className="mt-5 rounded-[24px] border border-[#dfe5eb] bg-white p-5 shadow-[0_8px_28px_rgba(15,35,58,.04)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
                Wallet breakdown
              </p>

              <h2 className="mt-1 text-[17px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                Where your money sits
              </h2>
            </div>

            <span className="rounded-full bg-[#eef3f8] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-wide text-[#718399]">
              NGN
            </span>
          </div>

          <div className="mt-6 space-y-5">
            <BreakdownRow
              label="Main balance"
              amount={mainBalance}
              total={totalBalance}
              visible={balanceVisible}
            />

            <BreakdownRow
              label="Task earnings"
              amount={taskBalance}
              total={totalBalance}
              visible={balanceVisible}
            />

            <BreakdownRow
              label="Investment balance"
              amount={investmentBalance}
              total={totalBalance}
              visible={balanceVisible}
            />
          </div>
        </section>

        {/* ====================================================
            SECURITY NOTE
        ==================================================== */}

        <section className="mt-5 rounded-[22px] border border-[#dce4ec] bg-white p-4 shadow-[0_7px_24px_rgba(15,35,58,.035)]">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
              <CircleCheck size={15} />
            </div>

            <div>
              <p className="text-[10px] font-black text-[#42566c]">
                Wallet ready
              </p>

              <p className="mt-1 text-[9px] leading-5 text-[#9aa6b2]">
                Your PayNova balances are separated by purpose,
                making it easier to track funds for spending,
                tasks and investments.
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================
            REFRESH
        ==================================================== */}

        <button
          type="button"
          onClick={() => void loadWallet()}
          disabled={loading}
          className="mx-auto mt-5 flex min-h-10 items-center gap-2 rounded-full px-4 text-[9px] font-black text-[#7b8b9d] transition hover:bg-white hover:text-[#285b8f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshIcon
            spinning={loading}
          />

          {loading
            ? "Refreshing..."
            : "Refresh wallet"}
        </button>
      </div>
    </main>
  );
}

/* ============================================================
   MINI BALANCE
============================================================ */

function WalletMiniBalance({
  label,
  value,
  loading,
  visible,
}: {
  label: string;
  value: number;
  loading: boolean;
  visible: boolean;
}) {
  return (
    <div className="min-w-0 px-2 first:pl-0 last:pr-0">
      <p className="text-[8px] font-black uppercase tracking-[0.1em] text-white/35">
        {label}
      </p>

      <p className="mt-1 truncate text-[10px] font-black text-white/75">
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
   BALANCE CARD
============================================================ */

function BalanceCard({
  label,
  value,
  description,
  icon,
  tone,
  loading,
  visible,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  tone: "navy" | "green" | "blue" | "amber";
  loading: boolean;
  visible: boolean;
}) {
  const tones = {
    navy: "bg-[#e9f0f7] text-[#173a60]",
    green: "bg-[#e9f5ef] text-[#31805a]",
    blue: "bg-[#eaf3fb] text-[#3176b5]",
    amber: "bg-[#fff3e5] text-[#bc6f24]",
  };

  return (
    <div className="min-w-0 rounded-[21px] border border-[#dfe5eb] bg-white p-4 shadow-[0_7px_25px_rgba(15,35,58,.04)] transition duration-200 active:scale-[0.995]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[8px] font-black uppercase tracking-[0.12em] text-[#94a0ad]">
            {label}
          </p>

          {loading ? (
            <LoadingBlock className="mt-3 h-6 w-28" />
          ) : (
            <p className="mt-2 break-words text-[17px] font-black tracking-[-0.04em] text-[#0b1f3a]">
              {visible
                ? formatNaira(value)
                : "••••••"}
            </p>
          )}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-2 text-[9px] leading-4 text-[#9aa6b2]">
        {description}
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
  icon: React.ReactNode;
  title: string;
  description: string;
  tone: "blue" | "navy" | "purple" | "green";
}) {
  const tones = {
    blue: "bg-[#eaf3fb] text-[#3176b5]",
    navy: "bg-[#e9f0f7] text-[#173a60]",
    purple: "bg-[#f0edfb] text-[#705fb0]",
    green: "bg-[#e9f5ef] text-[#31805a]",
  };

  return (
    <Link
      href={href}
      className="group flex min-h-[86px] items-center gap-3 rounded-[22px] border border-[#dfe5eb] bg-white p-3.5 shadow-[0_7px_25px_rgba(15,35,58,.04)] transition duration-200 active:scale-[0.985]"
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-black tracking-[-0.025em] text-[#142b43]">
          {title}
        </p>

        <p className="mt-1 text-[9px] leading-4 text-[#8a98a7]">
          {description}
        </p>
      </div>

      <ChevronRight
        size={15}
        className="shrink-0 text-[#b0bac4] transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}

/* ============================================================
   STATUS ROW
============================================================ */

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
    <div className="flex min-h-[58px] items-center justify-between gap-3 border-b border-[#edf0f3] px-4 last:border-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            success
              ? "bg-[#eaf5ef] text-[#31805a]"
              : "bg-[#fff4e8] text-[#b96b25]"
          }`}
        >
          {icon}
        </div>

        <span className="truncate text-[11px] font-semibold text-[#607389]">
          {label}
        </span>
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-black ${
          success
            ? "bg-[#eaf5ef] text-[#31805a]"
            : "bg-[#fff4e8] text-[#b96b25]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   BREAKDOWN
============================================================ */

function BreakdownRow({
  label,
  amount,
  total,
  visible,
}: {
  label: string;
  amount: number;
  total: number;
  visible: boolean;
}) {
  const percentage =
    total > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (amount / total) * 100,
          ),
        )
      : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-[10px] font-bold text-[#65778a]">
          {label}
        </span>

        <span className="shrink-0 text-[10px] font-black text-[#0b1f3a]">
          {visible
            ? formatNaira(amount)
            : "••••••"}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[#edf1f5]">
        <div
          className="h-full rounded-full bg-[#285b8f] transition-all duration-500"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   TRENDING ICON
============================================================ */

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

/* ============================================================
   REFRESH ICON
============================================================ */

function RefreshIcon({
  spinning,
}: {
  spinning: boolean;
}) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={spinning ? "animate-spin" : ""}
      aria-hidden="true"
    >
      <path d="M20 11a8 8 0 0 0-14.7-4L3 10" />
      <path d="M3 5v5h5" />
      <path d="M4 13a8 8 0 0 0 14.7 4L21 14" />
      <path d="M21 19v-5h-5" />
    </svg>
  );
}

