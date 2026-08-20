"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  getWallet,
  getWalletDashboard,
  Wallet,
  WalletDashboard,
} from "@/lib/api";

interface BalanceCardProps {
  label: string;
  value: string;
  description: string;
  icon: string;
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [dashboard, setDashboard] =
    useState<WalletDashboard | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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
    wallet?.available_balance ?? 0,
  );

  const totalBalance = Number(
    dashboard?.total_balance ??
      mainBalance +
        taskBalance +
        investmentBalance,
  );

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0a1020]">
      <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 lg:py-10">

        {/* HEADER */}

        <section>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#635BFF]">
            Your wallet
          </p>

          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                Wallet
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
                Manage your PayNova funds, balances and
                wallet activity from one place.
              </p>
            </div>

            <div className="flex gap-3">
              <Link
                href="/deposit"
                className="rounded-xl bg-[#635BFF] px-5 py-3 text-xs font-black text-white shadow-lg shadow-[#635BFF]/20 transition hover:-translate-y-0.5 hover:bg-[#554ce8]"
              >
                Deposit
              </Link>

              <Link
                href="/withdrawals"
                className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-xs font-black text-gray-900 transition hover:-translate-y-0.5 hover:border-gray-300"
              >
                Withdraw
              </Link>
            </div>
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* TOTAL BALANCE */}

        <section className="mt-8">
          <div className="relative overflow-hidden rounded-[30px] bg-gray-950 p-7 text-white shadow-xl shadow-gray-950/10 sm:p-9">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#635BFF]/30 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/40">
                    Total wallet balance
                  </p>

                  <p className="mt-1 text-xs text-white/30">
                    All PayNova wallet balances
                  </p>
                </div>

                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-black text-white/50">
                  NGN
                </span>
              </div>

              <p className="mt-6 text-4xl font-black tracking-[-0.055em] sm:text-5xl">
                {loading
                  ? "Loading..."
                  : formatNaira(totalBalance)}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/deposit"
                  className="rounded-xl bg-white px-5 py-3 text-xs font-black text-gray-950 transition hover:bg-gray-100"
                >
                  Add funds
                </Link>

                <Link
                  href="/transactions"
                  className="rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-xs font-black text-white transition hover:bg-white/15"
                >
                  View transactions
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* BALANCE BREAKDOWN */}

        <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <BalanceCard
            label="Main balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(mainBalance)
            }
            description="Primary wallet funds"
            icon="₦"
          />

          <BalanceCard
            label="Task balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(taskBalance)
            }
            description="Task earnings"
            icon="✓"
          />

          <BalanceCard
            label="Investment balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(investmentBalance)
            }
            description="Investment funds"
            icon="↗"
          />

          <BalanceCard
            label="Available"
            value={
              loading
                ? "Loading..."
                : formatNaira(availableBalance)
            }
            description="Currently available"
            icon="●"
          />
        </section>

        {/* WALLET INFORMATION */}

        <section className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">

          {/* AVAILABLE FUNDS */}

          <div className="rounded-[26px] border border-gray-200 bg-white p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#635BFF]">
                  Available funds
                </p>

                <h2 className="mt-2 text-xl font-black tracking-tight">
                  Ready to use
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Funds currently available for supported
                  PayNova actions.
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635BFF]/10 text-lg font-black text-[#635BFF]">
                ₦
              </div>
            </div>

            <div className="mt-7 rounded-2xl bg-gray-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Available balance
              </p>

              <p className="mt-2 text-3xl font-black tracking-[-0.04em]">
                {loading
                  ? "Loading..."
                  : formatNaira(availableBalance)}
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link
                href="/deposit"
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/5"
              >
                Deposit funds
                <span className="text-[#635BFF]">
                  →
                </span>
              </Link>

              <Link
                href="/withdrawals"
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/5"
              >
                Withdraw funds
                <span className="text-[#635BFF]">
                  →
                </span>
              </Link>
            </div>
          </div>

          {/* WALLET STATUS */}

          <div className="rounded-[26px] border border-gray-200 bg-white p-6">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#635BFF]">
              Wallet status
            </p>

            <div className="mt-5 space-y-4">
              <StatusRow
                label="Wallet"
                value="Active"
                positive
              />

              <StatusRow
                label="Pending deposits"
                value={String(
                  dashboard?.pending_deposits ?? 0,
                )}
                positive={
                  (dashboard?.pending_deposits ?? 0) ===
                  0
                }
              />

              <StatusRow
                label="Pending withdrawals"
                value={String(
                  dashboard?.pending_withdrawals ?? 0,
                )}
                positive={
                  (dashboard?.pending_withdrawals ?? 0) ===
                  0
                }
              />
            </div>

            <Link
              href="/transactions"
              className="mt-7 flex items-center justify-between rounded-xl bg-gray-950 px-4 py-3 text-xs font-black text-white transition hover:bg-gray-800"
            >
              View wallet activity
              <span>→</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function BalanceCard({
  label,
  value,
  description,
  icon,
}: BalanceCardProps) {
  return (
    <div className="rounded-[22px] border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-200/40">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-[-0.035em]">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-sm font-black text-gray-500">
          {icon}
        </div>
      </div>

      <p className="mt-2 text-xs font-medium text-gray-400">
        {description}
      </p>
    </div>
  );
}

function StatusRow({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0">
      <span className="text-sm font-semibold text-gray-500">
        {label}
      </span>

      <span
        className={`rounded-full px-3 py-1 text-[10px] font-black ${
          positive
            ? "bg-emerald-50 text-emerald-600"
            : "bg-amber-50 text-amber-600"
        }`}
      >
        {value}
      </span>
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