"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  getWallet,
  getWalletDashboard,
  type Wallet,
  type WalletDashboard,
} from "@/lib/api";

interface BalanceCardProps {
  label: string;
  value: string;
  description: string;
  icon: string;
  accent?: "green" | "blue" | "amber";
}

function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) {
    amount = 0;
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function toNumber(value: unknown): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [dashboard, setDashboard] =
    useState<WalletDashboard | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadWallet() {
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

    void loadWallet();

    return () => {
      mounted = false;
    };
  }, []);

  const mainBalance = toNumber(wallet?.main_balance);
  const taskBalance = toNumber(wallet?.task_balance);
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
    const dashboardTotal = toNumber(
      dashboard?.total_balance,
    );

    return dashboard?.total_balance !== undefined
      ? dashboardTotal
      : calculatedTotal;
  }, [dashboard?.total_balance, calculatedTotal]);

  const pendingDeposits = toNumber(
    dashboard?.pending_deposits,
  );

  const pendingWithdrawals = toNumber(
    dashboard?.pending_withdrawals,
  );

  return (
    <main className="min-h-screen bg-[#f6faf7] text-[#102018]">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* HEADER */}
        <header className="mb-6 sm:mb-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-500"
                />

                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                  PayNova Wallet
                </p>
              </div>

              <h1 className="text-[30px] font-black tracking-[-0.055em] text-[#0c2417] sm:text-4xl">
                Your money,{" "}
                <span className="text-emerald-600">
                  in one place.
                </span>
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-[15px]">
                Manage your balance, move money and keep
                track of your PayNova funds.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex">
              <Link
                href="/deposit"
                className="flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98] sm:px-5"
              >
                + Deposit
              </Link>

              <Link
                href="/withdrawals"
                className="flex min-h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-xs font-extrabold text-gray-800 transition hover:border-emerald-200 hover:bg-emerald-50 active:scale-[0.98] sm:px-5"
              >
                Withdraw
              </Link>
            </div>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 font-black">
                !
              </div>

              <div className="min-w-0">
                <p className="font-extrabold">
                  We couldn't load your wallet
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-red-600">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TOTAL BALANCE */}
        <section className="overflow-hidden rounded-[28px] bg-[#082014] shadow-xl shadow-emerald-950/10">
          <div className="relative p-5 sm:p-7 lg:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-green-400/10 blur-3xl"
            />

            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-emerald-300/70">
                    Total balance
                  </p>

                  <p className="mt-1 text-xs text-white/40">
                    Across your PayNova wallets
                  </p>
                </div>

                <div className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                  />

                  <span className="text-[10px] font-black text-white/60">
                    NGN
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="mt-6 h-12 w-56 animate-pulse rounded-xl bg-white/10 sm:h-14" />
              ) : (
                <p className="mt-6 break-words text-[34px] font-black tracking-[-0.055em] text-white sm:text-5xl">
                  {formatNaira(totalBalance)}
                </p>
              )}

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href="/deposit"
                  className="flex min-h-11 items-center justify-center rounded-xl bg-emerald-500 px-5 text-xs font-extrabold text-[#062012] transition hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Add money
                </Link>

                <Link
                  href="/transactions"
                  className="flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 text-xs font-extrabold text-white transition hover:bg-white/10 active:scale-[0.98]"
                >
                  View transactions
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* BALANCE CARDS */}
        <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <BalanceCard
            label="Main balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(mainBalance)
            }
            description="Primary wallet funds"
            icon="₦"
            accent="green"
          />

          <BalanceCard
            label="Task earnings"
            value={
              loading
                ? "Loading..."
                : formatNaira(taskBalance)
            }
            description="Money earned from tasks"
            icon="✓"
            accent="green"
          />

          <BalanceCard
            label="Investments"
            value={
              loading
                ? "Loading..."
                : formatNaira(investmentBalance)
            }
            description="Funds linked to investments"
            icon="↗"
            accent="blue"
          />

          <BalanceCard
            label="Available"
            value={
              loading
                ? "Loading..."
                : formatNaira(availableBalance)
            }
            description="Currently available to use"
            icon="●"
            accent="green"
          />
        </section>

        {/* QUICK ACTIONS + STATUS */}
        <section className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                Quick actions
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#102018]">
                Move your money
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Choose an action to manage your funds.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <ActionCard
                href="/deposit"
                icon="+"
                title="Deposit"
                description="Add money to your wallet"
              />

              <ActionCard
                href="/withdrawals"
                icon="↓"
                title="Withdraw"
                description="Request a withdrawal"
              />

              <ActionCard
                href="/transactions"
                icon="↕"
                title="Transactions"
                description="Review your activity"
              />

              <ActionCard
                href="/investments"
                icon="↗"
                title="Invest"
                description="Explore investment plans"
              />
            </div>
          </div>

          <div className="rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
              Wallet overview
            </p>

            <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#102018]">
              Account status
            </h2>

            <div className="mt-5">
              <StatusRow
                label="Wallet"
                value="Active"
                status="success"
              />

              <StatusRow
                label="Pending deposits"
                value={String(pendingDeposits)}
                status={
                  pendingDeposits === 0
                    ? "success"
                    : "warning"
                }
              />

              <StatusRow
                label="Pending withdrawals"
                value={String(pendingWithdrawals)}
                status={
                  pendingWithdrawals === 0
                    ? "success"
                    : "warning"
                }
              />
            </div>

            <Link
              href="/transactions"
              className="mt-5 flex min-h-11 items-center justify-between rounded-xl bg-[#102018] px-4 text-xs font-extrabold text-white transition hover:bg-[#183524] active:scale-[0.99]"
            >
              <span>View wallet activity</span>

              <span className="text-emerald-400">
                →
              </span>
            </Link>
          </div>
        </section>

        {/* BREAKDOWN */}
        <section className="mt-4 rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                Wallet breakdown
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em]">
                Where your money sits
              </h2>
            </div>

            <Link
              href="/transactions"
              className="text-xs font-extrabold text-emerald-700 transition hover:text-emerald-800"
            >
              See activity →
            </Link>
          </div>

          <div className="mt-5 space-y-5">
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

        <div className="h-20 lg:hidden" />
      </div>
    </main>
  );
}

