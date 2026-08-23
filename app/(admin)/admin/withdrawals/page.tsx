"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getToken } from "@/lib/auth";

/* ============================================================
   TYPES
============================================================ */

type WithdrawalStatus =
  | "PENDING"
  | "APPROVED"
  | "PROCESSING"
  | "COMPLETED"
  | "REJECTED"
  | string;

type Withdrawal = {
  id: number;
  user_id: number;
  amount: number | string;
  status: WithdrawalStatus;
  withdrawal_method?: string | null;
  account_name?: string | null;
  account_number?: string | null;
  bank_name?: string | null;
  created_at: string;
  updated_at?: string | null;
};

type ActionType =
  | "approve"
  | "reject"
  | "complete"
  | null;

/* ============================================================
   HELPERS
============================================================ */

function formatAmount(
  amount: number | string | null | undefined,
) {
  const value = Number(amount ?? 0);

  if (!Number.isFinite(value)) {
    return "₦0.00";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(
  date?: string | null,
) {
  if (!date) {
    return "—";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function getStatusLabel(status: string) {
  return String(status || "")
    .replace(/_/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function getStatusClasses(status: string) {
  switch (String(status).toUpperCase()) {
    case "PENDING":
      return "border-amber-400/20 bg-amber-400/10 text-amber-300";

    case "APPROVED":
      return "border-blue-400/20 bg-blue-400/10 text-blue-300";

    case "PROCESSING":
      return "border-violet-400/20 bg-violet-400/10 text-violet-300";

    case "COMPLETED":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "REJECTED":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    default:
      return "border-white/10 bg-white/[0.04] text-white/35";
  }
}

function getStatusDot(status: string) {
  switch (String(status).toUpperCase()) {
    case "PENDING":
      return "bg-amber-400";

    case "APPROVED":
      return "bg-blue-400";

    case "PROCESSING":
      return "bg-violet-400";

    case "COMPLETED":
      return "bg-emerald-400";

    case "REJECTED":
      return "bg-red-400";

    default:
      return "bg-white/30";
  }
}

function getAvailableActions(
  withdrawal: Withdrawal,
): ActionType[] {
  switch (
    String(withdrawal.status).toUpperCase()
  ) {
    case "PENDING":
      return ["approve", "reject"];

    case "APPROVED":
      return ["complete", "reject"];

    case "PROCESSING":
      return ["complete"];

    default:
      return [];
  }
}

function getErrorMessage(
  data: unknown,
  fallback: string,
) {
  if (
    typeof data === "object" &&
    data !== null &&
    "detail" in data
  ) {
    const detail = (
      data as {
        detail?: unknown;
      }
    ).detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (
      typeof detail === "object" &&
      detail !== null &&
      "message" in detail &&
      typeof detail.message === "string"
    ) {
      return detail.message;
    }
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return fallback;
}

/* ============================================================
   ICON BOX
============================================================ */

function IconBox({
  children,
  tone = "purple",
}: {
  children: React.ReactNode;
  tone?:
    | "purple"
    | "green"
    | "red"
    | "blue"
    | "amber";
}) {
  const classes = {
    purple:
      "bg-violet-400/10 text-violet-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    red:
      "bg-red-400/10 text-red-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    amber:
      "bg-amber-400/10 text-amber-300",
  }[tone];

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${classes}`}
    >
      {children}
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] =
    useState<Withdrawal[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);

  const [action, setAction] =
    useState<ActionType>(null);

  const [reason, setReason] =
    useState("");

  const [processing, setProcessing] =
    useState(false);

  /* ==========================================================
     LOAD WITHDRAWALS
  ========================================================== */

  const loadWithdrawals = useCallback(
    async (showRefreshing = false) => {
      try {
        if (showRefreshing) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found. Please log in again.",
          );
        }

        const response = await fetch(
          "/api/admin/withdrawals/pending",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
            cache: "no-store",
          },
        );

        const data = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              data,
              "Unable to load pending withdrawals.",
            ),
          );
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "The server returned an invalid withdrawal response.",
          );
        }

        setWithdrawals(
          data as Withdrawal[],
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load withdrawals.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadWithdrawals();
  }, [loadWithdrawals]);

  /* ==========================================================
     METRICS
  ========================================================== */

  const pendingCount =
    withdrawals.length;

  const totalValue = useMemo(() => {
    return withdrawals.reduce(
      (total, withdrawal) =>
        total +
        Number(withdrawal.amount ?? 0),
      0,
    );
  }, [withdrawals]);

  const pendingAmountCount = useMemo(
    () =>
      withdrawals.filter(
        (withdrawal) =>
          String(
            withdrawal.status,
          ).toUpperCase() === "PENDING",
      ).length,
    [withdrawals],
  );

  const approvedCount = useMemo(
    () =>
      withdrawals.filter(
        (withdrawal) =>
          String(
            withdrawal.status,
          ).toUpperCase() === "APPROVED",
      ).length,
    [withdrawals],
  );

  const processingCount = useMemo(
    () =>
      withdrawals.filter(
        (withdrawal) =>
          String(
            withdrawal.status,
          ).toUpperCase() === "PROCESSING",
      ).length,
    [withdrawals],
  );

  /* ==========================================================
     OPEN ACTION
  ========================================================== */

  function openAction(
    withdrawal: Withdrawal,
    actionType: ActionType,
  ) {
    if (!actionType) {
      return;
    }

    setSelectedWithdrawal(
      withdrawal,
    );

    setAction(actionType);
    setReason("");
    setError("");
    setSuccess("");
  }

  /* ==========================================================
     CLOSE ACTION
  ========================================================== */

  function closeAction() {
    if (processing) {
      return;
    }

    setSelectedWithdrawal(null);
    setAction(null);
    setReason("");
  }

  /* ==========================================================
     HANDLE ACTION
  ========================================================== */

  async function handleAction() {
    if (
      !selectedWithdrawal ||
      !action
    ) {
      return;
    }

    if (
      action === "reject" &&
      !reason.trim()
    ) {
      setError(
        "Please provide a clear reason for rejecting this withdrawal.",
      );

      return;
    }

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found. Please log in again.",
        );
      }

      const endpoint =
        `/api/admin/withdrawals/${selectedWithdrawal.id}/` +
        action;

      const response = await fetch(
        endpoint,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type":
              "application/json",
          },
          body:
            action === "reject"
              ? JSON.stringify({
                  reason: reason.trim(),
                })
              : undefined,
        },
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            `Unable to ${action} withdrawal.`,
          ),
        );
      }

      const withdrawalId =
        selectedWithdrawal.id;

      setSelectedWithdrawal(null);
      setAction(null);
      setReason("");

      setSuccess(
        action === "approve"
          ? `Withdrawal #${withdrawalId} was approved successfully.`
          : action === "reject"
            ? `Withdrawal #${withdrawalId} was rejected successfully.`
            : `Withdrawal #${withdrawalId} was marked as completed successfully.`,
      );

      await loadWithdrawals(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} withdrawal.`,
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ========================================================
          AMBIENT BACKGROUND
      ======================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[430px] w-[430px] rounded-full bg-violet-600/10 blur-[130px]" />

        <div className="absolute right-[-100px] top-[30%] h-[380px] w-[380px] rounded-full bg-orange-500/5 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[45%] h-[360px] w-[360px] rounded-full bg-blue-500/5 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.028]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize:
              "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                  P
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="text-[10px] font-bold text-white/25">
                    Financial operations
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-orange-300">
                    Withdrawal control
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1.5 text-[9px] font-black text-emerald-300">
                    Secure review queue
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Withdrawal management.
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Review payout requests, verify account details,
                  and safely move withdrawals through the
                  approval lifecycle.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </a>

              <a
                href="/admin/wallet"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Wallet control
              </a>

              <button
                type="button"
                onClick={() =>
                  void loadWithdrawals(true)
                }
                disabled={
                  loading ||
                  refreshing
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {refreshing && (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}

                {refreshing
                  ? "Refreshing..."
                  : "Refresh queue"}
              </button>
            </div>
          </div>
        </header>

        {/* ====================================================
            ALERTS
        ==================================================== */}

        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() =>
              setError("")
            }
          />
        )}

        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() =>
              setSuccess("")
            }
          />
        )}

        {/* ====================================================
            METRICS
        ==================================================== */}

        <section>
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
              Queue overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              Withdrawal activity
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/30">
              Live view of requests currently available to the
              administrator queue.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Pending requests"
              value={
                loading
                  ? "—"
                  : String(pendingCount)
              }
              description="Requests currently in the queue"
              icon={
                <ClockIcon />
              }
              tone="amber"
            />

            <MetricCard
              label="Queue value"
              value={
                loading
                  ? "—"
                  : formatAmount(
                      totalValue,
                    )
              }
              description="Total value currently visible"
              icon={
                <WalletIcon />
              }
              tone="purple"
            />

            <MetricCard
              label="Approved"
              value={
                loading
                  ? "—"
                  : String(
                      approvedCount,
                    )
              }
              description="Awaiting payout completion"
              icon={
                <CheckIcon />
              }
              tone="blue"
            />

            <MetricCard
              label="Processing"
              value={
                loading
                  ? "—"
                  : String(
                      processingCount,
                    )
              }
              description="Currently being processed"
              icon={
                <ProcessIcon />
              }
              tone="emerald"
            />
          </div>
        </section>

        {/* ====================================================
            QUEUE
        ==================================================== */}

        <section className="mt-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                Review queue
              </p>

              <h2 className="mt-1 text-xl font-black">
                Withdrawal requests
              </h2>

              <p className="mt-1 text-xs leading-5 text-white/30">
                Verify payout destination details before approving or
                completing a withdrawal.
              </p>
            </div>

            {!loading &&
              pendingCount > 0 && (
                <span className="w-fit rounded-full border border-orange-400/15 bg-orange-400/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-orange-300">
                  {pendingCount} in queue
                </span>
              )}
          </div>

          {loading ? (
            <WithdrawalSkeleton />
          ) : withdrawals.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-3">
              {withdrawals.map(
                (withdrawal) => {
                  const actions =
                    getAvailableActions(
                      withdrawal,
                    );

                  return (
                    <WithdrawalCard
                      key={
                        withdrawal.id
                      }
                      withdrawal={
                        withdrawal
                      }
                      actions={actions}
                      onAction={
                        openAction
                      }
                    />
                  );
                },
              )}
            </div>
          )}
        </section>

        {/* ====================================================
            ADMIN NOTE
        ==================================================== */}

        <section className="mt-7">
          <div className="rounded-[24px] border border-amber-400/15 bg-amber-400/[0.05] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <IconBox tone="amber">
                !
              </IconBox>

              <div>
                <p className="text-sm font-black text-amber-300">
                  Financial review reminder
                </p>

                <p className="mt-1 max-w-3xl text-[10px] leading-5 text-amber-200/40">
                  Confirm the requested amount and payout destination
                  before approving a withdrawal. Only mark an approved
                  or processing withdrawal as completed after the payout
                  has actually been sent.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Secure withdrawal control center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/admin/deposits"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Deposits
            </a>

            <a
              href="/admin"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Admin dashboard
            </a>
          </div>
        </footer>
      </div>

      {/* ======================================================
          ACTION MODAL
      ====================================================== */}

      {selectedWithdrawal &&
        action && (
          <ActionModal
            withdrawal={
              selectedWithdrawal
            }
            action={action}
            reason={reason}
            processing={processing}
            onReasonChange={
              setReason
            }
            onClose={closeAction}
            onConfirm={
              handleAction
            }
          />
        )}
    </main>
  );
}

/* ============================================================
   METRIC CARD
============================================================ */

function MetricCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  tone:
    | "amber"
    | "purple"
    | "blue"
    | "emerald";
}) {
  const toneClasses = {
    amber:
      "bg-amber-400/10 text-amber-300",
    purple:
      "bg-violet-400/10 text-violet-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    emerald:
      "bg-emerald-400/10 text-emerald-300",
  };

  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-black tracking-[-0.045em] text-white">
            {value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   WITHDRAWAL CARD
============================================================ */

function WithdrawalCard({
  withdrawal,
  actions,
  onAction,
}: {
  withdrawal: Withdrawal;
  actions: ActionType[];
  onAction: (
    withdrawal: Withdrawal,
    action: ActionType,
  ) => void;
}) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] transition duration-200 hover:border-white/15 hover:bg-white/[0.045]">
      <div className="p-4 sm:p-5 lg:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-400/10 text-lg font-black text-orange-300">
              ↑
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-black text-white/80">
                  Withdrawal #{withdrawal.id}
                </h3>

                <StatusBadge
                  status={
                    withdrawal.status
                  }
                />
              </div>

              <p className="mt-2 text-2xl font-black tracking-[-0.045em] text-white">
                {formatAmount(
                  withdrawal.amount,
                )}
              </p>

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-medium text-white/25">
                <span>
                  User #{withdrawal.user_id}
                </span>

                <span>
                  {formatDate(
                    withdrawal.created_at,
                  )}
                </span>

                {withdrawal.withdrawal_method && (
                  <span>
                    {
                      withdrawal.withdrawal_method
                    }
                  </span>
                )}
              </div>

              {(withdrawal.bank_name ||
                withdrawal.account_name ||
                withdrawal.account_number) && (
                <div className="mt-4 grid gap-2 rounded-2xl border border-white/[0.06] bg-black/10 p-3 sm:grid-cols-3">
                  {withdrawal.bank_name && (
                    <DetailItem
                      label="Bank"
                      value={
                        withdrawal.bank_name
                      }
                    />
                  )}

                  {withdrawal.account_name && (
                    <DetailItem
                      label="Account name"
                      value={
                        withdrawal.account_name
                      }
                    />
                  )}

                  {withdrawal.account_number && (
                    <DetailItem
                      label="Account number"
                      value={
                        withdrawal.account_number
                      }
                      mono
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {actions.length > 0 && (
            <div className="grid shrink-0 gap-2 sm:flex xl:flex-col 2xl:flex-row">
              {actions.includes(
                "approve",
              ) && (
                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      withdrawal,
                      "approve",
                    )
                  }
                  className="min-h-11 rounded-xl bg-violet-500 px-5 py-3 text-xs font-black text-white shadow-lg shadow-violet-500/10 transition hover:bg-violet-400"
                >
                  Approve
                </button>
              )}

              {actions.includes(
                "complete",
              ) && (
                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      withdrawal,
                      "complete",
                    )
                  }
                  className="min-h-11 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-black text-white transition hover:bg-emerald-400"
                >
                  Complete
                </button>
              )}

              {actions.includes(
                "reject",
              ) && (
                <button
                  type="button"
                  onClick={() =>
                    onAction(
                      withdrawal,
                      "reject",
                    )
                  }
                  className="min-h-11 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-5 py-3 text-xs font-black text-red-300 transition hover:bg-red-400/[0.1]"
                >
                  Reject
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid border-t border-white/[0.06] bg-black/[0.08] sm:grid-cols-3">
        <div className="border-b border-white/[0.06] p-3.5 sm:border-b-0 sm:border-r">
          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
            Status
          </p>

          <p className="mt-1 text-[10px] font-black text-white/55">
            {getStatusLabel(
              withdrawal.status,
            )}
          </p>
        </div>

        <div className="border-b border-white/[0.06] p-3.5 sm:border-b-0 sm:border-r">
          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
            Submitted
          </p>

          <p className="mt-1 text-[10px] font-black text-white/55">
            {formatDate(
              withdrawal.created_at,
            )}
          </p>
        </div>

        <div className="p-3.5">
          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
            Withdrawal ID
          </p>

          <p className="mt-1 font-mono text-[10px] font-black text-white/55">
            #{withdrawal.id}
          </p>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   DETAIL ITEM
============================================================ */

function DetailItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[8px] font-black uppercase tracking-[0.1em] text-white/20">
        {label}
      </p>

      <p
        className={`mt-1 truncate text-[10px] font-bold text-white/55 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   ACTION MODAL
============================================================ */

function ActionModal({
  withdrawal,
  action,
  reason,
  processing,
  onReasonChange,
  onClose,
  onConfirm,
}: {
  withdrawal: Withdrawal;
  action: Exclude<ActionType, null>;
  reason: string;
  processing: boolean;
  onReasonChange: (
    value: string,
  ) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const isReject =
    action === "reject";

  const isComplete =
    action === "complete";

  const isApprove =
    action === "approve";

  const title = isApprove
    ? "Approve withdrawal?"
    : isReject
      ? "Reject withdrawal?"
      : "Complete withdrawal?";

  const buttonLabel = processing
    ? "Processing..."
    : isApprove
      ? "Approve withdrawal"
      : isReject
        ? "Reject withdrawal"
        : "Complete withdrawal";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-3 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="withdrawal-action-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[30px] border border-white/10 bg-[#111514] shadow-2xl shadow-black/50">
        <div className="border-b border-white/[0.07] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <IconBox
                tone={
                  isReject
                    ? "red"
                    : isComplete
                      ? "green"
                      : "purple"
                }
              >
                {isReject
                  ? "!"
                  : isComplete
                    ? "✓"
                    : "↑"}
              </IconBox>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                  Administrative action
                </p>

                <h2
                  id="withdrawal-action-title"
                  className="mt-1 text-xl font-black tracking-tight"
                >
                  {title}
                </h2>

                <p className="mt-1 text-[10px] leading-5 text-white/30">
                  Confirm the request details before continuing.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-lg font-bold text-white/35 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
              aria-label="Close dialog"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* SUMMARY */}

          <div className="rounded-[22px] border border-white/[0.07] bg-black/15 p-4">
            <InfoRow
              label="Withdrawal"
              value={`#${withdrawal.id}`}
            />

            <InfoRow
              label="Amount"
              value={formatAmount(
                withdrawal.amount,
              )}
              emphasized
            />

            <InfoRow
              label="User"
              value={`#${withdrawal.user_id}`}
            />

            {withdrawal.withdrawal_method && (
              <InfoRow
                label="Method"
                value={
                  withdrawal.withdrawal_method
                }
              />
            )}

            {withdrawal.bank_name && (
              <InfoRow
                label="Bank"
                value={
                  withdrawal.bank_name
                }
              />
            )}

            {withdrawal.account_number && (
              <InfoRow
                label="Account"
                value={
                  withdrawal.account_number
                }
                mono
              />
            )}
          </div>

          {/* APPROVE NOTICE */}

          {isApprove && (
            <Notice
              tone="blue"
              title="Verify before approving"
              text="Confirm the requested amount and payout destination before approving this withdrawal."
            />
          )}

          {/* COMPLETE NOTICE */}

          {isComplete && (
            <Notice
              tone="green"
              title="Confirm payout completion"
              text="Only mark this withdrawal as completed after the payout has actually been sent successfully."
            />
          )}

          {/* REJECT */}

          {isReject && (
            <>
              <div className="mt-5">
                <label
                  htmlFor="withdrawal-rejection-reason"
                  className="mb-2 block text-[9px] font-black uppercase tracking-[0.14em] text-white/35"
                >
                  Rejection reason
                </label>

                <textarea
                  id="withdrawal-rejection-reason"
                  value={reason}
                  onChange={(event) =>
                    onReasonChange(
                      event.target.value,
                    )
                  }
                  rows={4}
                  maxLength={500}
                  disabled={processing}
                  placeholder="Explain why this withdrawal is being rejected..."
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                />

                <div className="mt-1 text-right text-[9px] font-bold text-white/20">
                  {reason.length}/500
                </div>
              </div>

              <Notice
                tone="red"
                title="Administrative record"
                text="The rejection reason will be submitted with the withdrawal action and should clearly explain why the request was not accepted."
              />
            </>
          )}

          {/* ACTIONS */}

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="min-h-11 rounded-xl border border-white/10 bg-white/[0.04] px-5 text-xs font-black text-white/55 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={
                processing ||
                (isReject &&
                  !reason.trim())
              }
              className={[
                "min-h-11 rounded-xl px-5 text-xs font-black text-white transition disabled:cursor-not-allowed disabled:opacity-40",
                isReject
                  ? "bg-red-500 hover:bg-red-400"
                  : isComplete
                    ? "bg-emerald-500 hover:bg-emerald-400"
                    : "bg-violet-500 hover:bg-violet-400",
              ].join(" ")}
            >
              {processing && (
                <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}

              {buttonLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   INFO ROW
============================================================ */

function InfoRow({
  label,
  value,
  emphasized = false,
  mono = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-3 last:border-b-0">
      <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.1em] text-white/25">
        {label}
      </span>

      <span
        className={[
          "truncate text-right",
          emphasized
            ? "text-base font-black text-white"
            : "text-xs font-bold text-white/60",
          mono ? "font-mono" : "",
        ].join(" ")}
      >
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   NOTICE
============================================================ */

function Notice({
  tone,
  title,
  text,
}: {
  tone: "blue" | "green" | "red";
  title: string;
  text: string;
}) {
  const classes = {
    blue: {
      wrapper:
        "border-blue-400/15 bg-blue-400/[0.05]",
      title: "text-blue-300",
      text: "text-blue-200/40",
    },

    green: {
      wrapper:
        "border-emerald-400/15 bg-emerald-400/[0.05]",
      title: "text-emerald-300",
      text: "text-emerald-200/40",
    },

    red: {
      wrapper:
        "border-red-400/15 bg-red-400/[0.05]",
      title: "text-red-300",
      text: "text-red-200/40",
    },
  }[tone];

  return (
    <div
      className={`mt-5 rounded-2xl border p-4 ${classes.wrapper}`}
    >
      <p
        className={`text-xs font-black ${classes.title}`}
      >
        {title}
      </p>

      <p
        className={`mt-1 text-[10px] leading-5 ${classes.text}`}
      >
        {text}
      </p>
    </div>
  );
}

/* ============================================================
   ALERT
============================================================ */

function Alert({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  const success =
    type === "success";

  return (
    <div
      className={[
        "mb-5 flex items-start gap-3 rounded-[22px] border p-4",
        success
          ? "border-emerald-400/20 bg-emerald-500/[0.07]"
          : "border-red-400/20 bg-red-500/[0.07]",
      ].join(" ")}
      role="alert"
    >
      <IconBox
        tone={
          success ? "green" : "red"
        }
      >
        {success ? "✓" : "!"}
      </IconBox>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-black ${
            success
              ? "text-emerald-300"
              : "text-red-300"
          }`}
        >
          {success
            ? "Operation successful"
            : "Operation unavailable"}
        </p>

        <p
          className={`mt-1 break-words text-[11px] leading-5 ${
            success
              ? "text-emerald-200/55"
              : "text-red-200/55"
          }`}
        >
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="text-lg font-bold text-white/25 transition hover:text-white/70"
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState() {
  return (
    <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.025] px-6 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-emerald-400/10 text-xl font-black text-emerald-300">
        ✓
      </div>

      <h3 className="mt-5 text-lg font-black">
        No pending withdrawals
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-white/30">
        There are currently no withdrawal requests waiting
        for administrator review.
      </p>

      <p className="mt-4 text-[9px] font-black uppercase tracking-[0.14em] text-white/15">
        Queue clear
      </p>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function WithdrawalSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({
        length: 5,
      }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]"
        >
          <div className="flex flex-col gap-5 p-5 sm:p-6 xl:flex-row xl:items-center">
            <div className="flex flex-1 gap-4">
              <div className="h-12 w-12 rounded-2xl bg-white/[0.06]" />

              <div className="flex-1 space-y-3">
                <div className="h-4 w-44 rounded bg-white/[0.06]" />

                <div className="h-7 w-28 rounded bg-white/[0.05]" />

                <div className="h-3 w-64 max-w-full rounded bg-white/[0.04]" />

                <div className="h-16 rounded-2xl bg-white/[0.04]" />
              </div>
            </div>

            <div className="h-11 w-32 rounded-xl bg-white/[0.05]" />
          </div>

          <div className="h-14 border-t border-white/[0.06] bg-white/[0.015]" />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${getStatusClasses(
        status,
      )}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${getStatusDot(
          status,
        )}`}
      />

      {getStatusLabel(status)}
    </span>
  );
}

/* ============================================================
   ICONS
============================================================ */

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle
        cx="12"
        cy="12"
        r="8"
      />

      <path
        d="M12 8v4l2.5 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect
        x="4"
        y="5"
        width="16"
        height="14"
        rx="2"
      />

      <path
        d="M16 12h2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="m7 12 3 3 7-7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle
        cx="12"
        cy="12"
        r="8"
      />
    </svg>
  );
}

function ProcessIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M7 7h10M7 12h6M7 17h10"
        strokeLinecap="round"
      />

      <circle
        cx="12"
        cy="12"
        r="9"
      />
    </svg>
  );
}