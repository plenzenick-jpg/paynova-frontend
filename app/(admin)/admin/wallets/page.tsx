"use client";

import { useEffect, useMemo, useState } from "react";

import {
  getWallet,
  getWalletDashboard,
  type Wallet,
  type WalletDashboard,
} from "@/lib/api";

type Transaction = {
  id: number;
  transaction_type?: string;
  type?: string;
  amount: number | string;
  balance_before?: number | string;
  balance_after?: number | string;
  created_at: string;
  status?: string;
  description?: string | null;
};

function formatNaira(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "₦0.00";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function transactionLabel(transaction: Transaction) {
  const value =
    transaction.transaction_type ||
    transaction.type ||
    "Transaction";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function isCredit(transaction: Transaction) {
  const type = (
    transaction.transaction_type ||
    transaction.type ||
    ""
  ).toLowerCase();

  return (
    type.includes("credit") ||
    type.includes("deposit") ||
    type.includes("bonus") ||
    type.includes("reward") ||
    type.includes("refund")
  );
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [dashboard, setDashboard] =
    useState<WalletDashboard | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const loadWallet = async (
    showRefresh = false,
  ) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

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
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const mainBalance = Number(
    wallet?.main_balance ?? 0,
  );

  const taskBalance = Number(
    wallet?.task_balance ?? 0,
  );

  const investmentBalance = Number(
    wallet?.investment_balance ?? 0,
  );

  const availableBalance = Number(
    wallet?.available_balance ?? mainBalance,
  );

  const totalBalance = useMemo(
    () =>
      mainBalance +
      taskBalance +
      investmentBalance,
    [
      mainBalance,
      taskBalance,
      investmentBalance,
    ],
  );

  const transactions =
    (dashboard as any)?.recent_transactions ??
    (dashboard as any)?.transactions ??
    [];

  return (
    <main className="min-h-screen bg-[#070812] text-white">
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10">
        {/* Background atmosphere */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#635bff]/10 blur-[100px]" />

          <div className="absolute right-[-120px] top-40 h-96 w-96 rounded-full bg-blue-500/5 blur-[120px]" />

          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
        </div>

        <div className="relative z-10">
          {/* Header */}
          <header className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8d87ff]">
                PayNova Wallet
              </p>

              <h1 className="mt-1 text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl">
                Your money
              </h1>

              <p className="mt-1 text-xs font-medium text-white/40 sm:text-sm">
                Manage your PayNova balances in one place.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadWallet(true)}
              disabled={refreshing || loading}
              aria-label="Refresh wallet"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.045] text-white/60 transition hover:border-[#635bff]/40 hover:bg-[#635bff]/10 hover:text-white disabled:opacity-40"
            >
              <RefreshIcon
                spinning={refreshing}
              />
            </button>
          </header>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">
              {error}
            </div>
          )}

          {/* Main balance */}
          <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-br from-[#191735] via-[#111226] to-[#0d0e1b] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:p-8">
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#635bff]/20 blur-[80px]" />

            <div className="pointer-events-none absolute bottom-[-100px] left-1/3 h-48 w-48 rounded-full bg-purple-500/10 blur-[80px]" />

            <div className="relative">
              <div className="flex items-start justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#635bff]/15 text-[#9d98ff]">
                      <WalletIcon />
                    </span>

                    <span className="text-[10px] font-black uppercase tracking-[0.17em] text-white/45">
                      Total wallet balance
                    </span>
                  </div>

                  <div className="mt-5">
                    {loading ? (
                      <div className="h-12 w-56 animate-pulse rounded-xl bg-white/10" />
                    ) : (
                      <p className="text-[36px] font-black tracking-[-0.055em] text-white sm:text-[46px]">
                        {formatNaira(totalBalance)}
                      </p>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-medium text-white/35">
                    Combined balance across your PayNova wallets
                  </p>
                </div>

                <div className="hidden rounded-full border border-emerald-400/10 bg-emerald-400/10 px-3 py-1.5 sm:flex sm:items-center sm:gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                  <span className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-300">
                    Active
                  </span>
                </div>
              </div>

              {/* Available balance */}
              <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-5">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/35">
                    Available to spend
                  </p>

                  <p className="mt-1 text-lg font-black tracking-[-0.025em] text-white">
                    {loading
                      ? "—"
                      : formatNaira(
                          availableBalance,
                        )}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/35">
                    Wallet ID
                  </p>

                  <p className="mt-1 text-xs font-bold text-white/55">
                    #{wallet?.id ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Quick actions */}
          <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <WalletAction
              href="/deposit"
              label="Add money"
              description="Fund wallet"
              icon={<PlusIcon />}
              accent="purple"
            />

            <WalletAction
              href="/withdraw"
              label="Withdraw"
              description="Cash out"
              icon={<ArrowUpIcon />}
              accent="blue"
            />

            <WalletAction
              href="/investments"
              label="Invest"
              description="Grow funds"
              icon={<ChartIcon />}
              accent="emerald"
            />

            <WalletAction
              href="/transactions"
              label="History"
              description="View activity"
              icon={<HistoryIcon />}
              accent="orange"
            />
          </section>

          {/* Wallet breakdown */}
          <section className="mt-7">
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#817cff]">
                  Balance breakdown
                </p>

                <h2 className="mt-1 text-lg font-black tracking-[-0.03em] text-white">
                  Your balances
                </h2>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <BalanceCard
                label="Main balance"
                value={mainBalance}
                description="Available for regular PayNova activity"
                icon={<WalletSmallIcon />}
                accent="purple"
                loading={loading}
              />

              <BalanceCard
                label="Task balance"
                value={taskBalance}
                description="Funds earned through tasks"
                icon={<TaskIcon />}
                accent="blue"
                loading={loading}
              />

              <BalanceCard
                label="Investment balance"
                value={investmentBalance}
                description="Funds currently allocated to investments"
                icon={<InvestmentIcon />}
                accent="green"
                loading={loading}
              />
            </div>
          </section>

          {/* Recent activity */}
          <section className="mt-7 overflow-hidden rounded-[26px] border border-white/[0.08] bg-white/[0.035]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-5 sm:px-6">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/30">
                  Wallet activity
                </p>

                <h2 className="mt-1 text-lg font-black tracking-[-0.03em] text-white">
                  Recent transactions
                </h2>
              </div>

              <a
                href="/transactions"
                className="text-[10px] font-black uppercase tracking-[0.1em] text-[#938dff] transition hover:text-white"
              >
                View all
              </a>
            </div>

            <div>
              {loading ? (
                <TransactionSkeleton />
              ) : transactions.length === 0 ? (
                <EmptyTransactions />
              ) : (
                transactions
                  .slice(0, 6)
                  .map(
                    (transaction: Transaction) => (
                      <TransactionRow
                        key={transaction.id}
                        transaction={transaction}
                      />
                    ),
                  )
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

/* ─────────────────────────────────────────────
   BALANCE CARD
───────────────────────────────────────────── */

function BalanceCard({
  label,
  value,
  description,
  icon,
  accent,
  loading,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  accent: "purple" | "blue" | "green";
  loading: boolean;
}) {
  const accents = {
    purple:
      "bg-[#635bff]/10 text-[#9b95ff] border-[#635bff]/15",
    blue:
      "bg-blue-500/10 text-blue-300 border-blue-500/15",
    green:
      "bg-emerald-500/10 text-emerald-300 border-emerald-500/15",
  };

  return (
    <article className="rounded-[24px] border border-white/[0.08] bg-white/[0.035] p-5 transition hover:-translate-y-0.5 hover:border-white/[0.13] hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accents[accent]}`}
        >
          {icon}
        </div>

        <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/20">
          Wallet
        </span>
      </div>

      <p className="mt-5 text-[10px] font-black uppercase tracking-[0.13em] text-white/35">
        {label}
      </p>

      {loading ? (
        <div className="mt-2 h-7 w-32 animate-pulse rounded-lg bg-white/10" />
      ) : (
        <p className="mt-2 text-xl font-black tracking-[-0.035em] text-white">
          {formatNaira(value)}
        </p>
      )}

      <p className="mt-2 text-[11px] font-medium leading-5 text-white/30">
        {description}
      </p>
    </article>
  );
}

/* ─────────────────────────────────────────────
   ACTION
───────────────────────────────────────────── */

function WalletAction({
  href,
  label,
  description,
  icon,
  accent,
}: {
  href: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  accent: "purple" | "blue" | "emerald" | "orange";
}) {
  const styles = {
    purple:
      "bg-[#635bff]/10 text-[#9c96ff] group-hover:bg-[#635bff]/20",
    blue:
      "bg-blue-500/10 text-blue-300 group-hover:bg-blue-500/20",
    emerald:
      "bg-emerald-500/10 text-emerald-300 group-hover:bg-emerald-500/20",
    orange:
      "bg-orange-500/10 text-orange-300 group-hover:bg-orange-500/20",
  };

  return (
    <a
      href={href}
      className="group rounded-[22px] border border-white/[0.08] bg-white/[0.035] p-4 transition hover:-translate-y-0.5 hover:border-white/[0.13] hover:bg-white/[0.055]"
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${styles[accent]}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-xs font-black text-white">
        {label}
      </p>

      <p className="mt-1 text-[10px] font-medium text-white/30">
        {description}
      </p>
    </a>
  );
}

/* ─────────────────────────────────────────────
   TRANSACTIONS
───────────────────────────────────────────── */

function TransactionRow({
  transaction,
}: {
  transaction: Transaction;
}) {
  const credit = isCredit(transaction);

  return (
    <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-4 last:border-0 sm:px-6">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          credit
            ? "bg-emerald-500/10 text-emerald-300"
            : "bg-red-500/10 text-red-300"
        }`}
      >
        {credit ? (
          <ArrowDownIcon />
        ) : (
          <ArrowUpIcon />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-black text-white">
          {transaction.description ||
            transactionLabel(transaction)}
        </p>

        <p className="mt-1 text-[10px] font-medium text-white/30">
          {formatDate(transaction.created_at)}
        </p>
      </div>

      <div className="text-right">
        <p
          className={`text-xs font-black ${
            credit
              ? "text-emerald-300"
              : "text-white"
          }`}
        >
          {credit ? "+" : "-"}
          {formatNaira(transaction.amount)}
        </p>

        {transaction.status && (
          <p className="mt-1 text-[9px] font-bold capitalize text-white/25">
            {transaction.status}
          </p>
        )}
      </div>
    </div>
  );
}

function TransactionSkeleton() {
  return (
    <div>
      {Array.from({ length: 5 }).map(
        (_, index) => (
          <div
            key={index}
            className="flex items-center gap-3 border-b border-white/[0.05] px-5 py-4 sm:px-6"
          >
            <div className="h-10 w-10 animate-pulse rounded-xl bg-white/[0.06]" />

            <div className="flex-1">
              <div className="h-3 w-32 animate-pulse rounded bg-white/[0.07]" />

              <div className="mt-2 h-2.5 w-20 animate-pulse rounded bg-white/[0.05]" />
            </div>

            <div className="h-3 w-20 animate-pulse rounded bg-white/[0.07]" />
          </div>
        ),
      )}
    </div>
  );
}

function EmptyTransactions() {
  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-white/30">
        <HistoryIcon />
      </div>

      <h3 className="mt-4 text-sm font-black text-white">
        No transactions yet
      </h3>

      <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-white/30">
        Your wallet activity will appear here once you
        make a deposit, withdrawal, payment, or earn funds.
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────
   ICONS
───────────────────────────────────────────── */

function WalletIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z"
      />

      <path
        strokeLinecap="round"
        d="M16 13h2"
      />
    </svg>
  );
}

function WalletSmallIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z"
      />

      <path
        strokeLinecap="round"
        d="M16 13h2"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        d="M12 5v14M5 12h14"
      />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 19V5m0 0-5 5m5-5 5 5"
      />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 5v14m0 0 5-5m-5 5-5-5"
      />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 19V5m0 14h16"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m7 15 3-4 3 2 4-6"
      />
    </svg>
  );
}

function InvestmentIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="8" />

      <path
        strokeLinecap="round"
        d="M12 8v8m-2.5-5.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 1 0-3"
      />
    </svg>
  );
}

function TaskIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect
        x="5"
        y="4"
        width="14"
        height="16"
        rx="2"
      />

      <path
        strokeLinecap="round"
        d="m8 9 1.5 1.5L12 8m-4 6h8"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 12a8 8 0 1 0 2.3-5.6"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 5v4h4"
      />

      <path
        strokeLinecap="round"
        d="M12 8v4l2.5 2"
      />
    </svg>
  );
}

function RefreshIcon({
  spinning,
}: {
  spinning: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${
        spinning ? "animate-spin" : ""
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 11a8.1 8.1 0 0 0-15.5-2M4 5v4h4M4 13a8.1 8.1 0 0 0 15.5 2M20 19v-4h-4"
      />
    </svg>
  );
}