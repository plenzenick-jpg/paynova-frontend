"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  getTransactions,
  Transaction,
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
            : "Unable to load transactions.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadTransactions();
  }, []);

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0a1020]">
      <div className="mx-auto max-w-[1100px] px-5 py-8 sm:px-8 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-400">
              Wallet activity
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.045em]">
              Transactions
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View your recent deposits, withdrawals,
              earnings and other wallet activity.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex w-fit rounded-xl bg-gray-950 px-4 py-2.5 text-xs font-black text-white transition hover:bg-gray-800"
          >
            ← Dashboard
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <section className="mt-8 overflow-hidden rounded-[26px] border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-black">
              Transaction history
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Your latest wallet transactions.
            </p>
          </div>

          <div className="p-5">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-2xl bg-gray-100"
                  />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="flex min-h-[260px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-xl font-black text-gray-400">
                    ₦
                  </div>

                  <p className="mt-4 text-sm font-bold text-gray-700">
                    No transactions yet
                  </p>

                  <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">
                    Your deposits, withdrawals, earnings
                    and other wallet activity will appear
                    here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <TransactionRow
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

function TransactionRow({
  transaction,
}: {
  transaction: Transaction;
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
        {formatNaira(Math.abs(amount))}
      </p>
    </div>
  );
}

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTransactionType(type: string) {
  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}