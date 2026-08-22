"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  getTransactions,
  type Transaction,
} from "@/lib/api";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const totalCredits = useMemo(() => {
    return transactions.reduce((total, transaction) => {
      if (isPositiveTransaction(transaction.transaction_type)) {
        return total + Math.abs(Number(transaction.amount));
      }

      return total;
    }, 0);
  }, [transactions]);

  const totalDebits = useMemo(() => {
    return transactions.reduce((total, transaction) => {
      if (!isPositiveTransaction(transaction.transaction_type)) {
        return total + Math.abs(Number(transaction.amount));
      }

      return total;
    }, 0);
  }, [transactions]);

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f6faf7] text-[#102018]">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl text-xs font-bold text-gray-500 transition hover:text-[#16834b] focus:outline-none focus:ring-4 focus:ring-[#16834b]/10"
              >
                <span aria-hidden="true">←</span>
                Dashboard
              </Link>

              <p className="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-[#16834b]">
                Wallet activity
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                Transactions
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
                Track your deposits, withdrawals, earnings, bonuses,
                and other PayNova wallet activity.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Link
                href="/wallet"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-5 text-xs font-black text-gray-700 transition hover:border-[#b9dfc9] hover:text-[#16834b] focus:outline-none focus:ring-4 focus:ring-[#16834b]/10 sm:w-auto"
              >
                View wallet
              </Link>

              <Link
                href="/deposit"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#16834b] px-5 text-xs font-black text-white shadow-lg shadow-[#16834b]/15 transition hover:-translate-y-0.5 hover:bg-[#116d3e] focus:outline-none focus:ring-4 focus:ring-[#16834b]/15 sm:w-auto"
              >
                Add funds
                <span className="ml-2" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 overflow-hidden rounded-2xl border border-red-200 bg-red-50 p-4 sm:p-5"
          >
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
                !
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-red-800">
                  Unable to load transactions
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-red-700">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        <section className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            label="Transactions"
            value={
              loading ? "—" : transactions.length.toString()
            }
            description="Total wallet activity"
            icon="↕"
          />

          <SummaryCard
            label="Money received"
            value={
              loading ? "—" : formatNaira(totalCredits)
            }
            description="Credits, rewards and earnings"
            icon="+"
            positive
          />

          <SummaryCard
            label="Money spent"
            value={
              loading ? "—" : formatNaira(totalDebits)
            }
            description="Debits and withdrawals"
            icon="−"
            negative
          />
        </section>

        <section className="mt-6 overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_18px_50px_rgba(16,24,40,0.04)]">
          <div className="border-b border-gray-100 px-4 py-5 sm:px-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#16834b]">
                  Activity
                </p>

                <h2 className="mt-2 text-lg font-black tracking-tight">
                  Transaction history
                </h2>

                <p className="mt-1 text-xs leading-5 text-gray-400">
                  A complete view of your recent PayNova wallet movements.
                </p>
              </div>

              {!loading && transactions.length > 0 && (
                <span className="w-fit shrink-0 rounded-full bg-[#eaf7f0] px-3 py-1.5 text-[10px] font-black text-[#16834b]">
                  {transactions.length}{" "}
                  {transactions.length === 1
                    ? "transaction"
                    : "transactions"}
                </span>
              )}
            </div>
          </div>

          <div className="p-3 sm:p-5">
            {loading ? (
              <TransactionSkeleton />
            ) : transactions.length === 0 ? (
              <EmptyTransactions />
            ) : (
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <TransactionCard
                    key={transaction.id}
                    transaction={transaction}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  description,
  icon,
  positive = false,
  negative = false,
}: {
  label: string;
  value: string;
  description: string;
  icon: string;
  positive?: boolean;
  negative?: boolean;
}) {
  const iconClasses = positive
    ? "bg-[#eaf7f0] text-[#16834b]"
    : negative
      ? "bg-red-50 text-red-600"
      : "bg-gray-100 text-gray-500";

  return (
    <div className="min-w-0 rounded-[22px] border border-gray-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p className="mt-3 break-words text-xl font-black tracking-[-0.035em] text-[#102018] sm:text-2xl">
            {value}
          </p>

          <p className="mt-1 break-words text-xs leading-5 text-gray-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${iconClasses}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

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
    <article className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-[#fbfcfb] p-4 transition duration-200 hover:border-[#b9dfc9] hover:bg-white hover:shadow-sm sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-black sm:h-11 sm:w-11 ${
            positive
              ? "bg-[#eaf7f0] text-[#16834b]"
              : "bg-red-50 text-red-600"
          }`}
        >
          {positive ? "+" : "−"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-black leading-5 text-[#102018]">
                {formatTransactionType(
                  transaction.transaction_type,
                )}
              </p>

              <p className="mt-1 break-words text-xs leading-5 text-gray-400">
                {transaction.description || "Wallet transaction"}
              </p>

              {date && (
                <p className="mt-1 break-words text-[11px] leading-5 text-gray-400">
                  {date}
                </p>
              )}
            </div>

            <div className="flex min-w-0 items-center justify-between gap-3 sm:block sm:shrink-0 sm:text-right">
              <p
                className={`break-words text-sm font-black ${
                  positive
                    ? "text-[#16834b]"
                    : "text-red-600"
                }`}
              >
                {positive ? "+" : "−"}
                {formatNaira(Math.abs(amount))}
              </p>

              <TransactionStatus
                status={transaction.status}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function TransactionStatus({
  status,
}: {
  status: string;
}) {
  const normalized = String(status || "").toLowerCase();

  let classes =
    "border-gray-200 bg-gray-100 text-gray-500";

  if (
    normalized.includes("success") ||
    normalized.includes("completed") ||
    normalized.includes("approved") ||
    normalized.includes("processed")
  ) {
    classes =
      "border-emerald-200 bg-emerald-50 text-emerald-700";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    classes =
      "border-amber-200 bg-amber-50 text-amber-700";
  } else if (
    normalized.includes("failed") ||
    normalized.includes("rejected") ||
    normalized.includes("cancel")
  ) {
    classes =
      "border-red-200 bg-red-50 text-red-700";
  }

  return (
    <span
      className={`mt-0 inline-flex max-w-full shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${classes} sm:mt-2`}
    >
      {formatStatus(status)}
    </span>
  );
}

function TransactionSkeleton() {
  return (
    <div
      className="space-y-3"
      aria-label="Loading transactions"
      aria-busy="true"
    >
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:p-5"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-gray-200 sm:h-11 sm:w-11" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-40 max-w-full rounded bg-gray-200" />
              <div className="h-3 w-64 max-w-full rounded bg-gray-200" />
              <div className="h-3 w-28 max-w-full rounded bg-gray-200" />
            </div>

            <div className="hidden shrink-0 space-y-2 sm:block">
              <div className="ml-auto h-4 w-24 rounded bg-gray-200" />
              <div className="ml-auto h-5 w-20 rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyTransactions() {
  return (
    <div className="flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gray-200 bg-[#fbfcfb] px-5 py-12">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf7f0] text-xl font-black text-[#16834b]">
          ↕
        </div>

        <h3 className="mt-5 text-base font-black text-[#102018]">
          No transactions yet
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-400">
          Your deposits, withdrawals, earnings, and other wallet
          activity will appear here.
        </p>

        <Link
          href="/deposit"
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#16834b] px-5 text-xs font-black text-white shadow-md shadow-[#16834b]/15 transition hover:-translate-y-0.5 hover:bg-[#116d3e] focus:outline-none focus:ring-4 focus:ring-[#16834b]/15 sm:w-auto"
        >
          Make your first deposit

          <span className="ml-2" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </div>
  );
}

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
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatStatus(status: string) {
  return String(status || "Unknown")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getTransactionDate(transaction: Transaction) {
  const transactionWithDate = transaction as Transaction & {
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