"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { getToken } from "@/lib/auth";

type DashboardStats = {
  total_users: number;
  active_users: number;
  inactive_users: number;
  total_deposits: number;
  pending_deposits: number;
  total_withdrawals: number;
  pending_withdrawals: number;
  total_investments: number;
  active_investments: number;
  pending_task_proofs: number;
};

type StatCardProps = {
  label: string;
  value: string | number;
  description: string;
  icon: string;
  tone?: "purple" | "green" | "orange" | "blue" | "red";
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

function StatCard({
  label,
  value,
  description,
  icon,
  tone = "purple",
}: StatCardProps) {
  const tones = {
    purple: {
      icon: "bg-[#635BFF]/10 text-[#635BFF] group-hover:bg-[#635BFF]",
      value: "text-gray-950",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600",
      value: "text-gray-950",
    },
    orange: {
      icon: "bg-orange-50 text-orange-600 group-hover:bg-orange-600",
      value: "text-gray-950",
    },
    blue: {
      icon: "bg-blue-50 text-blue-600 group-hover:bg-blue-600",
      value: "text-gray-950",
    },
    red: {
      icon: "bg-red-50 text-red-600 group-hover:bg-red-600",
      value: "text-gray-950",
    },
  };

  const currentTone = tones[tone];

  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p
            className={`mt-3 text-2xl font-black tracking-[-0.03em] ${currentTone.value}`}
          >
            {value}
          </p>

          <p className="mt-1.5 text-xs font-medium leading-5 text-gray-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-black transition duration-200 group-hover:text-white ${currentTone.icon}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="h-[145px] animate-pulse rounded-2xl border border-gray-200 bg-white"
        />
      ))}
    </div>
  );
}

