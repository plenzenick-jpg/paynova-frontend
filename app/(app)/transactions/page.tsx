"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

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

/* ============================================================
   FORMATTERS
============================================================ */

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

function formatDate(transaction: Transaction) {
  const transactionWithDate =
    transaction as Transaction & {
      created_at?: string;
      updated_at?: string;
    };

  const value =
    transactionWithDate.created_at ??
    transactionWithDate.updated_at;

  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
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

function isPendingTransaction(status: string) {
  const normalized = String(status || "").toLowerCase();

  return (
    normalized.includes("pending") ||
    normalized.includes("review") ||
    normalized.includes("processing")
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function TransactionsPage() {
  return (
    <AuthGuard>
      <TransactionsContent />
    </AuthGuard>
  );
}

function TransactionsContent() {
  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [filter, setFilter] =
    useState<FilterType>("ALL");

  const [search, setSearch] =
    useState("");

  /* ==========================================================
     LOAD
  ========================================================== */

  async function loadTransactions(
    showLoader = true,
  ) {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const data =
        await getTransactions();

      setTransactions(
        Array.isArray(data)
          ? data
          : [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your transactions.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadTransactions();
  }, []);

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const totalCredits = useMemo(() => {
    return transactions.reduce(
      (total, transaction) => {
        if (
          isPositiveTransaction(
            transaction.transaction_type,
          )
        ) {
          return (
            total +
            Math.abs(
              Number(transaction.amount),
            )
          );
        }

        return total;
      },
      0,
    );
  }, [transactions]);

  const totalDebits = useMemo(() => {
    return transactions.reduce(
      (total, transaction) => {
        if (
          !isPositiveTransaction(
            transaction.transaction_type,
          )
        ) {
          return (
            total +
            Math.abs(
              Number(transaction.amount),
            )
          );
        }

        return total;
      },
      0,
    );
  }, [transactions]);

  const pendingCount = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        isPendingTransaction(
          transaction.status,
        ),
    ).length;
  }, [transactions]);

  const filteredTransactions =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      return transactions.filter(
        (transaction) => {
          const positive =
            isPositiveTransaction(
              transaction.transaction_type,
            );

          const pending =
            isPendingTransaction(
              transaction.status,
            );

          if (
            filter === "CREDIT" &&
            !positive
          ) {
            return false;
          }

          if (
            filter === "DEBIT" &&
            positive
          ) {
            return false;
          }

          if (
            filter === "PENDING" &&
            !pending
          ) {
            return false;
          }

          if (!query) {
            return true;
          }

          const searchable = [
            transaction.transaction_type,
            transaction.description,
            transaction.status,
            transaction.reference,
            String(transaction.amount),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return searchable.includes(query);
        },
      );
    }, [
      transactions,
      filter,
      search,
    ]);

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050b14] text-[#0b1728]">
      {/* ======================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute left-[-120px] top-[-140px] h-[340px] w-[340px] rounded-full bg-[#12365e]/30 blur-[120px]" />

        <div className="absolute right-[-140px] top-[30%] h-[360px] w-[360px] rounded-full bg-[#102d50]/20 blur-[120px]" />

        <div className="absolute bottom-[-160px] left-[30%] h-[340px] w-[340px] rounded-full bg-[#16365a]/20 blur-[120px]" />
      </div>

      {/* ======================================================
          APP CONTAINER
      ====================================================== */}

      <div className="relative z-10 mx-auto min-h-screen w-full max-w-[620px] bg-[#f5f7fa] shadow-2xl shadow-black/30">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="sticky top-0 z-30 border-b border-[#dce3eb] bg-[#f5f7fa]/95 backdrop-blur-xl">
          <div className="flex h-[68px] items-center justify-between px-5">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#0f2748] shadow-[0_8px_24px_rgba(10,43,78,.35)]">
                <span className="text-sm font-black text-white">
                  P
                </span>
              </div>

              <span className="text-[18px] font-black tracking-[-0.055em] text-[#0b1f3a]">
                Pay
                <span className="text-[#285b8f]">
                  Nova
                </span>
              </span>
            </Link>

            <Link
              href="/dashboard"
              className="flex h-10 items-center rounded-full border border-[#dce3eb] bg-white px-4 text-[10px] font-black text-[#53667a] shadow-sm"
            >
              Dashboard
            </Link>
          </div>
        </header>

        {/* ====================================================
            CONTENT
        ==================================================== */}

        <div className="px-4 pb-[118px] pt-5 sm:px-5">
          {/* ==================================================
              PAGE INTRO
          ================================================== */}

          <section>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
              Wallet activity
            </p>

            <div className="mt-1 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[26px] font-black tracking-[-0.05em] text-[#0b1f3a]">
                  Transactions
                </h1>

                <p className="mt-2 max-w-[430px] text-[11px] leading-5 text-[#7a8998]">
                  Review deposits, withdrawals,
                  rewards and other wallet activity.
                </p>
              </div>

              <Link
                href="/deposit"
                className="flex h-10 shrink-0 items-center justify-center rounded-full bg-[#0b1f3a] px-4 text-[9px] font-black text-white shadow-[0_8px_20px_rgba(11,31,58,.16)]"
              >
                Add funds
              </Link>
            </div>
          </section>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <section className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                  !
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-red-800">
                    Transactions couldn't load
                  </p>

                  <p className="mt-1 break-words text-[10px] leading-5 text-red-600">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      void loadTransactions()
                    }
                    disabled={loading}
                    className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-[9px] font-black text-white disabled:opacity-50"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ==================================================
              SUMMARY
          ================================================== */}

          <section className="mt-6 grid grid-cols-2 gap-3">
            <SummaryCard
              label="Transactions"
              value={
                loading
                  ? "•••"
                  : String(
                      transactions.length,
                    )
              }
              description="Total activity"
              icon="↕"
              tone="navy"
            />

            <SummaryCard
              label="Received"
              value={
                loading
                  ? "•••"
                  : formatNaira(
                      totalCredits,
                    )
              }
              description="Credits & earnings"
              icon="↓"
              tone="green"
            />

            <SummaryCard
              label="Sent"
              value={
                loading
                  ? "•••"
                  : formatNaira(
                      totalDebits,
                    )
              }
              description="Debits & withdrawals"
              icon="↑"
              tone="red"
            />

            <SummaryCard
              label="Pending"
              value={
                loading
                  ? "•••"
                  : String(
                      pendingCount,
                    )
              }
              description="Awaiting processing"
              icon="⋯"
              tone="purple"
            />
          </section>

          {/* ==================================================
              MAIN CARD
          ================================================== */}

          <section className="mt-6 overflow-hidden rounded-[28px] border border-[#dfe5eb] bg-white shadow-[0_12px_38px_rgba(15,35,58,.07)]">
            <div className="border-b border-[#edf0f3] p-5">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
                  Activity
                </p>

                <h2 className="mt-1 text-[18px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                  Recent transactions
                </h2>

                <p className="mt-1 text-[10px] leading-5 text-[#97a3af]">
                  Search and filter your wallet
                  activity.
                </p>
              </div>

              {/* SEARCH */}

              <div className="relative mt-4">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#a4afba]">
                  ⌕
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search transactions..."
                  className="h-12 w-full rounded-2xl border border-[#dfe5eb] bg-[#f7f9fb] pl-11 pr-4 text-xs font-semibold text-[#18304a] outline-none transition placeholder:text-[#abb5bf] focus:border-[#285b8f] focus:bg-white focus:ring-4 focus:ring-[#285b8f]/10"
                />
              </div>

              {/* FILTERS */}

              <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
                <FilterButton
                  label="All"
                  active={
                    filter === "ALL"
                  }
                  onClick={() =>
                    setFilter("ALL")
                  }
                />

                <FilterButton
                  label="Received"
                  active={
                    filter === "CREDIT"
                  }
                  onClick={() =>
                    setFilter("CREDIT")
                  }
                />

                <FilterButton
                  label="Sent"
                  active={
                    filter === "DEBIT"
                  }
                  onClick={() =>
                    setFilter("DEBIT")
                  }
                />

                <FilterButton
                  label="Pending"
                  active={
                    filter === "PENDING"
                  }
                  onClick={() =>
                    setFilter("PENDING")
                  }
                />
              </div>
            </div>

            {/* RESULTS */}

            <div className="p-3 sm:p-4">
              {loading ? (
                <TransactionSkeleton />
              ) : transactions.length === 0 ? (
                <EmptyTransactions />
              ) : filteredTransactions.length ===
                0 ? (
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
          </section>

          {/* ==================================================
              REFRESH
          ================================================== */}

          <button
            type="button"
            onClick={() =>
              void loadTransactions(false)
            }
            disabled={
              loading ||
              refreshing
            }
            className="mx-auto mt-5 flex items-center gap-2 rounded-full px-4 py-2 text-[9px] font-black text-[#7c8d9e] disabled:opacity-50"
          >
            <span
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            >
              ↻
            </span>

            {refreshing
              ? "Refreshing..."
              : "Refresh transactions"}
          </button>
        </div>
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
  tone,
}: {
  label: string;
  value: string;
  description: string;
  icon: string;
  tone:
    | "navy"
    | "green"
    | "red"
    | "purple";
}) {
  const tones = {
    navy: {
      icon: "bg-[#e9f0f7] text-[#173a60]",
      value: "text-[#0b1f3a]",
    },

    green: {
      icon: "bg-[#e9f5ef] text-[#31805a]",
      value: "text-[#287a51]",
    },

    red: {
      icon: "bg-[#fceded] text-[#bb5a5a]",
      value: "text-[#b65a5a]",
    },

    purple: {
      icon: "bg-[#f0edff] text-[#6b5dd3]",
      value: "text-[#6557ce]",
    },
  };

  const style = tones[tone];

  return (
    <div className="min-w-0 rounded-[22px] border border-[#dfe5eb] bg-white p-4 shadow-[0_6px_24px_rgba(15,35,58,.045)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[8px] font-black uppercase tracking-[0.12em] text-[#95a2ae]">
            {label}
          </p>

          <p
            className={`mt-2 break-words text-[15px] font-black tracking-[-0.035em] ${style.value}`}
          >
            {value}
          </p>

          <p className="mt-1 text-[9px] leading-4 text-[#9aa6b2]">
            {description}
          </p>
        </div>

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${style.icon}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FILTER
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
      className={`min-h-10 shrink-0 rounded-xl px-4 text-[9px] font-black transition ${
        active
          ? "bg-[#0b1f3a] text-white shadow-sm"
          : "border border-[#dfe5eb] bg-white text-[#8593a0] hover:bg-[#f5f8fb] hover:text-[#1b344d]"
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
  const amount = Number(
    transaction.amount,
  );

  const positive =
    isPositiveTransaction(
      transaction.transaction_type,
    );

  const date =
    formatDate(transaction);

  return (
    <article className="overflow-hidden rounded-[21px] border border-[#e1e6eb] bg-[#fbfcfd] p-4 transition hover:border-[#ccd7e1] hover:bg-white">
      <div className="flex min-w-0 items-start gap-3">
        {/* ICON */}

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
            positive
              ? "bg-[#e9f5ef] text-[#32825a]"
              : "bg-[#fceded] text-[#bd5b5b]"
          }`}
        >
          {positive ? "↓" : "↑"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            {/* LEFT */}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="break-words text-xs font-black leading-5 text-[#243a50]">
                  {formatTransactionType(
                    transaction.transaction_type,
                  )}
                </p>

                <TransactionStatus
                  status={
                    transaction.status
                  }
                />
              </div>

              <p className="mt-1 break-words text-[10px] leading-5 text-[#93a0ac]">
                {transaction.description ||
                  "PayNova wallet transaction"}
              </p>

              {date && (
                <p className="mt-1 text-[8px] leading-4 text-[#a3adb7]">
                  {date}
                </p>
              )}

              {transaction.reference && (
                <p className="mt-2 break-all text-[8px] font-bold uppercase tracking-[0.06em] text-[#aab3bb]">
                  Ref:{" "}
                  {transaction.reference}
                </p>
              )}
            </div>

            {/* RIGHT */}

            <div className="flex shrink-0 items-end justify-between gap-3 sm:block sm:text-right">
              <div>
                <p
                  className={`text-sm font-black ${
                    positive
                      ? "text-[#287a51]"
                      : "text-[#bb5a5a]"
                  }`}
                >
                  {positive
                    ? "+"
                    : "−"}
                  {formatNaira(
                    Math.abs(amount),
                  )}
                </p>

                <p className="mt-1 text-[8px] font-black uppercase tracking-wide text-[#a0aab4]">
                  {positive
                    ? "Received"
                    : "Sent"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   TRANSACTION STATUS
============================================================ */

function TransactionStatus({
  status,
}: {
  status: string;
}) {
  const normalized =
    String(status || "")
      .toLowerCase();

  let classes =
    "border-[#dfe5eb] bg-white text-[#83909d]";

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
    normalized.includes("review") ||
    normalized.includes("processing")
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
      className={`inline-flex w-fit shrink-0 rounded-full border px-2 py-1 text-[7px] font-black uppercase tracking-[0.08em] ${classes}`}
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
      aria-busy="true"
      aria-label="Loading transactions"
    >
      {[1, 2, 3, 4, 5].map(
        (item) => (
          <div
            key={item}
            className="animate-pulse rounded-[21px] border border-[#e4e8ec] bg-[#fbfcfd] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-[#edf1f4]" />

              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="h-3.5 w-36 max-w-full rounded bg-[#edf1f4]" />

                <div className="h-2.5 w-60 max-w-full rounded bg-[#f0f3f5]" />

                <div className="h-2.5 w-24 rounded bg-[#f2f4f6]" />
              </div>

              <div className="hidden space-y-2 sm:block">
                <div className="ml-auto h-3.5 w-20 rounded bg-[#edf1f4]" />

                <div className="ml-auto h-2.5 w-14 rounded bg-[#f2f4f6]" />
              </div>
            </div>
          </div>
        ),
      )}
    </div>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyTransactions() {
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-[22px] border border-dashed border-[#dce3e9] bg-[#f9fafb] px-5 py-12">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8eef5] text-xl font-black text-[#55708c]">
          ↕
        </div>

        <h3 className="mt-5 text-sm font-black text-[#243a50]">
          No transactions yet
        </h3>

        <p className="mt-2 text-[10px] leading-5 text-[#98a4af]">
          Your deposits, withdrawals,
          earnings and other wallet
          activity will appear here.
        </p>

        <Link
          href="/deposit"
          className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0b1f3a] px-5 text-[9px] font-black text-white shadow-[0_8px_20px_rgba(11,31,58,.12)]"
        >
          Make your first deposit
          <span>→</span>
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
    <div className="flex min-h-[260px] items-center justify-center rounded-[22px] border border-dashed border-[#dce3e9] bg-[#f9fafb] px-5 py-12">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf2f7] text-lg text-[#7e90a1]">
          ⌕
        </div>

        <h3 className="mt-4 text-sm font-black text-[#243a50]">
          No matching transactions
        </h3>

        <p className="mt-2 text-[10px] leading-5 text-[#98a4af]">
          Try another search or choose
          another transaction filter.
        </p>

        <button
          type="button"
          onClick={onReset}
          className="mt-5 min-h-10 rounded-xl border border-[#dce3e9] bg-white px-4 text-[9px] font-black text-[#667789]"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}