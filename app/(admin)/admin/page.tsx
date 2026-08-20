"use client";

import { useEffect, useState } from "react";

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
  href?: string;
};

function StatCard({
  label,
  value,
  description,
  icon,
}: StatCardProps) {
  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </p>

          <p className="mt-2 text-2xl font-black tracking-tight text-gray-950">
            {value}
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#635BFF]/10 text-lg font-black text-[#635BFF] transition group-hover:bg-[#635BFF] group-hover:text-white">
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
          className="h-[132px] animate-pulse rounded-2xl border border-gray-200 bg-white"
        />
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found."
          );
        }

        const response = await fetch(
          "/api/admin/dashboard",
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
          const data = await response.json().catch(
            () => null
          );

          throw new Error(
            data?.detail ||
              "Unable to load admin dashboard."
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
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="min-h-screen">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                    System operational
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Admin Dashboard
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Monitor PayNova users, financial activity,
                  investments, and task verification from one
                  central control panel.
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                  Administration
                </p>

                <p className="mt-1 text-sm font-bold text-gray-900">
                  PayNova Control Center
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================== */}
      {/* CONTENT */}
      {/* ================================================== */}

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* ERROR */}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-sm font-black text-red-800">
                    Dashboard unavailable
                  </p>

                  <p className="mt-1 text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================================================== */}
          {/* MAIN STATS */}
          {/* ================================================== */}

          {loading ? (
            <DashboardSkeleton />
          ) : stats ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Users"
                value={stats.total_users}
                description={`${stats.active_users} active accounts`}
                icon="◉"
              />

              <StatCard
                label="Active Users"
                value={stats.active_users}
                description={`${stats.inactive_users} inactive accounts`}
                icon="✓"
              />

              <StatCard
                label="Total Deposits"
                value={stats.total_deposits}
                description={`${stats.pending_deposits} awaiting review`}
                icon="↓"
              />

              <StatCard
                label="Pending Deposits"
                value={stats.pending_deposits}
                description="Requires administration"
                icon="!"
              />

              <StatCard
                label="Total Withdrawals"
                value={stats.total_withdrawals}
                description={`${stats.pending_withdrawals} pending requests`}
                icon="↑"
              />

              <StatCard
                label="Pending Withdrawals"
                value={stats.pending_withdrawals}
                description="Requires administration"
                icon="!"
              />

              <StatCard
                label="Investments"
                value={stats.total_investments}
                description={`${stats.active_investments} currently active`}
                icon="◒"
              />

              <StatCard
                label="Task Proofs"
                value={stats.pending_task_proofs}
                description="Waiting for verification"
                icon="✓"
              />
            </div>
          ) : null}

          {/* ================================================== */}
          {/* QUICK ACTIONS */}
          {/* ================================================== */}

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-lg font-black tracking-tight text-gray-950">
                Quick actions
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                Jump directly to areas requiring attention.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <a
                href="/admin/deposits"
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-lg font-black text-emerald-600">
                    ↓
                  </div>

                  <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
                    →
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-black text-gray-950">
                  Review deposits
                </h3>

                <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
                  Review and process incoming deposit
                  confirmations.
                </p>
              </a>

              <a
                href="/admin/withdrawals"
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-lg font-black text-orange-600">
                    ↑
                  </div>

                  <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
                    →
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-black text-gray-950">
                  Process withdrawals
                </h3>

                <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
                  Manage pending withdrawal requests and
                  payouts.
                </p>
              </a>

              <a
                href="/admin/tasks"
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg font-black text-blue-600">
                    ✓
                  </div>

                  <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
                    →
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-black text-gray-950">
                  Verify task proofs
                </h3>

                <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
                  Review submitted task evidence and approve
                  rewards.
                </p>
              </a>

              <a
                href="/admin/users"
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-lg font-black text-purple-600">
                    ◉
                  </div>

                  <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
                    →
                  </span>
                </div>

                <h3 className="mt-5 text-sm font-black text-gray-950">
                  Manage users
                </h3>

                <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
                  Search accounts and manage user access.
                </p>
              </a>
            </div>
          </section>

          {/* ================================================== */}
          {/* SYSTEM STATUS */}
          {/* ================================================== */}

          <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                  Platform status
                </p>

                <h2 className="mt-2 text-lg font-black text-gray-950">
                  Everything is under control
                </h2>

                <p className="mt-1 text-sm font-medium text-gray-400">
                  PayNova administration services are ready
                  for management.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

                <span className="text-xs font-black text-emerald-700">
                  Operational
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}