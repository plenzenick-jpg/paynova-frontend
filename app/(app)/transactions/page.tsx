"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import AuthGuard from "@/components/auth/AuthGuard";
import {
  getTransactions,
  type Transaction,
} from "@/lib/api";

type FilterType =
  | "ALL"
  | "CREDIT"
  | "DEBIT"
  | "PENDING";

export default function TransactionsPage() {
  return (
    <AuthGuard>
      <TransactionsContent />
    </AuthGuard>
  );
}

function TransactionsContent() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadTransactions() {
      try {
        setLoading(true);
        setError("");

        const data = await getTransactions();
        setTransactions(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your transactions.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadTransactions();
  }, []);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const positive = isPositiveTransaction(
        transaction.transaction_type,
      );

      const normalizedStatus = String(
        transaction.status || "",
      ).toLowerCase();

      const matchesFilter =
        filter === "ALL" ||
        (filter === "CREDIT" && positive) ||
        (filter === "DEBIT" && !positive) ||
        (filter === "PENDING" &&
          (normalizedStatus.includes("pending") ||
            normalizedStatus.includes("review") ||
            normalizedStatus.includes("processing")));

      if (!matchesFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchableText = [
        transaction.transaction_type,
        transaction.description,
        transaction.status,
        transaction.reference,
        String(transaction.amount),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [transactions, filter, search]);

  const totalCredits = useMemo(() => {
    return transactions.reduce((total, transaction) => {
      if (
        isPositiveTransaction(
          transaction.transaction_type,
        )
      ) {
        return total + Math.abs(Number(transaction.amount));
      }

      return total;
    }, 0);
  }, [transactions]);

  const totalDebits = useMemo(() => {
    return transactions.reduce((total, transaction) => {
      if (
        !isPositiveTransaction(
          transaction.transaction_type,
        )
      ) {
        return total + Math.abs(Number(transaction.amount));
      }

      return total;
    }, 0);
  }, [transactions]);

  const pendingCount = useMemo(() => {
    return transactions.filter((transaction) => {
      const status = String(
        transaction.status || "",
      ).toLowerCase();

      return (
        status.includes("pending") ||
        status.includes("review") ||
        status.includes("processing")
      );
    }).length;
  }, [transactions]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#07110d] text-white">
      <div className="relative mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pt-9">
        {/* Background atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[420px] overflow-hidden"
        >
          <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#8b5cf6]/10 blur-3xl" />
          <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-[#22c55e]/[0.07] blur-3xl" />
          <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:42px_42px]" />
        </div>

        {/* HEADER */}
        <header className="relative z-10">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/wallet"
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold text-white/50 transition hover:bg-white/[0.05] hover:text-white focus:outline-none focus:ring-4 focus:ring-white/5 sm:px-3"
            >
              <span
                aria-hidden="true"
                className="transition-transform group-hover:-translate-x-0.5"
              >
                ←
              </span>
              Wallet
            </Link>

            <Link
              href="/dashboard"
              className="hidden min-h-10 items-center rounded-xl px-3 text-xs font-black text-white/45 transition hover:bg-white/[0.05] hover:text-white sm:inline-flex"
            >
              Dashboard
            </Link>
          </div>

          <div className="mt-8 max-w-3xl">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#a78bfa] shadow-lg shadow-[#a78bfa]/40" />

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#b9a7ff]">
                PayNova activity
              </p>
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-[34px] font-black tracking-[-0.055em] text-white sm:text-5xl">
                  Transactions
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45 sm:text-[15px]">
                  Everything moving through your PayNova wallet,
                  in one clear activity timeline.
                </p>
              </div>

              <Link
                href="/deposit"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#a78bfa] px-5 text-sm font-black text-[#130d25] shadow-xl shadow-[#8b5cf6]/10 transition hover:-translate-y-0.5 hover:bg-[#b8a1ff] focus:outline-none focus:ring-4 focus:ring-[#a78bfa]/20"
              >
                Add funds
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="relative z-10 mt-6 rounded-2xl border border-red-400/15 bg-red-500/[0.08] p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-300">
                !
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-red-200">
                  Unable to load transactions
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-red-300/70">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY */}
        <section className="relative z-10 mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Activity"
            value={
              loading
                ? "—"
                : transactions.length.toString()
            }
            description="Total transactions"
            icon="↕"
          />

          <SummaryCard
            label="Received"
            value={
              loading
                ? "—"
                : formatNaira(totalCredits)
            }
            description="Credits & earnings"
            icon="↓"
            tone="green"
          />

          <SummaryCard
            label="Sent"
            value={
              loading
                ? "—"
                : formatNaira(totalDebits)
            }
            description="Debits & withdrawals"
            icon="↑"
            tone="red"
          />

          <SummaryCard
            label="Pending"
            value={
              loading
                ? "—"
                : pendingCount.toString()
            }
            description="Awaiting processing"
            icon="⋯"
            tone="purple"
          />
        </section>

        {/* MAIN TRANSACTION CARD */}
        <section className="relative z-10 mt-5 overflow-hidden rounded-[30px] border border-white/[0.08] bg-[#0d1914]/90 shadow-[0_25px_80px_rgba(0,0,0,0.25)] backdrop-blur-xl">
          {/* CARD HEADER */}
          <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#a78bfa]">
                    Wallet history
                  </p>

                  <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em] text-white sm:text-2xl">
                    Recent transactions
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-white/35">
                    Review deposits, withdrawals, rewards and wallet
                    activity.
                  </p>
                </div>

                {!loading && transactions.length > 0 && (
                  <div className="w-fit rounded-full border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 text-[10px] font-black text-white/45">
                    {filteredTransactions.length} shown
                  </div>
                )}
              </div>

              {/* SEARCH */}
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/25"
                >
                  ⌕
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search transactions, references..."
                  className="h-12 w-full rounded-2xl border border-white/[0.07] bg-white/[0.035] pl-11 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-[#a78bfa]/40 focus:bg-white/[0.05] focus:ring-4 focus:ring-[#a78bfa]/5"
                />
              </div>

              {/* FILTERS */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                <FilterButton
                  label="All"
                  active={filter === "ALL"}
                  onClick={() => setFilter("ALL")}
                />

                <FilterButton
                  label="Received"
                  active={filter === "CREDIT"}
                  onClick={() => setFilter("CREDIT")}
                />

                <FilterButton
                  label="Sent"
                  active={filter === "DEBIT"}
                  onClick={() => setFilter("DEBIT")}
                />

                <FilterButton
                  label="Pending"
                  active={filter === "PENDING"}
                  onClick={() => setFilter("PENDING")}
                />
              </div>
            </div>
          </div>

          {/* TRANSACTIONS */}
          <div className="p-3 sm:p-5">
            {loading ? (
              <TransactionSkeleton />
            ) : transactions.length === 0 ? (
              <EmptyTransactions />
            ) : filteredTransactions.length === 0 ? (
              <NoMatchingTransactions
                onReset={() => {
                  setFilter("ALL");
                  setSearch("");
                }}
              />
            ) : (
              <div className="space-y-2.5">
                {filteredTransactions.map(
                  (transaction) => (
                    <TransactionCard
                      key={transaction.id}
                      transaction={transaction}
                    />
                  ),
                )}
              </div>
            )}
          </div>
        </section>

        <div className="h-16 lg:hidden" />
      </div>
    </main>
  );
}

/* ============================================================
   SUMMARY CARD
============================================================ */

function SummaryCard({
  label,
  value,
  description,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  description: string;
  icon: string;
  tone?: "neutral" | "green" | "red" | "purple";
}) {
  const toneClasses = {
    neutral: "bg-white/[0.05] text-white/55",
    green: "bg-emerald-400/10 text-emerald-300",
    red: "bg-red-400/10 text-red-300",
    purple: "bg-[#a78bfa]/10 text-[#b9a7ff]",
  };

  return (
    <div className="min-w-0 rounded-[23px] border border-white/[0.07] bg-[#0d1914]/85 p-4 shadow-lg shadow-black/5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.11] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[9px] font-black uppercase tracking-[0.16em] text-white/30">
            {label}
          </p>

          <p className="mt-3 break-words text-lg font-black tracking-[-0.035em] text-white sm:text-xl">
            {value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/30">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${toneClasses[tone]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FILTER BUTTON
============================================================ */

function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-10 shrink-0 rounded-xl px-4 text-xs font-black transition ${
        active
          ? "bg-[#a78bfa] text-[#130d25] shadow-lg shadow-[#8b5cf6]/10"
          : "border border-white/[0.07] bg-white/[0.025] text-white/40 hover:bg-white/[0.05] hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

/* ============================================================
   TRANSACTION CARD
============================================================ */

function TransactionCard({
  transaction,
}: {
  transaction: Transaction;
}) {
  const amount = Number(transaction.amount);
  const positive = isPositiveTransaction(
    transaction.transaction_type,
  );

  const date = getTransactionDate(transaction);

  return (
    <article className="group min-w-0 overflow-hidden rounded-[22px] border border-white/[0.055] bg-white/[0.025] p-4 transition duration-200 hover:border-white/[0.1] hover:bg-white/[0.04] sm:p-5">
      <div className="flex min-w-0 items-start gap-3.5">
        {/* ICON */}
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black sm:h-12 sm:w-12 ${
            positive
              ? "bg-emerald-400/10 text-emerald-300"
              : "bg-red-400/10 text-red-300"
          }`}
        >
          {positive ? "↓" : "↑"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            {/* INFORMATION */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="break-words text-sm font-black leading-5 text-white">
                  {formatTransactionType(
                    transaction.transaction_type,
                  )}
                </p>

                <TransactionStatus
                  status={transaction.status}
                />
              </div>

              <p className="mt-1 break-words text-xs leading-5 text-white/35">
                {transaction.description ||
                  "PayNova wallet transaction"}
              </p>

              {date && (
                <p className="mt-1.5 text-[10px] leading-5 text-white/25">
                  {date}
                </p>
              )}

              {transaction.reference && (
                <p className="mt-2 break-all text-[9px] font-bold uppercase tracking-[0.08em] text-white/20">
                  Ref: {transaction.reference}
                </p>
              )}
            </div>

            {/* AMOUNT */}
            <div className="flex shrink-0 items-center justify-between gap-3 sm:block sm:text-right">
              <p
                className={`text-sm font-black sm:text-base ${
                  positive
                    ? "text-emerald-300"
                    : "text-red-300"
                }`}
              >
                {positive ? "+" : "−"}
                {formatNaira(Math.abs(amount))}
              </p>

              <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-white/20">
                {positive ? "Received" : "Sent"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   STATUS
============================================================ */

function TransactionStatus({
  status,
}: {
  status: string;
}) {
  const normalized = String(
    status || "",
  ).toLowerCase();

  let classes =
    "border-white/10 bg-white/[0.05] text-white/40";

  if (
    normalized.includes("success") ||
    normalized.includes("completed") ||
    normalized.includes("approved") ||
    normalized.includes("processed")
  ) {
    classes =
      "border-emerald-400/15 bg-emerald-400/10 text-emerald-300";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review") ||
    normalized.includes("processing")
  ) {
    classes =
      "border-amber-400/15 bg-amber-400/10 text-amber-300";
  } else if (
    normalized.includes("failed") ||
    normalized.includes("rejected") ||
    normalized.includes("cancel")
  ) {
    classes =
      "border-red-400/15 bg-red-400/10 text-red-300";
  }

  return (
    <span
      className={`inline-flex w-fit shrink-0 rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${classes}`}
    >
      {formatStatus(status)}
    </span>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function TransactionSkeleton() {
  return (
    <div
      className="space-y-2.5"
      aria-label="Loading transactions"
      aria-busy="true"
    >
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-[22px] border border-white/[0.05] bg-white/[0.025] p-4 sm:p-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-white/[0.06] sm:h-12 sm:w-12" />

            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="h-4 w-40 max-w-full rounded bg-white/[0.06]" />
              <div className="h-3 w-64 max-w-full rounded bg-white/[0.045]" />
              <div className="h-3 w-28 max-w-full rounded bg-white/[0.04]" />
            </div>

            <div className="hidden shrink-0 space-y-2 sm:block">
              <div className="ml-auto h-4 w-24 rounded bg-white/[0.06]" />
              <div className="ml-auto h-3 w-16 rounded bg-white/[0.04]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyTransactions() {
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-[22px] border border-dashed border-white/[0.08] bg-white/[0.02] px-5 py-12">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#a78bfa]/10 text-2xl font-black text-[#b9a7ff]">
          ↕
        </div>

        <h3 className="mt-5 text-base font-black text-white">
          No transactions yet
        </h3>

        <p className="mt-2 text-sm leading-6 text-white/30">
          Your deposits, withdrawals, earnings and other wallet
          activity will appear here.
        </p>

        <Link
          href="/deposit"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#a78bfa] px-5 text-sm font-black text-[#130d25] shadow-lg shadow-[#8b5cf6]/10 transition hover:-translate-y-0.5 hover:bg-[#b8a1ff] sm:w-auto"
        >
          Make your first deposit
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

/* ============================================================
   NO MATCHES
============================================================ */

function NoMatchingTransactions({
  onReset,
}: {
  onReset: () => void;
}) {
  return (
    <div className="flex min-h-[260px] items-center justify-center rounded-[22px] border border-dashed border-white/[0.08] bg-white/[0.02] px-5 py-12">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-xl text-white/30">
          ⌕
        </div>

        <h3 className="mt-4 text-sm font-black text-white">
          No matching transactions
        </h3>

        <p className="mt-2 text-xs leading-5 text-white/30">
          Try another search or choose a different transaction
          filter.
        </p>

        <button
          type="button"
          onClick={onReset}
          className="mt-5 min-h-10 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 text-xs font-black text-white/60 transition hover:bg-white/[0.07] hover:text-white"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function isPositiveTransaction(type: string) {
  const normalized = String(type || "").toUpperCase();

  return (
    normalized.includes("CREDIT") ||
    normalized.includes("DEPOSIT") ||
    normalized.includes("BONUS") ||
    normalized.includes("REWARD") ||
    normalized.includes("REFUND") ||
    normalized.includes("EARNING") ||
    normalized.includes("PROFIT") ||
    normalized.includes("CASHBACK")
  );
}

function formatNaira(amount: number) {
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

function formatTransactionType(type: string) {
  return String(type || "Transaction")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatStatus(status: string) {
  return String(status || "Unknown")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function getTransactionDate(
  transaction: Transaction,
) {
  const transactionWithDate =
    transaction as Transaction & {
      created_at?: string;
      updated_at?: string;
    };

  const date =
    transactionWithDate.created_at ??
    transactionWithDate.updated_at;

  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}