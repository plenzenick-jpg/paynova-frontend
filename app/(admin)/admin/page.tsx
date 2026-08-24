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
   TYPES
============================================================ */

type RejectModalState = {
  type: "deposit" | "withdrawal";
  id: number;
} | null;

type Tone =
  | "neutral"
  | "green"
  | "purple"
  | "orange"
  | "blue";

/* ============================================================
   PAGE
============================================================ */

export default function AdminDashboardPage() {
  const [stats, setStats] =
    useState<AdminDashboardStats | null>(null);

  const [deposits, setDeposits] =
    useState<AdminDeposit[]>([]);

  const [withdrawals, setWithdrawals] =
    useState<AdminWithdrawal[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState<string | null>(null);

  const [rejectModal, setRejectModal] =
    useState<RejectModalState>(null);

  const [rejectReason, setRejectReason] =
    useState("");

  /* ==========================================================
     LOAD DASHBOARD
  ========================================================== */

  async function loadDashboard(
    options?: {
      silent?: boolean;
    },
  ) {
    try {
      if (options?.silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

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
      setDeposits(
        Array.isArray(pendingDeposits)
          ? pendingDeposits
          : [],
      );
      setWithdrawals(
        Array.isArray(pendingWithdrawals)
          ? pendingWithdrawals
          : [],
      );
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

  async function handleApproveDeposit(
    depositId: number,
  ) {
    try {
      setActionLoading(
        `deposit-approve-${depositId}`,
      );

      setError("");

      await approveAdminDeposit(
        depositId,
      );

      await loadDashboard({
        silent: true,
      });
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

  async function handleApproveWithdrawal(
    withdrawalId: number,
  ) {
    try {
      setActionLoading(
        `withdrawal-approve-${withdrawalId}`,
      );

      setError("");

      await approveAdminWithdrawal(
        withdrawalId,
      );

      await loadDashboard({
        silent: true,
      });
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
     REJECTION MODAL
  ========================================================== */

  function openRejectModal(
    type: "deposit" | "withdrawal",
    id: number,
  ) {
    setRejectModal({
      type,
      id,
    });

    setRejectReason("");
    setError("");
  }

  function closeRejectModal() {
    if (actionLoading) {
      return;
    }

    setRejectModal(null);
    setRejectReason("");
  }

  /* ==========================================================
     REJECT REQUEST
  ========================================================== */

  async function handleReject() {
    if (
      !rejectModal ||
      !rejectReason.trim()
    ) {
      return;
    }

    try {
      setActionLoading(
        `${rejectModal.type}-reject-${rejectModal.id}`,
      );

      setError("");

      if (
        rejectModal.type ===
        "deposit"
      ) {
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

      await loadDashboard({
        silent: true,
      });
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

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const pendingRequests = useMemo(() => {
    return (
      (stats?.pending_deposits ?? 0) +
      (stats?.pending_withdrawals ?? 0) +
      (stats?.pending_task_submissions ??
        0)
    );
  }, [stats]);

  const pendingMoneyRequests =
    useMemo(() => {
      return (
        (stats?.pending_deposits ?? 0) +
        (stats?.pending_withdrawals ?? 0)
      );
    }, [stats]);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#08090d] text-white">
      {/* ========================================================
          BACKGROUND
      ======================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 top-[-120px] h-[420px] w-[420px] rounded-full bg-violet-600/[0.07] blur-[120px]" />

        <div className="absolute right-[-120px] top-[28%] h-[420px] w-[420px] rounded-full bg-blue-500/[0.045] blur-[130px]" />

        <div className="absolute bottom-[-100px] left-[35%] h-[360px] w-[360px] rounded-full bg-emerald-500/[0.035] blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-4 pb-24 pt-5 sm:px-6 sm:pb-12 sm:pt-7 lg:px-8 lg:pt-9">
        {/* ======================================================
            ADMIN HERO
        ====================================================== */}

        <section className="relative overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#101217] shadow-[0_30px_100px_rgba(0,0,0,0.22)]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/[0.10] blur-[100px]" />

          <div className="pointer-events-none absolute bottom-[-100px] left-[35%] h-64 w-64 rounded-full bg-blue-500/[0.045] blur-[100px]" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.08] px-3 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.7)]" />

                    <span className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      Admin Control Center
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/10 bg-emerald-400/[0.05] px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    System online
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-[48px] lg:leading-[1.04]">
                  Admin dashboard.
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40 sm:text-[15px]">
                  Monitor PayNova activity, review financial requests,
                  manage platform operations and keep the ecosystem
                  running smoothly.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void loadDashboard({
                      silent: true,
                    })
                  }
                  disabled={refreshing}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 text-xs font-black text-white/60 transition hover:border-white/[0.14] hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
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
                    : "Refresh"}
                </button>

                <Link
                  href="/admin/users"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 text-xs font-black text-white/60 transition hover:border-violet-400/20 hover:bg-violet-500/[0.08] hover:text-white"
                >
                  Manage users
                </Link>

                <Link
                  href="/admin/settings"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-500 px-4 text-xs font-black text-white shadow-[0_10px_25px_rgba(139,92,246,0.18)] transition hover:bg-violet-400"
                >
                  Admin settings
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="mt-5 rounded-[22px] border border-red-400/15 bg-red-500/[0.06] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-300">
                !
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black text-red-200">
                  Dashboard needs attention
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-red-300/60">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================
            OVERVIEW
        ====================================================== */}

        <section className="mt-7">
          <SectionHeading
            eyebrow="Platform overview"
            title="At a glance"
            description="Core user and request metrics across PayNova."
          />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Total users"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.total_users,
                    )
              }
              description="Registered accounts"
              icon="U"
            />

            <AdminStatCard
              label="Active users"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.active_users,
                    )
              }
              description="Currently active accounts"
              icon="✓"
              tone="green"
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
              description="Awaiting review"
              icon="+"
              tone="purple"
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
              description="Awaiting payout review"
              icon="−"
              tone="orange"
            />
          </div>
        </section>

        {/* ======================================================
            FINANCIAL SNAPSHOT
        ====================================================== */}

        <section className="mt-7">
          <SectionHeading
            eyebrow="Financial snapshot"
            title="Wallet position"
            description="Current balances distributed across the platform."
          />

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
              description="Main wallet balances"
              icon="₦"
              tone="green"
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
              icon="✓"
              tone="purple"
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
              description="Funds allocated to investments"
              icon="↗"
              tone="blue"
            />
          </div>
        </section>

        {/* ======================================================
            OPERATIONS
        ====================================================== */}

        <section className="mt-7">
          <SectionHeading
            eyebrow="Platform operations"
            title="Management overview"
            description="Move quickly into the areas that need administration."
          />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <ManagementCard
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

            <ManagementCard
              href="/admin/investments"
              label="Active investments"
              value={
                loading
                  ? "—"
                  : formatNumber(
                      stats?.active_investments,
                    )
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
                  : formatNumber(
                      stats?.active_tasks,
                    )
              }
              description="Available task inventory"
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

        {/* ======================================================
            REQUEST CENTER
        ====================================================== */}

        <section className="mt-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Request center"
              title="Financial approvals"
              description="Review deposits and withdrawals currently waiting for action."
            />

            <div className="grid grid-cols-2 gap-2">
              <MiniMetric
                label="Money requests"
                value={
                  loading
                    ? "—"
                    : formatNumber(
                        pendingMoneyRequests,
                      )
                }
              />

              <MiniMetric
                label="All pending"
                value={
                  loading
                    ? "—"
                    : formatNumber(
                        pendingRequests,
                      )
                }
                accent
              />
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <RequestQueue
              eyebrow="Wallet funding"
              title="Pending deposits"
              count={
                stats?.pending_deposits ??
                0
              }
              emptyText="There are no deposits waiting for review."
            >
              {deposits
                .slice(0, 5)
                .map(
                  (deposit) => (
                    <DepositCard
                      key={
                        deposit.id
                      }
                      deposit={
                        deposit
                      }
                      loading={
                        actionLoading ===
                        `deposit-approve-${deposit.id}`
                      }
                      onApprove={() =>
                        void handleApproveDeposit(
                          deposit.id,
                        )
                      }
                      onReject={() =>
                        openRejectModal(
                          "deposit",
                          deposit.id,
                        )
                      }
                    />
                  ),
                )}
            </RequestQueue>

            <RequestQueue
              eyebrow="Payout requests"
              title="Pending withdrawals"
              count={
                stats?.pending_withdrawals ??
                0
              }
              emptyText="There are no withdrawals waiting for review."
            >
              {withdrawals
                .slice(0, 5)
                .map(
                  (
                    withdrawal,
                  ) => (
                    <WithdrawalCard
                      key={
                        withdrawal.id
                      }
                      withdrawal={
                        withdrawal
                      }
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
                  ),
                )}
            </RequestQueue>
          </div>
        </section>

        {/* ======================================================
            MANAGEMENT CENTER
        ====================================================== */}

        <section className="mt-7 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#101217] shadow-[0_20px_70px_rgba(0,0,0,0.18)]">
          <div className="border-b border-white/[0.06] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                  Administration
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-white">
                  Management center
                </h2>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-white/30">
                  Manage users, wallets, tasks, investments,
                  platform settings and audit activity.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2">
                <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
                  Pending actions
                </p>

                <p className="mt-1 text-sm font-black text-violet-300">
                  {loading
                    ? "—"
                    : formatNumber(
                        pendingRequests,
                      )}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-6">
            <QuickAction
              href="/admin/users"
              title="Users"
              description="Manage accounts"
              icon="U"
            />

            <QuickAction
              href="/admin/wallet"
              title="Wallet"
              description="Financial activity"
              icon="₦"
            />

            <QuickAction
              href="/admin/tasks"
              title="Tasks"
              description="Manage task inventory"
              icon="✓"
              featured
            />

            <QuickAction
              href="/admin/investments"
              title="Investments"
              description="Manage plans"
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
              description="Admin activity"
              icon="≡"
            />
          </div>
        </section>

        {/* ======================================================
            STATUS
        ====================================================== */}

        <section className="mt-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>

              <div>
                <p className="text-xs font-black text-white/70">
                  PayNova system status
                </p>

                <p className="text-[10px] text-white/25">
                  Dashboard connected and monitoring platform activity.
                </p>
              </div>
            </div>

            <span className="text-[9px] font-black uppercase tracking-[0.14em] text-white/20">
              Admin Control Center
            </span>
          </div>
        </section>
      </div>

      {/* ======================================================
          REJECTION MODAL
      ====================================================== */}

      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-md sm:items-center sm:p-6">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#101217] shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
            <div className="border-b border-white/[0.06] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-300">
                  !
                </div>

                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-red-300">
                    Administrator action
                  </p>

                  <h2 className="mt-1 text-xl font-black text-white">
                    Reject{" "}
                    {rejectModal.type ===
                    "deposit"
                      ? "deposit"
                      : "withdrawal"}
                    ?
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-white/30">
                    Provide a clear reason that will be stored with
                    this request and shown to the user.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <textarea
                value={
                  rejectReason
                }
                onChange={(
                  event,
                ) =>
                  setRejectReason(
                    event.target.value,
                  )
                }
                rows={5}
                maxLength={1000}
                placeholder="Enter rejection reason..."
                className="w-full resize-none rounded-2xl border border-white/[0.08] bg-black/20 p-4 text-sm text-white outline-none placeholder:text-white/15 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
              />

              <div className="mt-2 text-right text-[9px] font-bold text-white/20">
                {
                  rejectReason.length
                }
                /1000
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={
                    closeRejectModal
                  }
                  disabled={
                    actionLoading !==
                    null
                  }
                  className="min-h-11 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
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
                  className="min-h-11 rounded-xl bg-red-500 px-4 text-xs font-black text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {actionLoading
                    ? "Rejecting..."
                    : "Reject request"}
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
      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
        {eyebrow}
      </p>

      <h2 className="mt-1.5 text-lg font-black tracking-[-0.025em] text-white">
        {title}
      </h2>

      <p className="mt-1 text-xs leading-5 text-white/30">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   ADMIN STAT CARD
============================================================ */

function AdminStatCard({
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
  tone?: Tone;
}) {
  const toneStyle =
    getToneStyle(tone);

  return (
    <div className="group rounded-[24px] border border-white/[0.07] bg-[#101217] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12] hover:bg-[#12141a]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-black tracking-[-0.05em] text-white">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${toneStyle.icon}`}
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
  icon,
  tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
  tone: "green" | "purple" | "blue";
}) {
  const styles = {
    green: {
      icon: "bg-emerald-400/10 text-emerald-300",
      glow: "bg-emerald-500/[0.06]",
    },
    purple: {
      icon: "bg-violet-400/10 text-violet-300",
      glow: "bg-violet-500/[0.06]",
    },
    blue: {
      icon: "bg-blue-400/10 text-blue-300",
      glow: "bg-blue-500/[0.06]",
    },
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/[0.07] bg-[#101217] p-5">
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full ${styles.glow} blur-3xl`}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
            {title}
          </p>

          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black ${styles.icon}`}
          >
            {icon}
          </div>
        </div>

        <p className="mt-4 break-words text-xl font-black tracking-[-0.04em] text-white sm:text-2xl">
          {value}
        </p>

        <p className="mt-1 text-xs leading-5 text-white/25">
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
  tone?: Tone;
}) {
  const toneStyle =
    getToneStyle(tone);

  return (
    <Link
      href={href}
      className="group rounded-[24px] border border-white/[0.07] bg-[#101217] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-400/20 hover:bg-[#12141a]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-[-0.05em] text-white">
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black transition group-hover:scale-105 ${toneStyle.icon}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 text-[9px] font-black text-violet-300 opacity-0 transition group-hover:opacity-100">
        Open management →
      </div>
    </Link>
  );
}

/* ============================================================
   MINI METRIC
============================================================ */

function MiniMetric({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#101217] px-3 py-2.5">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
        {label}
      </p>

      <p
        className={`mt-1 text-sm font-black ${
          accent
            ? "text-violet-300"
            : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   REQUEST QUEUE
============================================================ */

function RequestQueue({
  eyebrow,
  title,
  count,
  emptyText,
  children,
}: {
  eyebrow: string;
  title: string;
  count: number;
  emptyText: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#101217]">
      <div className="border-b border-white/[0.06] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
              {eyebrow}
            </p>

            <h2 className="mt-2 text-lg font-black text-white">
              {title}
            </h2>
          </div>

          <span className="shrink-0 rounded-full border border-amber-400/10 bg-amber-400/[0.06] px-3 py-1.5 text-[9px] font-black text-amber-300">
            {count} pending
          </span>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {count === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.08] bg-black/10 px-5 py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-sm font-black text-emerald-300">
              ✓
            </div>

            <p className="mt-3 text-sm font-black text-white">
              All clear
            </p>

            <p className="mt-1 text-xs leading-5 text-white/25">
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
    <article className="rounded-2xl border border-white/[0.06] bg-black/[0.10] p-4 transition hover:border-white/[0.10] hover:bg-white/[0.02]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-sm font-black text-emerald-300">
          +
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black text-white">
                Deposit #{deposit.id}
              </p>

              <p className="mt-1 break-all text-[9px] font-bold text-white/20">
                {deposit.reference}
              </p>

              {deposit.payment_reference && (
                <p className="mt-1 break-all text-[9px] text-white/20">
                  Payment:{" "}
                  {
                    deposit.payment_reference
                  }
                </p>
              )}
            </div>

            <p className="shrink-0 text-sm font-black text-emerald-300 sm:text-right">
              +
              {formatNaira(
                deposit.amount,
              )}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[8px] font-black text-white/30">
              User #{deposit.user_id}
            </span>

            <span className="rounded-full bg-amber-400/[0.07] px-2.5 py-1 text-[8px] font-black text-amber-300">
              Pending
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-400/15 bg-red-400/[0.04] px-3 text-[9px] font-black text-red-300 transition hover:bg-red-400/[0.08] disabled:opacity-40"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="min-h-10 rounded-xl bg-emerald-500 px-3 text-[9px] font-black text-white transition hover:bg-emerald-400 disabled:opacity-40"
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
    <article className="rounded-2xl border border-white/[0.06] bg-black/[0.10] p-4 transition hover:border-white/[0.10] hover:bg-white/[0.02]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-sm font-black text-red-300">
          −
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black text-white">
                Withdrawal #
                {withdrawal.id}
              </p>

              <p className="mt-1 break-all text-[9px] font-bold text-white/20">
                {withdrawal.reference}
              </p>

              <p className="mt-1 text-[9px] text-white/20">
                {formatTransactionType(
                  withdrawal.balance_type,
                )}{" "}
                balance
              </p>
            </div>

            <p className="shrink-0 text-sm font-black text-red-300 sm:text-right">
              −
              {formatNaira(
                withdrawal.amount,
              )}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[8px] font-black text-white/30">
              User #
              {withdrawal.user_id}
            </span>

            <span className="rounded-full bg-amber-400/[0.07] px-2.5 py-1 text-[8px] font-black text-amber-300">
              Pending
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-400/15 bg-red-400/[0.04] px-3 text-[9px] font-black text-red-300 transition hover:bg-red-400/[0.08] disabled:opacity-40"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="min-h-10 rounded-xl bg-emerald-500 px-3 text-[9px] font-black text-white transition hover:bg-emerald-400 disabled:opacity-40"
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
      className={`group rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 ${
        featured
          ? "border-violet-400/15 bg-violet-500/[0.05] hover:border-violet-400/25 hover:bg-violet-500/[0.08]"
          : "border-white/[0.06] bg-black/[0.10] hover:border-white/[0.12] hover:bg-white/[0.025]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black transition group-hover:scale-105 ${
            featured
              ? "bg-violet-400/10 text-violet-300"
              : "bg-white/[0.05] text-white/45"
          }`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-black text-white">
            {title}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/25">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ============================================================
   TONE
============================================================ */

function getToneStyle(
  tone: Tone,
) {
  return {
    neutral: {
      icon:
        "bg-white/[0.05] text-white/45",
    },

    green: {
      icon:
        "bg-emerald-400/10 text-emerald-300",
    },

    purple: {
      icon:
        "bg-violet-400/10 text-violet-300",
    },

    orange: {
      icon:
        "bg-orange-400/10 text-orange-300",
    },

    blue: {
      icon:
        "bg-blue-400/10 text-blue-300",
    },
  }[tone];
}

/* ============================================================
   FORMATTERS
============================================================ */

function formatNaira(
  value:
    | string
    | number
    | undefined
    | null,
) {
  const amount =
    Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "₦0.00";
  }

  return new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

function formatNumber(
  value:
    | number
    | undefined
    | null,
) {
  return new Intl.NumberFormat(
    "en-NG",
  ).format(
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
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase(),
    );
}