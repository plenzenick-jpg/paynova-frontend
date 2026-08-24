"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Clock3,
  FileText,
  LayoutDashboard,
  RefreshCw,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  X,
  XCircle,
  Zap,
} from "lucide-react";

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
      (stats?.pending_task_submissions ?? 0)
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
        <div className="absolute -left-48 -top-40 h-[480px] w-[480px] rounded-full bg-violet-600/[0.065] blur-[140px]" />

        <div className="absolute -right-40 top-[24%] h-[430px] w-[430px] rounded-full bg-blue-500/[0.035] blur-[140px]" />

        <div className="absolute bottom-[-160px] left-[32%] h-[420px] w-[420px] rounded-full bg-emerald-500/[0.025] blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-4 pb-28 pt-5 sm:px-6 sm:pb-14 sm:pt-7 lg:px-8 lg:pt-9">
        {/* ======================================================
            TOP BAR
        ====================================================== */}

        <div className="mb-5 flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 ring-1 ring-violet-400/10 transition group-hover:bg-violet-500/15">
              <LayoutDashboard
                size={16}
                className="text-violet-300"
              />
            </div>

            <div>
              <p className="text-[10px] font-black tracking-[-0.01em] text-white">
                PayNova
              </p>

              <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/25">
                Admin
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-1.5 sm:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>

              <span className="text-[8px] font-black uppercase tracking-[0.13em] text-emerald-300/80">
                System online
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                void loadDashboard({
                  silent: true,
                })
              }
              disabled={refreshing}
              aria-label="Refresh dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-white/40 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw
                size={15}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />
            </button>
          </div>
        </div>

        {/* ======================================================
            HERO
        ====================================================== */}

        <section className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#101217] shadow-[0_24px_80px_rgba(0,0,0,0.20)]">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-500/[0.08] blur-[100px]" />

          <div className="pointer-events-none absolute bottom-[-120px] left-[28%] h-64 w-64 rounded-full bg-blue-500/[0.035] blur-[100px]" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/10 bg-violet-500/[0.07] px-3 py-1.5">
                  <ShieldCheck
                    size={12}
                    className="text-violet-300"
                  />

                  <span className="text-[8px] font-black uppercase tracking-[0.17em] text-violet-300">
                    Admin Control Center
                  </span>
                </div>

                <h1 className="mt-4 text-[30px] font-black tracking-[-0.055em] text-white sm:text-[38px] lg:text-[44px]">
                  Platform overview.
                </h1>

                <p className="mt-3 max-w-2xl text-[13px] leading-6 text-white/35 sm:text-sm">
                  Monitor activity, review financial requests,
                  manage platform operations and keep PayNova
                  running smoothly.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/admin/users"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 text-[10px] font-black text-white/55 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white"
                >
                  <Users size={14} />
                  Users
                </Link>

                <Link
                  href="/admin/settings"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 text-[10px] font-black text-white shadow-[0_10px_30px_rgba(139,92,246,0.18)] transition hover:bg-violet-400"
                >
                  <Settings size={14} />
                  Settings
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="mt-5 rounded-[20px] border border-red-400/10 bg-red-500/[0.05] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                <XCircle
                  size={16}
                  className="text-red-300"
                />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-black text-red-200">
                  Something needs attention
                </p>

                <p className="mt-1 break-words text-[10px] leading-5 text-red-300/55">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================
            OVERVIEW
        ====================================================== */}

        <section className="mt-8">
          <SectionHeading
            eyebrow="Overview"
            title="Platform at a glance"
            description="Key user and request metrics across PayNova."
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
              icon={Users}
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
              icon={UserCheck}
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
              icon={ArrowDownToLine}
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
              icon={ArrowUpFromLine}
              tone="orange"
            />
          </div>
        </section>

        {/* ======================================================
            FINANCIAL SNAPSHOT
        ====================================================== */}

        <section className="mt-8">
          <SectionHeading
            eyebrow="Financial overview"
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
              icon={Wallet}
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
              icon={ClipboardCheck}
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
              icon={TrendingUp}
              tone="blue"
            />
          </div>
        </section>

        {/* ======================================================
            MANAGEMENT
        ====================================================== */}

        <section className="mt-8">
          <SectionHeading
            eyebrow="Management"
            title="Platform operations"
            description="Quick access to the areas that need administration."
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
              icon={CircleDollarSign}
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
              icon={TrendingUp}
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
              icon={Zap}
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
              icon={Clock3}
              tone="orange"
            />
          </div>
        </section>

        {/* ======================================================
            REQUEST CENTER
        ====================================================== */}

        <section className="mt-8">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Request center"
              title="Financial approvals"
              description="Review deposits and withdrawals waiting for action."
            />

            <div className="grid grid-cols-2 gap-2 sm:min-w-[210px]">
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

          <div className="grid gap-4 xl:grid-cols-2">
            <RequestQueue
              eyebrow="Wallet funding"
              title="Pending deposits"
              count={
                stats?.pending_deposits ??
                0
              }
              icon={ArrowDownToLine}
              emptyText="There are no deposits waiting for review."
            >
              {deposits
                .slice(0, 5)
                .map((deposit) => (
                  <DepositCard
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
                    onReject={() =>
                      openRejectModal(
                        "deposit",
                        deposit.id,
                      )
                    }
                  />
                ))}
            </RequestQueue>

            <RequestQueue
              eyebrow="Payout requests"
              title="Pending withdrawals"
              count={
                stats?.pending_withdrawals ??
                0
              }
              icon={ArrowUpFromLine}
              emptyText="There are no withdrawals waiting for review."
            >
              {withdrawals
                .slice(0, 5)
                .map((withdrawal) => (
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

        {/* ======================================================
            MANAGEMENT CENTER
        ====================================================== */}

        <section className="mt-8 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#101217] shadow-[0_20px_70px_rgba(0,0,0,0.16)]">
          <div className="border-b border-white/[0.06] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10">
                    <Settings
                      size={14}
                      className="text-violet-300"
                    />
                  </div>

                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                    Administration
                  </p>
                </div>

                <h2 className="mt-3 text-xl font-black tracking-[-0.035em] text-white">
                  Management center
                </h2>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-white/30">
                  Manage users, wallets, tasks, investments,
                  platform settings and audit activity.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Activity
                    size={12}
                    className="text-violet-300"
                  />

                  <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
                    Pending actions
                  </p>
                </div>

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
              icon={Users}
            />

            <QuickAction
              href="/admin/wallet"
              title="Wallet"
              description="Financial activity"
              icon={Wallet}
            />

            <QuickAction
              href="/admin/tasks"
              title="Tasks"
              description="Manage task inventory"
              icon={ClipboardCheck}
              featured
            />

            <QuickAction
              href="/admin/investments"
              title="Investments"
              description="Manage plans"
              icon={TrendingUp}
              featured
            />

            <QuickAction
              href="/admin/settings"
              title="Settings"
              description="Configure PayNova"
              icon={Settings}
            />

            <QuickAction
              href="/admin/logs"
              title="Audit logs"
              description="Admin activity"
              icon={FileText}
            />
          </div>
        </section>

        {/* ======================================================
            SYSTEM STATUS
        ====================================================== */}

        <section className="mt-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />

                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>

              <div>
                <p className="text-xs font-black text-white/65">
                  PayNova system status
                </p>

                <p className="text-[10px] text-white/25">
                  Dashboard connected and monitoring platform activity.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
              <ShieldCheck size={11} />
              Admin Control Center
            </div>
          </div>
        </section>
      </div>

      {/* ========================================================
          REJECTION MODAL
      ======================================================== */}

      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-6">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#101217] shadow-[0_30px_100px_rgba(0,0,0,0.55)]">
            <div className="border-b border-white/[0.06] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                  <XCircle
                    size={18}
                    className="text-red-300"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[8px] font-black uppercase tracking-[0.18em] text-red-300">
                        Administrator action
                      </p>

                      <h2 className="mt-1 text-xl font-black tracking-[-0.035em] text-white">
                        Reject{" "}
                        {rejectModal.type ===
                        "deposit"
                          ? "deposit"
                          : "withdrawal"}
                        ?
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={
                        closeRejectModal
                      }
                      disabled={
                        actionLoading !== null
                      }
                      aria-label="Close rejection dialog"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.035] text-white/30 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-white/30">
                    Provide a clear reason. This will be stored
                    with the request and shown to the user.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <textarea
                value={rejectReason}
                onChange={(event) =>
                  setRejectReason(
                    event.target.value,
                  )
                }
                rows={5}
                maxLength={1000}
                placeholder="Enter rejection reason..."
                className="w-full resize-none rounded-2xl border border-white/[0.08] bg-black/20 p-4 text-sm text-white outline-none placeholder:text-white/15 transition focus:border-violet-400/35 focus:bg-black/25 focus:ring-4 focus:ring-violet-500/10"
              />

              <div className="mt-2 text-right text-[9px] font-bold text-white/20">
                {rejectReason.length}/1000
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={
                    closeRejectModal
                  }
                  disabled={
                    actionLoading !== null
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
                  className="min-h-11 rounded-xl bg-red-500 px-4 text-xs font-black text-white shadow-[0_10px_25px_rgba(239,68,68,0.12)] transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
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
      <p className="text-[8px] font-black uppercase tracking-[0.18em] text-violet-300/80">
        {eyebrow}
      </p>

      <h2 className="mt-1.5 text-lg font-black tracking-[-0.03em] text-white">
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
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Users;
  tone?: Tone;
}) {
  const toneStyle =
    getToneStyle(tone);

  return (
    <div className="group relative overflow-hidden rounded-[23px] border border-white/[0.07] bg-[#101217] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.11] hover:bg-[#12141a]">
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full blur-3xl ${toneStyle.glow}`}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[8px] font-black uppercase tracking-[0.16em] text-white/25">
            {label}
          </p>

          <p className="mt-3 break-words text-[26px] font-black tracking-[-0.055em] text-white">
            {value}
          </p>

          <p className="mt-1 text-[11px] leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneStyle.icon}`}
        >
          <Icon size={17} />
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
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof Wallet;
  tone: "green" | "purple" | "blue";
}) {
  const styles = {
    green: {
      icon: "bg-emerald-400/10 text-emerald-300",
      glow: "bg-emerald-500/[0.055]",
    },
    purple: {
      icon: "bg-violet-400/10 text-violet-300",
      glow: "bg-violet-500/[0.055]",
    },
    blue: {
      icon: "bg-blue-400/10 text-blue-300",
      glow: "bg-blue-500/[0.045]",
    },
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-[23px] border border-white/[0.07] bg-[#101217] p-5 transition duration-200 hover:border-white/[0.10]">
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full ${styles.glow} blur-3xl`}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[8px] font-black uppercase tracking-[0.16em] text-white/25">
            {title}
          </p>

          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${styles.icon}`}
          >
            <Icon size={16} />
          </div>
        </div>

        <p className="mt-4 break-words text-[22px] font-black tracking-[-0.045em] text-white sm:text-[24px]">
          {value}
        </p>

        <p className="mt-1 text-[11px] leading-5 text-white/25">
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
  icon: Icon,
  tone = "neutral",
}: {
  href: string;
  label: string;
  value: string;
  description: string;
  icon: typeof TrendingUp;
  tone?: Tone;
}) {
  const toneStyle =
    getToneStyle(tone);

  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-[23px] border border-white/[0.07] bg-[#101217] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-400/15 hover:bg-[#12141a]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[8px] font-black uppercase tracking-[0.16em] text-white/25">
            {label}
          </p>

          <p className="mt-3 text-[26px] font-black tracking-[-0.055em] text-white">
            {value}
          </p>

          <p className="mt-1 text-[11px] leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${toneStyle.icon}`}
        >
          <Icon size={17} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 text-[9px] font-black text-violet-300 opacity-0 transition group-hover:opacity-100">
        Open management
        <ChevronRight size={11} />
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
      <p className="text-[7px] font-black uppercase tracking-[0.12em] text-white/20">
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
  icon: Icon,
  emptyText,
  children,
}: {
  eyebrow: string;
  title: string;
  count: number;
  icon: typeof ArrowDownToLine;
  emptyText: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#101217]">
      <div className="border-b border-white/[0.06] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
              <Icon size={17} />
            </div>

            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.17em] text-violet-300/80">
                {eyebrow}
              </p>

              <h2 className="mt-1 text-lg font-black tracking-[-0.025em] text-white">
                {title}
              </h2>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-amber-400/10 bg-amber-400/[0.055] px-3 py-1.5 text-[8px] font-black text-amber-300">
            {count} pending
          </span>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {count === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.08] bg-black/10 px-5 py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10">
              <CheckCircle2
                size={18}
                className="text-emerald-300"
              />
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
    <article className="group rounded-2xl border border-white/[0.06] bg-black/[0.10] p-4 transition hover:border-white/[0.10] hover:bg-white/[0.02]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10">
          <ArrowDownToLine
            size={17}
            className="text-emerald-300"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black tracking-[-0.015em] text-white">
                Deposit #{deposit.id}
              </p>

              <p className="mt-1 break-all text-[9px] font-bold text-white/20">
                {deposit.reference}
              </p>

              {deposit.payment_reference && (
                <p className="mt-1 break-all text-[9px] text-white/20">
                  Payment:{" "}
                  {deposit.payment_reference}
                </p>
              )}
            </div>

            <p className="shrink-0 text-sm font-black text-emerald-300 sm:text-right">
              +{formatNaira(deposit.amount)}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[8px] font-black text-white/30">
              User #{deposit.user_id}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/[0.07] px-2.5 py-1 text-[8px] font-black text-amber-300">
              <Clock3 size={9} />
              Pending
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-400/15 bg-red-400/[0.04] px-3 text-[9px] font-black text-red-300 transition hover:bg-red-400/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-[9px] font-black text-white shadow-[0_8px_20px_rgba(16,185,129,0.10)] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <RefreshCw
                    size={12}
                    className="animate-spin"
                  />
                  Approving...
                </>
              ) : (
                <>
                  <Check size={12} />
                  Approve
                </>
              )}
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
    <article className="group rounded-2xl border border-white/[0.06] bg-black/[0.10] p-4 transition hover:border-white/[0.10] hover:bg-white/[0.02]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10">
          <ArrowUpFromLine
            size={17}
            className="text-red-300"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black tracking-[-0.015em] text-white">
                Withdrawal #{withdrawal.id}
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
              −{formatNaira(withdrawal.amount)}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[8px] font-black text-white/30">
              User #{withdrawal.user_id}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/[0.07] px-2.5 py-1 text-[8px] font-black text-amber-300">
              <Clock3 size={9} />
              Pending
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={onReject}
              className="min-h-10 rounded-xl border border-red-400/15 bg-red-400/[0.04] px-3 text-[9px] font-black text-red-300 transition hover:bg-red-400/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reject
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onApprove}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-[9px] font-black text-white shadow-[0_8px_20px_rgba(16,185,129,0.10)] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <RefreshCw
                    size={12}
                    className="animate-spin"
                  />
                  Approving...
                </>
              ) : (
                <>
                  <Check size={12} />
                  Approve
                </>
              )}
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
  icon: Icon,
  featured = false,
}: {
  href: string;
  title: string;
  description: string;
  icon: typeof Users;
  featured?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 ${
        featured
          ? "border-violet-400/12 bg-violet-500/[0.045] hover:border-violet-400/22 hover:bg-violet-500/[0.07]"
          : "border-white/[0.06] bg-black/[0.10] hover:border-white/[0.11] hover:bg-white/[0.025]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${
            featured
              ? "bg-violet-400/10 text-violet-300"
              : "bg-white/[0.05] text-white/40"
          }`}
        >
          <Icon size={16} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-black tracking-[-0.015em] text-white">
            {title}
          </p>

          <p className="mt-1 text-[11px] leading-5 text-white/25">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-end">
        <ChevronRight
          size={12}
          className="text-white/10 transition group-hover:translate-x-0.5 group-hover:text-violet-300"
        />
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
      glow:
        "bg-white/[0.02]",
    },

    green: {
      icon:
        "bg-emerald-400/10 text-emerald-300",
      glow:
        "bg-emerald-500/[0.045]",
    },

    purple: {
      icon:
        "bg-violet-400/10 text-violet-300",
      glow:
        "bg-violet-500/[0.05]",
    },

    orange: {
      icon:
        "bg-orange-400/10 text-orange-300",
      glow:
        "bg-orange-500/[0.04]",
    },

    blue: {
      icon:
        "bg-blue-400/10 text-blue-300",
      glow:
        "bg-blue-500/[0.04]",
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