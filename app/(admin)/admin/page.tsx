"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  approveAdminDeposit,
  approveAdminWithdrawal,
  getAdminDashboard,
  getAdminDeposits,
  getAdminWithdrawals,
  rejectAdminDeposit,
  rejectAdminWithdrawal,
  type AdminDashboardStats,
  type AdminDeposit,
  type AdminWithdrawal,
} from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] =
    useState<AdminDashboardStats | null>(null);

  const [deposits, setDeposits] =
    useState<AdminDeposit[]>([]);

  const [withdrawals, setWithdrawals] =
    useState<AdminWithdrawal[]>([]);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] =
    useState<string | null>(null);

  const [error, setError] = useState("");

  const [rejectModal, setRejectModal] = useState<{
    type: "deposit" | "withdrawal";
    id: number;
  } | null>(null);

  const [rejectReason, setRejectReason] =
    useState("");

  // ============================================================
  // LOAD DASHBOARD
  // ============================================================

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [
        dashboardStats,
        pendingDeposits,
        pendingWithdrawals,
      ] = await Promise.all([
        getAdminDashboard(),
        getAdminDeposits(),
        getAdminWithdrawals(),
      ]);

      setStats(dashboardStats);
      setDeposits(pendingDeposits);
      setWithdrawals(pendingWithdrawals);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load admin dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  // ============================================================
  // APPROVE DEPOSIT
  // ============================================================

  async function handleApproveDeposit(
    depositId: number,
  ) {
    try {
      setActionLoading(
        `deposit-approve-${depositId}`,
      );

      setError("");

      await approveAdminDeposit(depositId);

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to approve deposit.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  // ============================================================
  // APPROVE WITHDRAWAL
  // ============================================================

  async function handleApproveWithdrawal(
    withdrawalId: number,
  ) {
    try {
      setActionLoading(
        `withdrawal-approve-${withdrawalId}`,
      );

      setError("");

      await approveAdminWithdrawal(withdrawalId);

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to approve withdrawal.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  // ============================================================
  // REJECT REQUEST
  // ============================================================

  async function handleReject() {
    if (!rejectModal || !rejectReason.trim()) {
      return;
    }

    try {
      setActionLoading(
        `${rejectModal.type}-reject-${rejectModal.id}`,
      );

      setError("");

      if (rejectModal.type === "deposit") {
        await rejectAdminDeposit(
          rejectModal.id,
          rejectReason.trim(),
        );
      } else {
        await rejectAdminWithdrawal(
          rejectModal.id,
          rejectReason.trim(),
        );
      }

      setRejectModal(null);
      setRejectReason("");

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reject request.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  // ============================================================
  // PENDING REQUEST COUNT
  // ============================================================

  const pendingRequests = useMemo(
    () =>
      (stats?.pending_deposits ?? 0) +
      (stats?.pending_withdrawals ?? 0) +
      (stats?.pending_task_submissions ?? 0),
    [stats],
  );

  return (
    <main className="min-h-screen bg-[#f5f8f6] text-[#102018]">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#16834b]">
                PayNova administration
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                Admin Dashboard
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                Monitor your platform, manage wallet activity,
                investments, tasks, and review financial requests
                from one place.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Link
                href="/admin/users"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-xs font-black text-gray-700 transition hover:border-[#b9dfc9] hover:text-[#16834b]"
              >
                Manage users
              </Link>

              <Link
                href="/admin/settings"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#16834b] px-4 text-xs font-black text-white shadow-lg shadow-[#16834b]/15 transition hover:bg-[#116d3e]"
              >
                System settings
              </Link>
            </div>
          </div>
        </header>

        {/* ================================================== */}
        {/* ERROR */}
        {/* ================================================== */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-black text-red-800">
              Dashboard error
            </p>

            <p className="mt-1 break-words text-xs leading-5 text-red-700">
              {error}
            </p>
          </div>
        )}

        {/* ================================================== */}
        {/* OVERVIEW */}
        {/* ================================================== */}

        <section>
          <div className="mb-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
              Overview
            </p>

            <h2 className="mt-1 text-lg font-black tracking-tight">
              Platform performance
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

            <AdminStatCard
              label="Total users"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.total_users)
              }
              description="Registered accounts"
              icon="U"
            />

            <AdminStatCard
              label="Active users"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.active_users)
              }
              description="Currently active"
              icon="✓"
              positive
            />

            <AdminStatCard
              label="Pending deposits"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.pending_deposits,
                    )
              }
              description="Deposits awaiting review"
              icon="+"
              warning
            />

            <AdminStatCard
              label="Pending withdrawals"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.pending_withdrawals,
                    )
              }
              description="Withdrawals awaiting review"
              icon="−"
              warning
            />

          </div>
        </section>

        {/* ================================================== */}
        {/* FINANCIAL OVERVIEW */}
        {/* ================================================== */}

        <section className="mt-6">
          <div className="grid gap-3 lg:grid-cols-3">

            <FinancialCard
              title="Total wallet balance"
              value={
                loading
                  ? "—"
                  : formatNaira(
                      stats?.total_wallet_balance,
                    )
              }
              description="Main user wallet balances"
            />

            <FinancialCard
              title="Task balance"
              value={
                loading
                  ? "—"
                  : formatNaira(
                      stats?.total_task_balance,
                    )
              }
              description="Task earnings held by users"
            />

            <FinancialCard
              title="Investment balance"
              value={
                loading
                  ? "—"
                  : formatNaira(
                      stats?.total_investment_balance,
                    )
              }
              description="Investment balances"
            />

          </div>
        </section>

        {/* ================================================== */}
        {/* INVESTMENT + TASK OPERATIONS */}
        {/* ================================================== */}

        <section className="mt-6">
          <div className="mb-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
              Operations
            </p>

            <h2 className="mt-1 text-lg font-black tracking-tight">
              Investment & task management
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

            <ManagementStatCard
              href="/admin/investments"
              label="Total investments"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.total_investments,
                    )
              }
              description="All investment records"
              icon="I"
            />

            <ManagementStatCard
              href="/admin/investments"
              label="Active investments"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.active_investments,
                    )
              }
              description="Currently running investments"
              icon="↗"
              positive
            />

            <ManagementStatCard
              href="/admin/tasks"
              label="Active tasks"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.active_tasks,
                    )
              }
              description="Tasks currently available"
              icon="✓"
              positive
            />

            <ManagementStatCard
              href="/admin/tasks"
              label="Pending submissions"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.pending_task_submissions,
                    )
              }
              description="Task submissions awaiting review"
              icon="!"
              warning
            />

          </div>
        </section>

        {/* ================================================== */}
        {/* PENDING FINANCIAL REQUESTS */}
        {/* ================================================== */}

        <section className="mt-6 grid gap-5 xl:grid-cols-2">

          {/* ================================================== */}
          {/* DEPOSITS */}
          {/* ================================================== */}

          <AdminQueue
            title="Pending deposits"
            eyebrow="Wallet funding"
            count={
              stats?.pending_deposits ?? 0
            }
            emptyText="No deposits are waiting for review."
          >
            {deposits.slice(0, 5).map(
              (deposit) => (
                <DepositQueueCard
                  key={deposit.id}
                  deposit={deposit}
                  loading={
                    actionLoading ===
                    `deposit-approve-${deposit.id}`
                  }
                  onApprove={() =>
                    void handleApproveDeposit(
                      deposit.id,
                    )
                  }
                  onReject={() => {
                    setRejectModal({
                      type: "deposit",
                      id: deposit.id,
                    });

                    setRejectReason("");
                  }}
                />
              ),
            )}
          </AdminQueue>

          {/* ================================================== */}
          {/* WITHDRAWALS */}
          {/* ================================================== */}

          <AdminQueue
            title="Pending withdrawals"
            eyebrow="Payout requests"
            count={
              stats?.pending_withdrawals ?? 0
            }
            emptyText="No withdrawals are waiting for review."
          >
            {withdrawals.slice(0, 5).map(
              (withdrawal) => (
                <WithdrawalQueueCard
                  key={withdrawal.id}
                  withdrawal={withdrawal}
                  loading={
                    actionLoading ===
                    `withdrawal-approve-${withdrawal.id}`
                  }
                  onApprove={() =>
                    void handleApproveWithdrawal(
                      withdrawal.id,
                    )
                  }
                  onReject={() => {
                    setRejectModal({
                      type: "withdrawal",
                      id: withdrawal.id,
                    });

                    setRejectReason("");
                  }}
                />
              ),
            )}
          </AdminQueue>

        </section>

        {/* ================================================== */}
        {/* MANAGEMENT CENTER */}
        {/* ================================================== */}

        <section className="mt-6">
          <div className="rounded-[28px] border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#16834b]">
                  Administration
                </p>

                <h2 className="mt-2 text-lg font-black">
                  Management center
                </h2>

                <p className="mt-1 text-xs leading-5 text-gray-400">
                  Manage users, tasks, investments, wallet
                  operations, and platform settings.
                </p>
              </div>

              <div className="text-xs font-bold text-gray-400">
                Pending actions:{" "}
                <span className="text-[#102018]">
                  {loading
                    ? "—"
                    : formatNumber(
                        pendingRequests,
                      )}
                </span>
              </div>

            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

              <QuickAction
                href="/admin/users"
                title="Users"
                description="Manage user accounts"
                icon="U"
              />

              <QuickAction
                href="/admin/wallet"
                title="Wallet"
                description="Review deposits and withdrawals"
                icon="₦"
              />

              <QuickAction
                href="/admin/tasks"
                title="Task Management"
                description="Create and manage user tasks"
                icon="✓"
                featured
              />

              <QuickAction
                href="/admin/investments"
                title="Investment Management"
                description="Manage plans and investments"
                icon="I"
                featured
              />

              <QuickAction
                href="/admin/settings"
                title="Settings"
                description="Configure PayNova"
                icon="⚙"
              />

              <QuickAction
                href="/admin/logs"
                title="Audit logs"
                description="Review administrator activity"
                icon="≡"
              />

            </div>
          </div>
        </section>

        {/* ================================================== */}
        {/* REJECTION MODAL */}
        {/* ================================================== */}

        {rejectModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#07150e]/50 p-3 backdrop-blur-sm sm:items-center sm:p-6">

            <div className="w-full max-w-md rounded-[28px] bg-white p-5 shadow-2xl sm:p-6">

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-600">
                Administrator action
              </p>

              <h2 className="mt-2 text-xl font-black">
                Reject{" "}
                {rejectModal.type === "deposit"
                  ? "deposit"
                  : "withdrawal"}
                ?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Provide a reason. This reason will be stored
                with the request and shown to the user.
              </p>

              <textarea
                value={rejectReason}
                onChange={(event) =>
                  setRejectReason(
                    event.target.value,
                  )
                }
                rows={4}
                maxLength={1000}
                placeholder="Enter rejection reason..."
                className="mt-5 w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm outline-none transition focus:border-[#16834b] focus:bg-white focus:ring-4 focus:ring-[#16834b]/10"
              />

              <div className="mt-2 text-right text-[10px] font-bold text-gray-400">
                {rejectReason.length}/1000
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">

                <button
                  type="button"
                  onClick={() => {
                    setRejectModal(null);
                    setRejectReason("");
                  }}
                  className="min-h-11 rounded-xl border border-gray-200 bg-white text-xs font-black text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={
                    !rejectReason.trim() ||
                    actionLoading !== null
                  }
                  onClick={() =>
                    void handleReject()
                  }
                  className="min-h-11 rounded-xl bg-red-600 px-4 text-xs font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading
                    ? "Rejecting..."
                    : "Reject"}
                </button>

              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}