function BalanceCard({
  label,
  value,
  description,
  icon,
  accent = "green",
}: BalanceCardProps) {
  const accentClasses = {
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="min-w-0 rounded-[21px] border border-gray-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </p>

          <p className="mt-2 break-words text-xl font-black tracking-[-0.04em] text-[#102018] sm:text-2xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${accentClasses[accent]}`}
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

function ActionCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-[76px] items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50/70 p-3.5 transition hover:border-emerald-200 hover:bg-emerald-50/60 active:scale-[0.99]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-base font-black text-emerald-700 shadow-sm ring-1 ring-gray-100 transition group-hover:bg-emerald-600 group-hover:text-white">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-gray-900">
          {title}
        </p>

        <p className="mt-0.5 break-words text-[11px] leading-4 text-gray-400">
          {description}
        </p>
      </div>

      <span className="shrink-0 text-sm font-black text-gray-300 transition group-hover:text-emerald-600">
        →
      </span>
    </Link>
  );
}

function StatusRow({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: "success" | "warning";
}) {
  const isSuccess = status === "success";

  return (
    <div className="flex min-h-14 items-center justify-between gap-3 border-b border-gray-100 last:border-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            isSuccess
              ? "bg-emerald-500"
              : "bg-amber-500"
          }`}
        />

        <span className="truncate text-sm font-semibold text-gray-600">
          {label}
        </span>
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black ${
          isSuccess
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-700"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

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

        <span className="shrink-0 text-xs font-black text-gray-900">
          {formatNaira(amount)}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}