function QuickAction({
  href,
  title,
  description,
  icon,
  tone,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
  tone: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#635BFF]/25 hover:shadow-md sm:p-6"
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-base font-black ${tone}`}
        >
          {icon}
        </div>

        <span className="text-lg text-gray-300 transition duration-200 group-hover:translate-x-1 group-hover:text-[#635BFF]">
          →
        </span>
      </div>

      <h3 className="mt-5 text-sm font-black text-gray-950">
        {title}
      </h3>

      <p className="mt-1.5 text-xs font-medium leading-5 text-gray-400">
        {description}
      </p>
    </Link>
  );
}

function AttentionCard({
  href,
  label,
  value,
  description,
  icon,
  tone,
}: {
  href: string;
  label: string;
  value: number;
  description: string;
  icon: string;
  tone: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black ${tone}`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-black text-gray-950">
            {label}
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="text-xl font-black text-gray-950">
          {value}
        </span>

        <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
          →
        </span>
      </div>
    </Link>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found."
          );
        }

        const response = await fetch(
          `${API_BASE_URL}/admin/dashboard`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          const data = await response
            .json()
            .catch(() => null);

          throw new Error(
            typeof data?.detail === "string"
              ? data.detail
              : "Unable to load admin dashboard."
          );
        }

        const data =
          (await response.json()) as DashboardStats;

        setStats(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const userActivity = useMemo(() => {
    if (!stats || stats.total_users <= 0) {
      return 0;
    }

    return Math.round(
      (stats.active_users / stats.total_users) * 100
    );
  }, [stats]);

  const attentionCount = useMemo(() => {
    if (!stats) {
      return 0;
    }

    return (
      stats.pending_deposits +
      stats.pending_withdrawals +
      stats.pending_task_proofs
    );
  }, [stats]);

  return (
    <div className="min-h-screen bg-[#f7f9fc]">
      {/* HEADER */}
      <header className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.08)]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                    System operational
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.045em] text-gray-950 sm:text-4xl">
                  Admin Dashboard
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Monitor PayNova activity, manage financial
                  operations, and keep the platform running
                  smoothly from one central workspace.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                    Pending attention
                  </p>

                  <p className="mt-1 text-lg font-black text-gray-950">
                    {loading ? "—" : attentionCount}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => loadDashboard(true)}
                  disabled={loading || refreshing}
                  className="rounded-2xl bg-gray-950 px-5 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {refreshing
                    ? "Refreshing..."
                    : "Refresh data"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <main className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* ERROR */}
          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-black text-red-800">
                    Dashboard unavailable
                  </p>

                  <p className="mt-1 text-sm font-medium leading-5 text-red-600">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={() => loadDashboard()}
                    className="mt-3 text-xs font-black text-red-700 underline underline-offset-2"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* OVERVIEW */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                  Platform overview
                </p>

                <h2 className="mt-1.5 text-lg font-black tracking-tight text-gray-950">
                  Performance snapshot
                </h2>
              </div>

              {stats && (
                <span className="hidden text-xs font-bold text-gray-400 sm:block">
                  Live platform statistics
                </span>
              )}
            </div>

            {loading ? (
              <DashboardSkeleton />
            ) : stats ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Total users"
                  value={stats.total_users}
                  description={`${stats.active_users} active accounts`}
                  icon="◉"
                  tone="purple"
                />

                <StatCard
                  label="Active users"
                  value={stats.active_users}
                  description={`${userActivity}% of all accounts active`}
                  icon="✓"
                  tone="green"
                />

                <StatCard
                  label="Total deposits"
                  value={stats.total_deposits}
                  description={`${stats.pending_deposits} awaiting review`}
                  icon="↓"
                  tone="green"
                />

                <StatCard
                  label="Pending deposits"
                  value={stats.pending_deposits}
                  description="Requires administration"
                  icon="!"
                  tone="orange"
                />

                <StatCard
                  label="Total withdrawals"
                  value={stats.total_withdrawals}
                  description={`${stats.pending_withdrawals} pending requests`}
                  icon="↑"
                  tone="orange"
                />

                <StatCard
                  label="Pending withdrawals"
                  value={stats.pending_withdrawals}
                  description="Requires administration"
                  icon="!"
                  tone="red"
                />

                <StatCard
                  label="Investments"
                  value={stats.total_investments}
                  description={`${stats.active_investments} currently active`}
                  icon="◒"
                  tone="blue"
                />

                <StatCard
                  label="Task proofs"
                  value={stats.pending_task_proofs}
                  description="Waiting for verification"
                  icon="✓"
                  tone="purple"
                />
              </div>
            ) : null}
          </section>

          {/* NEEDS ATTENTION */}
          {stats && (
            <section className="mt-8">
              <div className="mb-4">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                  Administration queue
                </p>

                <h2 className="mt-1.5 text-lg font-black tracking-tight text-gray-950">
                  Needs your attention
                </h2>

                <p className="mt-1 text-sm font-medium text-gray-400">
                  Review pending operations before they build
                  up.
                </p>
              </div>

              {attentionCount === 0 ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-black text-emerald-600">
                      ✓
                    </div>

                    <div>
                      <p className="text-sm font-black text-emerald-800">
                        All caught up
                      </p>

                      <p className="mt-1 text-xs font-medium text-emerald-700">
                        There are no pending administrative
                        operations right now.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-3">
                  <AttentionCard
                    href="/admin/deposits"
                    label="Pending deposits"
                    value={stats.pending_deposits}
                    description="Deposit confirmations waiting for review"
                    icon="↓"
                    tone="bg-emerald-50 text-emerald-600"
                  />

                  <AttentionCard
                    href="/admin/withdrawals"
                    label="Pending withdrawals"
                    value={stats.pending_withdrawals}
                    description="Withdrawal requests waiting for action"
                    icon="↑"
                    tone="bg-orange-50 text-orange-600"
                  />

                  <AttentionCard
                    href="/admin/tasks"
                    label="Pending task proofs"
                    value={stats.pending_task_proofs}
                    description="Submitted task evidence waiting for verification"
                    icon="✓"
                    tone="bg-blue-50 text-blue-600"
                  />
                </div>
              )}
            </section>
          )}

          {/* QUICK ACTIONS */}
          <section className="mt-8">
            <div className="mb-4">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                Management
              </p>

              <h2 className="mt-1.5 text-lg font-black tracking-tight text-gray-950">
                Quick actions
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                Access the most important administration
                areas.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <QuickAction
                href="/admin/deposits"
                title="Manage deposits"
                description="Review and process incoming deposit confirmations."
                icon="↓"
                tone="bg-emerald-50 text-emerald-600"
              />

              <QuickAction
                href="/admin/withdrawals"
                title="Manage withdrawals"
                description="Review withdrawal requests and process payouts."
                icon="↑"
                tone="bg-orange-50 text-orange-600"
              />

              <QuickAction
                href="/admin/wallets"
                title="Manage wallets"
                description="Review balances and perform authorized wallet adjustments."
                icon="₦"
                tone="bg-[#635BFF]/10 text-[#635BFF]"
              />

              <QuickAction
                href="/admin/users"
                title="Manage users"
                description="Search accounts and manage user access and status."
                icon="◉"
                tone="bg-purple-50 text-purple-600"
              />
            </div>
          </section>

          {/* PLATFORM HEALTH */}
          <section className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                    Platform status
                  </p>

                  <h2 className="mt-2 text-lg font-black tracking-tight text-gray-950">
                    PayNova is operational
                  </h2>

                  <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
                    Core administration services are available
                    and ready for management.
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

                  <span className="text-xs font-black text-emerald-700">
                    Operational
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3 border-t border-gray-100 pt-5 sm:grid-cols-3">
                <div className="rounded-xl bg-gray-50 px-4 py-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                    User accounts
                  </p>

                  <p className="mt-1 text-sm font-black text-gray-950">
                    {stats
                      ? `${stats.active_users} active`
                      : "—"}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 px-4 py-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                    Investments
                  </p>

                  <p className="mt-1 text-sm font-black text-gray-950">
                    {stats
                      ? `${stats.active_investments} active`
                      : "—"}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 px-4 py-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                    Admin queue
                  </p>

                  <p className="mt-1 text-sm font-black text-gray-950">
                    {loading ? "—" : attentionCount}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}