/* ============================================================
   STAT CARD
============================================================ */

function AdminStatCard({
  label,
  value,
  description,
  icon,
  positive = false,
  warning = false,
}: {
  label: string;
  value: string;
  description: string;
  icon: string;
  positive?: boolean;
  warning?: boolean;
}) {
  const iconClasses = warning
    ? "bg-amber-50 text-amber-600"
    : positive
      ? "bg-[#eaf7f0] text-[#16834b]"
      : "bg-gray-100 text-gray-500";

  return (
    <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">

      <div className="flex items-start justify-between gap-4">

        <div className="min-w-0">

          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-black tracking-[-0.04em]">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            {description}
          </p>

        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${iconClasses}`}
        >
          {icon}
        </div>

      </div>
    </div>
  );
}


/* ============================================================
   FINANCIAL CARD
============================================================ */

function FinancialCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">

      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
        {title}
      </p>

      <p className="mt-3 break-words text-xl font-black tracking-[-0.035em] sm:text-2xl">
        {value}
      </p>

      <p className="mt-1 text-xs leading-5 text-gray-400">
        {description}
      </p>

    </div>
  );
}


/* ============================================================
   MANAGEMENT STAT CARD
============================================================ */

function ManagementStatCard({
  href,
  label,
  value,
  description,
  icon,
  positive = false,
  warning = false,
}: {
  href: string;
  label: string;
  value: string;
  description: string;
  icon: string;
  positive?: boolean;
  warning?: boolean;
}) {
  const iconClasses = warning
    ? "bg-amber-50 text-amber-600"
    : positive
      ? "bg-[#eaf7f0] text-[#16834b]"
      : "bg-gray-100 text-gray-500";

  return (
    <Link
      href={href}
      className="group rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#b9dfc9] hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">

        <div className="min-w-0">

          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-black tracking-[-0.04em]">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            {description}
          </p>

        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black transition group-hover:scale-105 ${iconClasses}`}
        >
          {icon}
        </div>

      </div>

      <div className="mt-4 flex items-center gap-1 text-[10px] font-black text-[#16834b] opacity-0 transition group-hover:opacity-100">
        Open management
        <span>→</span>
      </div>
    </Link>
  );
}


