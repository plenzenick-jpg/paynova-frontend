"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";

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

/* ============================================================
   PAYNOVA V2 — ADMIN DASHBOARD
============================================================ */

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [deposits, setDeposits] = useState<AdminDeposit[]>([]);
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [rejectModal, setRejectModal] = useState<{
    type: "deposit" | "withdrawal";
    id: number;
  } | null>(null);

  const [rejectReason, setRejectReason] = useState("");

  /* ==========================================================
     LOAD DASHBOARD
  ========================================================== */

  async function loadDashboard(options?: { silent?: boolean }) {
    try {
      if (options?.silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [dashboardStats, pendingDeposits, pendingWithdrawals] =
        await Promise.all([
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
          : "Unable to load the admin dashboard.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  /* ==========================================================
     APPROVE DEPOSIT
  ========================================================== */

  async function handleApproveDeposit(depositId: number) {
    try {
      setActionLoading(`deposit-approve-${depositId}`);
      setError("");

      await approveAdminDeposit(depositId);
      await loadDashboard({ silent: true });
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

  /* ==========================================================
     APPROVE WITHDRAWAL
  ========================================================== */

  async function handleApproveWithdrawal(withdrawalId: number) {
    try {
      setActionLoading(`withdrawal-approve-${withdrawalId}`);
      setError("");

      await approveAdminWithdrawal(withdrawalId);
      await loadDashboard({ silent: true });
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

  /* ==========================================================
     OPEN REJECTION
  ========================================================== */

  function openRejectModal(
    type: "deposit" | "withdrawal",
    id: number,
  ) {
    setRejectModal({ type, id });
    setRejectReason("");
  }

  /* ==========================================================
     REJECT REQUEST
  ========================================================== */

  async function handleReject() {
    if (!rejectModal || !rejectReason.trim()) {
      return;
    }

    try {
      setActionLoading(`${rejectModal.type}-reject-${rejectModal.id}`);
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

      closeRejectModal();
      await loadDashboard({ silent: true });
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

  function closeRejectModal() {
    setRejectModal(null);
    setRejectReason("");
  }

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const pendingRequests = useMemo(() => {
    return (
      (stats?.pending_deposits ?? 0) +
      (stats?.pending_withdrawals ?? 0) +
      (stats?.pending_task_submissions ?? 0)
    );
  }, [stats]);

  const totalPendingMoneyRequests = useMemo(() => {
    return (
      (stats?.pending_deposits ?? 0) +
      (stats?.pending_withdrawals ?? 0)
    );
  }, [stats]);

  return (
    <main className="min-h-screen bg-[#080b0a] text-white">
      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute right-0 top-[30%] h-[360px] w-[360px] rounded-full bg-emerald-500/5 blur-[120px]" />
        <div className="absolute bottom-0 left-[40%] h-[300px] w-[300px] rounded-full bg-blue-500/5 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ====================================================
            TOP BAR
        ==================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                  P
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova
                  </p>

                  <p className="text-[10px] font-bold text-white/35">
                    Administration
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    V2 Control Center
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1 text-[9px] font-black text-emerald-300">
                    System online
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Admin Dashboard
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45">
                  A central command center for monitoring PayNova,
                  managing financial requests, and controlling platform
                  operations.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void loadDashboard({ silent: true })}
                disabled={refreshing}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-black text-white/75 transition hover:border-white/20 hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className={refreshing ? "animate-spin" : ""}>
                  ↻
                </span>

                {refreshing ? "Refreshing..." : "Refresh"}
              </button>

              <Link
                href="/admin/users"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-black text-white/75 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-white"
              >
                Manage users
              </Link>

              <Link
                href="/admin/settings"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-500 px-4 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400"
              >
                Settings
              </Link>
            </div>
          </div>
        </header>

        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm text-red-300">
                !
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black text-red-300">
                  Dashboard error
                </p>

                <p className="mt-1 break-words text-xs leading-5 text-red-200/60">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================
            QUICK OVERVIEW
        ==================================================== */}

        <section>
          <SectionHeading
            eyebrow="Platform overview"
            title="At a glance"
            description="Important platform metrics and pending activity."
          />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <V2StatCard
              label="Total users"
              value={
                loading ? "—" : formatNumber(stats?.total_users)
              }
              description="Registered accounts"
              icon="U"
            />

            <V2StatCard
              label="Active users"
              value={
                loading ? "—" : formatNumber(stats?.active_users)
              }
              description="Currently active accounts"
              icon="✓"
              tone="green"
            />

            <V2StatCard
              label="Pending deposits"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.pending_deposits)
              }
              description="Awaiting administrator review"
              icon="+"
              tone="purple"
            />

            <V2StatCard
              label="Pending withdrawals"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.pending_withdrawals)
              }
              description="Awaiting administrator review"
              icon="−"
              tone="orange"
            />
          </div>
        </section>

        {/* ====================================================
            FINANCIAL SNAPSHOT
        ==================================================== */}

        <section className="mt-7">
          <SectionHeading
            eyebrow="Financial snapshot"
            title="Wallet position"
            description="Current balances across the PayNova ecosystem."
          />

          <div className="grid gap-3 lg:grid-cols-3">
            <FinancialCardV2
              title="Total wallet balance"
              value={
                loading
                  ? "—"
                  : formatNaira(stats?.total_wallet_balance)
              }
              description="Main user wallet balances"
              icon="₦"
              tone="green"
            />

            <FinancialCardV2
              title="Task balance"
              value={
                loading
                  ? "—"
                  : formatNaira(stats?.total_task_balance)
              }
              description="Task earnings held by users"
              icon="✓"
              tone="purple"
            />

            <FinancialCardV2
              title="Investment balance"
              value={
                loading
                  ? "—"
                  : formatNaira(
                      stats?.total_investment_balance,
                    )
              }
              description="Funds allocated to investments"
              icon="↗"
              tone="blue"
            />
          </div>
        </section>

        {/* ====================================================
            OPERATIONS
        ==================================================== */}

        <section className="mt-7">
          <SectionHeading
            eyebrow="Operations"
            title="Platform management"
            description="Jump directly into the areas that require attention."
          />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ManagementCard
              href="/admin/investments"
              label="Total investments"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.total_investments)
              }
              description="All investment records"
              icon="I"
            />

            <ManagementCard
              href="/admin/investments"
              label="Active investments"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.active_investments)
              }
              description="Currently running"
              icon="↗"
              tone="green"
            />

            <ManagementCard
              href="/admin/tasks"
              label="Active tasks"
              value={
                loading
                  ? "—"
                  : formatNumber(stats?.active_tasks)
              }
              description="Tasks available to users"
              icon="✓"
              tone="purple"
            />

            <ManagementCard
              href="/admin/tasks"
              label="Pending submissions"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.pending_task_submissions,
                    )
              }
              description="Task reviews required"
              icon="!"
              tone="orange"
            />
          </div>
        </section>

        {/* ====================================================
            REQUEST CENTER
        ==================================================== */}

        <section className="mt-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Request center"
              title="Financial approvals"
              description="Review deposits and withdrawals waiting for action."
            />

            <div className="flex gap-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                <p className="text-[9px] font-black uppercase tracking-wider text-white/30">
                  Money requests
                </p>

                <p className="mt-1 text-sm font-black text-white">
                  {loading
                    ? "—"
                    : formatNumber(
                        totalPendingMoneyRequests,
                      )}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                <p className="text-[9px] font-black uppercase tracking-wider text-white/30">
                  All pending
                </p>

                <p className="mt-1 text-sm font-black text-violet-300">
                  {loading
                    ? "—"
                    : formatNumber(pendingRequests)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <RequestQueue
              title="Pending deposits"
              eyebrow="Wallet funding"
              count={stats?.pending_deposits ?? 0}
              emptyText="There are no deposits waiting for review."
            >
              {deposits.slice(0, 5).map((deposit) => (
                <DepositCard
                  key={deposit.id}
                  deposit={deposit}
                  loading={
                    actionLoading ===
                    `deposit-approve-${deposit.id}`
                  }
                  onApprove={() =>
                    void handleApproveDeposit(deposit.id)
                  }
                  onReject={() =>
                    openRejectModal("deposit", deposit.id)
                  }
                />
              ))}
            </RequestQueue>

            <RequestQueue
              title="Pending withdrawals"
              eyebrow="Payout requests"
              count={stats?.pending_withdrawals ?? 0}
              emptyText="There are no withdrawals waiting for review."
            >
              {withdrawals.slice(0, 5).map((withdrawal) => (
                <WithdrawalCard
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
                  onReject={() =>
                    openRejectModal(
                      "withdrawal",
                      withdrawal.id,
                    )
                  }
                />
              ))}
            </RequestQueue>
          </div>
        </section>

        {/* ====================================================
            MANAGEMENT CENTER
        ==================================================== */}

        <section className="mt-7">
          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
            <div className="border-b border-white/[0.07] p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
                    Administration
                  </p>

                  <h2 className="mt-2 text-xl font-black tracking-tight">
                    Management center
                  </h2>

                  <p className="mt-1 max-w-xl text-xs leading-5 text-white/35">
                    Everything you need to manage users, wallets,
                    tasks, investments, settings, and platform activity.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <p className="text-[9px] font-black uppercase tracking-wider text-white/30">
                    Pending actions
                  </p>

                  <p className="mt-1 text-sm font-black text-white">
                    {loading
                      ? "—"
                      : formatNumber(pendingRequests)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-6">
              <QuickAction
                href="/admin/users"
                title="Users"
                description="Manage user accounts"
                icon="U"
              />

              <QuickAction
                href="/admin/wallet"
                title="Wallet"
                description="Review financial activity"
                icon="₦"
              />

              <QuickAction
                href="/admin/tasks"
                title="Tasks"
                description="Create and manage tasks"
                icon="✓"
                featured
              />

              <QuickAction
                href="/admin/investments"
                title="Investments"
                description="Manage plans and records"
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
                description="Review admin activity"
                icon="≡"
              />
            </div>
          </div>
        </section>

        {/* ====================================================
            FOOTER STATUS
        ==================================================== */}

        <section className="mt-7">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>

              <div>
                <p className="text-xs font-black text-white/70">
                  PayNova system status
                </p>

                <p className="text-[10px] text-white/30">
                  Dashboard connected and monitoring platform activity.
                </p>
              </div>
            </div>

            <p className="text-[10px] font-bold text-white/25">
              V2 Admin Control Center
            </p>
          </div>
        </section>
      </div>

      {/* ======================================================
          REJECTION MODAL
      ====================================================== */}

      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-md sm:items-center sm:p-6">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-[#111514] shadow-2xl shadow-black/50">
            <div className="border-b border-white/[0.07] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-300">
                  !
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-300">
                    Administrator action
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    Reject{" "}
                    {rejectModal.type === "deposit"
                      ? "deposit"
                      : "withdrawal"}
                    ?
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-white/35">
                    Provide a reason that will be stored with this
                    request and shown to the user.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <textarea
                value={rejectReason}
                onChange={(event) =>
                  setRejectReason(event.target.value)
                }
                rows={5}
                maxLength={1000}
                placeholder="Enter rejection reason..."
                className="w-full resize-none rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white outline-none placeholder:text-white/20 transition focus:border-violet-400/40 focus:bg-black/30 focus:ring-4 focus:ring-violet-500/10"
              />

              <div className="mt-2 text-right text-[10px] font-bold text-white/25">
                {rejectReason.length}/1000
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={closeRejectModal}
                  className="min-h-11 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-black text-white/65 transition hover:bg-white/[0.07] hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={
                    !rejectReason.trim() ||
                    actionLoading !== null
                  }
                  onClick={() => void handleReject()}
                  className="min-h-11 rounded-xl bg-red-500 px-4 text-xs font-black text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {actionLoading ? "Rejecting..." : "Reject request"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* ============================================================
   SECTION HEADING
============================================================ */

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-4">
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
        {eyebrow}
      </p>

      <h2 className="mt-1 text-lg font-black tracking-tight text-white">
        {title}
      </h2>

      <p className="mt-1 text-xs leading-5 text-white/30">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function V2StatCard({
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
  tone?: "neutral" | "green" | "purple" | "orange";
}) {
  const toneClasses = getToneClasses(tone);

  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-black tracking-[-0.05em] text-white">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/30">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${toneClasses.icon}`}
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

function FinancialCardV2({
  title,
  value,
  description,
  icon,
  tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
  tone: "green" | "purple" | "blue";
}) {
  const toneClasses = {
    green: {
      icon: "bg-emerald-400/10 text-emerald-300",
      glow: "from-emerald-500/10",
    },
    purple: {
      icon: "bg-violet-400/10 text-violet-300",
      glow: "from-violet-500/10",
    },
    blue: {
      icon: "bg-blue-400/10 text-blue-300",
      glow: "from-blue-500/10",
    },
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.035] p-5">
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${toneClasses.glow} to-transparent blur-2xl`}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {title}
          </p>

          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black ${toneClasses.icon}`}
          >
            {icon}
          </div>
        </div>

        <p className="mt-4 break-words text-xl font-black tracking-[-0.04em] text-white sm:text-2xl">
          {value}
        </p>

        <p className="mt-1 text-xs leading-5 text-white/30">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   MANAGEMENT CARD
============================================================ */

function ManagementCard({
  href,
  label,
  value,
  description,
  icon,
  tone = "neutral",
}: {
  href: string;
  label: string;
  value: string;
  description: string;
  icon: string;
  tone?: "neutral" | "green" | "purple" | "orange";
}) {
  const toneClasses = getToneClasses(tone);

  return (
    <Link
      href={href}
      className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-400/20 hover:bg-white/[0.055]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-[-0.05em]">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/30">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black transition group-hover:scale-105 ${toneClasses.icon}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-[10px] font-black text-violet-300 opacity-0 transition group-hover:opacity-100">
        Open management
        <span>→</span>
      </div>
    </Link>
  );
}

/* ============================================================
   REQUEST QUEUE
============================================================ */

function RequestQueue({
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
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
      <div className="border-b border-white/[0.07] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
              {eyebrow}
            </p>

            <h2 className="mt-2 text-lg font-black">
              {title}
            </h2>
          </div>

          <span className="shrink-0 rounded-full border border-amber-400/15 bg-amber-400/10 px-3 py-1.5 text-[9px] font-black text-amber-300">
            {count} pending
          </span>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {count === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-black/10 px-5 py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-sm font-black text-emerald-300">
              ✓
            </div>

            <p className="mt-3 text-sm font-black">
              All clear
            </p>

            <p className="mt-1 text-xs leading-5 text-white/30">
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

function DepositCard({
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
    <article className="rounded-2xl border border-white/[0.07] bg-black/10 p-4 transition hover:border-white/10 hover:bg-white/[0.025]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-sm font-black text-emerald-300">
          +
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black">
                Deposit #{deposit.id}
              </p>

              <p className="mt-1 break-all text-[10px] font-bold text-white/25">
                {deposit.reference}
              </p>

              {deposit.payment_reference && (
                <p className="mt-1 break-all text-[10px] text-white/25">
                  Payment: {deposit.payment_reference}
                </p>
              )}
            </div>

            <p className="shrink-0 text-sm font-black text-emerald-300 sm:text-right">
              +{formatNaira(deposit.amount)}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[9px] font-black text-white/35">
              User #{deposit.user_id}
            </span>

            <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-[9px] font-black text-amber-300">
              Pending
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-400/20 bg-red-400/5 px-3 text-[10px] font-black text-red-300 transition hover:bg-red-400/10 disabled:opacity-40"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="min-h-10 rounded-xl bg-emerald-500 px-3 text-[10px] font-black text-white transition hover:bg-emerald-400 disabled:opacity-40"
            >
              {loading ? "Approving..." : "Approve"}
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

function WithdrawalCard({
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
    <article className="rounded-2xl border border-white/[0.07] bg-black/10 p-4 transition hover:border-white/10 hover:bg-white/[0.025]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-sm font-black text-red-300">
          −
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black">
                Withdrawal #{withdrawal.id}
              </p>

              <p className="mt-1 break-all text-[10px] font-bold text-white/25">
                {withdrawal.reference}
              </p>

              <p className="mt-1 text-[10px] text-white/25">
                {formatTransactionType(
                  withdrawal.balance_type,
                )}{" "}
                balance
              </p>
            </div>

            <p className="shrink-0 text-sm font-black text-red-300 sm:text-right">
              −{formatNaira(withdrawal.amount)}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[9px] font-black text-white/35">
              User #{withdrawal.user_id}
            </span>

            <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-[9px] font-black text-amber-300">
              Pending
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-400/20 bg-red-400/5 px-3 text-[10px] font-black text-red-300 transition hover:bg-red-400/10 disabled:opacity-40"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="min-h-10 rounded-xl bg-emerald-500 px-3 text-[10px] font-black text-white transition hover:bg-emerald-400 disabled:opacity-40"
            >
              {loading ? "Approving..." : "Approve"}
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
      className={`group rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 ${
        featured
          ? "border-violet-400/15 bg-violet-400/[0.05] hover:border-violet-400/30 hover:bg-violet-400/[0.08]"
          : "border-white/[0.07] bg-black/10 hover:border-white/15 hover:bg-white/[0.035]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black transition group-hover:scale-105 ${
            featured
              ? "bg-violet-400/10 text-violet-300"
              : "bg-white/[0.05] text-white/50"
          }`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-black">
            {title}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/30">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ============================================================
   TONE HELPER
============================================================ */

function getToneClasses(
  tone: "neutral" | "green" | "purple" | "orange",
) {
  return {
    neutral: {
      icon: "bg-white/[0.06] text-white/45",
    },

    green: {
      icon: "bg-emerald-400/10 text-emerald-300",
    },

    purple: {
      icon: "bg-violet-400/10 text-violet-300",
    },

    orange: {
      icon: "bg-orange-400/10 text-orange-300",
    },
  }[tone];
}

/* ============================================================
   FORMAT NAIRA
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

/* ============================================================
   FORMAT NUMBER
============================================================ */

function formatNumber(
  value: number | undefined,
) {
  return new Intl.NumberFormat("en-NG").format(
    Number(value ?? 0),
  );
}

/* ============================================================
   FORMAT TRANSACTION TYPE
============================================================ */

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