/* ============================================================
   ADMIN QUEUE
============================================================ */

function AdminQueue({
  title,
  eyebrow,
  count,
  emptyText,
  children,
}: {
  title: string;
  eyebrow: string;
  count: number;
  emptyText: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm">

      <div className="border-b border-gray-100 p-5 sm:p-6">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#16834b]">
              {eyebrow}
            </p>

            <h2 className="mt-2 text-lg font-black">
              {title}
            </h2>

          </div>

          <div className="flex w-fit items-center gap-2">

            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-black text-amber-700">
              {count} pending
            </span>

          </div>

        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">

        {count === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-[#fbfcfb] px-5 py-10 text-center">

            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf7f0] text-sm font-black text-[#16834b]">
              ✓
            </div>

            <p className="mt-3 text-sm font-black">
              All clear
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-400">
              {emptyText}
            </p>

          </div>
        ) : (
          children
        )}

      </div>
    </section>
  );
}


/* ============================================================
   DEPOSIT CARD
============================================================ */

function DepositQueueCard({
  deposit,
  loading,
  onApprove,
  onReject,
}: {
  deposit: AdminDeposit;
  loading: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-[#fbfcfb] p-4">

      <div className="flex items-start gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf7f0] text-sm font-black text-[#16834b]">
          +
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

            <div className="min-w-0">

              <p className="text-sm font-black">
                Deposit #{deposit.id}
              </p>

              <p className="mt-1 break-all text-[10px] font-bold text-gray-400">
                {deposit.reference}
              </p>

              {deposit.payment_reference && (
                <p className="mt-1 break-all text-[10px] text-gray-400">
                  Payment:{" "}
                  {deposit.payment_reference}
                </p>
              )}

            </div>

            <p className="shrink-0 text-sm font-black text-[#16834b] sm:text-right">
              +{formatNaira(deposit.amount)}
            </p>

          </div>

          <div className="mt-3 flex flex-wrap gap-2">

            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[9px] font-black text-gray-500">
              User #{deposit.user_id}
            </span>

            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-black text-amber-700">
              Pending
            </span>

          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">

            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-200 bg-white px-3 text-[10px] font-black text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="min-h-10 rounded-xl bg-[#16834b] px-3 text-[10px] font-black text-white transition hover:bg-[#116d3e] disabled:opacity-50"
            >
              {loading
                ? "Approving..."
                : "Approve"}
            </button>

          </div>

        </div>
      </div>
    </article>
  );
}


/* ============================================================
   WITHDRAWAL CARD
============================================================ */

function WithdrawalQueueCard({
  withdrawal,
  loading,
  onApprove,
  onReject,
}: {
  withdrawal: AdminWithdrawal;
  loading: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-[#fbfcfb] p-4">

      <div className="flex items-start gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-black text-red-600">
          −
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

            <div className="min-w-0">

              <p className="text-sm font-black">
                Withdrawal #{withdrawal.id}
              </p>

              <p className="mt-1 break-all text-[10px] font-bold text-gray-400">
                {withdrawal.reference}
              </p>

              <p className="mt-1 text-[10px] text-gray-400">
                {formatTransactionType(
                  withdrawal.balance_type,
                )}{" "}
                balance
              </p>

            </div>

            <p className="shrink-0 text-sm font-black text-red-600 sm:text-right">
              −{formatNaira(withdrawal.amount)}
            </p>

          </div>

          <div className="mt-3 flex flex-wrap gap-2">

            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[9px] font-black text-gray-500">
              User #{withdrawal.user_id}
            </span>

            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-black text-amber-700">
              Pending
            </span>

          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">

            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-200 bg-white px-3 text-[10px] font-black text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="min-h-10 rounded-xl bg-[#16834b] px-3 text-[10px] font-black text-white transition hover:bg-[#116d3e] disabled:opacity-50"
            >
              {loading
                ? "Approving..."
                : "Approve"}
            </button>

          </div>

        </div>
      </div>
    </article>
  );
}


/* ============================================================
   QUICK ACTION
============================================================ */

function QuickAction({
  href,
  title,
  description,
  icon,
  featured = false,
}: {
  href: string;
  title: string;
  description: string;
  icon: string;
  featured?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-sm ${
        featured
          ? "border-[#d4ebdd] bg-[#f4fbf7] hover:border-[#9ed0b3] hover:bg-white"
          : "border-gray-100 bg-[#fbfcfb] hover:border-[#b9dfc9] hover:bg-white"
      }`}
    >

      <div className="flex items-start gap-3">

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black transition group-hover:bg-[#16834b] group-hover:text-white ${
            featured
              ? "bg-[#dff3e7] text-[#16834b]"
              : "bg-[#eaf7f0] text-[#16834b]"
          }`}
        >
          {icon}
        </div>

        <div className="min-w-0">

          <p className="text-sm font-black">
            {title}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-400">
            {description}
          </p>

        </div>

      </div>
    </Link>
  );
}


/* ============================================================
   HELPERS
============================================================ */

function formatNaira(
  value: string | number | undefined,
) {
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


function formatNumber(
  value: number | undefined,
) {
  return new Intl.NumberFormat("en-NG").format(
    Number(value ?? 0),
  );
}


function formatTransactionType(
  value: string,
) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}