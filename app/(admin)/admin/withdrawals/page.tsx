"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { getToken } from "@/lib/auth";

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

function formatAmount(amount: number | string) {
  const value = Number(amount || 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(date?: string | null) {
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
  return status.replace(/_/g, " ");
}

function getStatusClasses(status: string) {
  switch (status) {
    case "PENDING":
      return "border-amber-200 bg-amber-50 text-amber-700";

    case "APPROVED":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "PROCESSING":
      return "border-violet-200 bg-violet-50 text-violet-700";

    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "REJECTED":
      return "border-red-200 bg-red-50 text-red-700";

    default:
      return "border-gray-200 bg-gray-50 text-gray-600";
  }
}

function getAvailableActions(
  withdrawal: Withdrawal
): ActionType[] {
  switch (withdrawal.status) {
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

function WithdrawalSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-4">
              <div className="h-12 w-12 rounded-xl bg-gray-200" />

              <div className="space-y-3">
                <div className="h-4 w-44 rounded bg-gray-200" />
                <div className="h-6 w-28 rounded bg-gray-200" />
                <div className="h-3 w-64 rounded bg-gray-200" />
              </div>
            </div>

            <div className="h-11 w-32 rounded-xl bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<
    Withdrawal[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);

  const [action, setAction] =
    useState<ActionType>(null);

  const [reason, setReason] = useState("");
  const [processing, setProcessing] = useState(false);

  const [success, setSuccess] = useState("");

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
            "Authentication session not found. Please log in again."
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
          }
        );

        const data = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          const detail =
            typeof data?.detail === "string"
              ? data.detail
              : data?.detail?.message ||
                "Unable to load pending withdrawals.";

          throw new Error(detail);
        }

        if (!Array.isArray(data)) {
          throw new Error(
            "The server returned an invalid withdrawal response."
          );
        }

        setWithdrawals(data as Withdrawal[]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load withdrawals."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadWithdrawals();
  }, [loadWithdrawals]);

  const pendingCount = withdrawals.length;

  const totalValue = useMemo(() => {
    return withdrawals.reduce(
      (total, withdrawal) =>
        total + Number(withdrawal.amount || 0),
      0
    );
  }, [withdrawals]);

  function openAction(
    withdrawal: Withdrawal,
    actionType: ActionType
  ) {
    setSelectedWithdrawal(withdrawal);
    setAction(actionType);
    setReason("");
    setError("");
    setSuccess("");
  }

  function closeAction() {
    if (processing) {
      return;
    }

    setSelectedWithdrawal(null);
    setAction(null);
    setReason("");
  }

  async function handleAction() {
    if (!selectedWithdrawal || !action) {
      return;
    }

    if (
      action === "reject" &&
      !reason.trim()
    ) {
      setError(
        "Please provide a clear reason for rejecting this withdrawal."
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
          "Authentication session not found. Please log in again."
        );
      }

      const endpoint =
        `/api/admin/withdrawals/${selectedWithdrawal.id}/` +
        action;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body:
          action === "reject"
            ? JSON.stringify({
                reason: reason.trim(),
              })
            : undefined,
      });

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : data?.detail?.message ||
              `Unable to ${action} withdrawal.`;

        throw new Error(detail);
      }

      const successMessage =
        action === "approve"
          ? "Withdrawal approved successfully."
          : action === "reject"
            ? "Withdrawal rejected successfully."
            : "Withdrawal marked as completed successfully.";

      closeAction();

      setSuccess(successMessage);

      await loadWithdrawals(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} withdrawal.`
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc]">
      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-orange-500" />

                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-600">
                  Financial operations
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                Withdrawal Management
              </h1>

              <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                Review, approve, reject, and complete
                user withdrawal requests securely.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadWithdrawals(true)}
              disabled={loading || refreshing}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-5 text-sm font-black text-gray-700 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {refreshing ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-[#635BFF]" />
                  Refreshing
                </>
              ) : (
                "Refresh queue"
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ================================================= */}
      {/* CONTENT */}
      {/* ================================================= */}

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
                !
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-red-800">
                  Operation unavailable
                </p>

                <p className="mt-1 break-words text-sm font-medium leading-5 text-red-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                className="ml-auto text-lg font-bold text-red-400 hover:text-red-600"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* SUCCESS */}

        {success && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-black text-emerald-600">
                ✓
              </div>

              <div>
                <p className="text-sm font-black text-emerald-800">
                  Operation successful
                </p>

                <p className="mt-1 text-sm font-medium text-emerald-700">
                  {success}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================= */}
        {/* SUMMARY */}
        {/* ================================================= */}

        <section className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            label="Pending withdrawals"
            value={loading ? "—" : pendingCount}
            description="Requests currently awaiting action"
          />

          <SummaryCard
            label="Queue value"
            value={
              loading ? "—" : formatAmount(totalValue)
            }
            description="Total value of the current queue"
          />

          <SummaryCard
            label="Review status"
            value={
              loading
                ? "—"
                : pendingCount > 0
                  ? "Attention needed"
                  : "All clear"
            }
            description={
              pendingCount > 0
                ? "Withdrawals require administration"
                : "No withdrawals awaiting review"
            }
          />
        </section>

        {/* ================================================= */}
        {/* QUEUE */}
        {/* ================================================= */}

        <section>
          <div className="mb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-black tracking-tight text-gray-950">
                  Withdrawal queue
                </h2>

                <p className="mt-1 text-sm font-medium text-gray-400">
                  Verify the payout details before taking
                  any financial action.
                </p>
              </div>

              {!loading && pendingCount > 0 && (
                <span className="w-fit rounded-full bg-orange-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-orange-600">
                  {pendingCount} awaiting review
                </span>
              )}
            </div>
          </div>

          {loading ? (
            <WithdrawalSkeleton />
          ) : withdrawals.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-3">
              {withdrawals.map((withdrawal) => {
                const actions =
                  getAvailableActions(withdrawal);

                return (
                  <WithdrawalCard
                    key={withdrawal.id}
                    withdrawal={withdrawal}
                    actions={actions}
                    onAction={openAction}
                  />
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ================================================= */}
      {/* ACTION MODAL */}
      {/* ================================================= */}

      {selectedWithdrawal && action && (
        <ActionModal
          withdrawal={selectedWithdrawal}
          action={action}
          reason={reason}
          processing={processing}
          onReasonChange={setReason}
          onClose={closeAction}
          onConfirm={handleAction}
        />
      )}
    </div>
  );
}

/* ========================================================= */
/* SUMMARY CARD */
/* ========================================================= */

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
        {label}
      </p>

      <p className="mt-2 break-words text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-gray-400">
        {description}
      </p>
    </div>
  );
}

/* ========================================================= */
/* EMPTY STATE */
/* ========================================================= */

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-black text-emerald-600">
        ✓
      </div>

      <h3 className="mt-5 text-lg font-black text-gray-950">
        No pending withdrawals
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-gray-400">
        There are currently no withdrawal requests
        waiting for administrative review.
      </p>
    </div>
  );
}

/* ========================================================= */
/* WITHDRAWAL CARD */
/* ========================================================= */

function WithdrawalCard({
  withdrawal,
  actions,
  onAction,
}: {
  withdrawal: Withdrawal;
  actions: ActionType[];
  onAction: (
    withdrawal: Withdrawal,
    action: ActionType
  ) => void;
}) {
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        {/* DETAILS */}

        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-lg font-black text-orange-600">
            ↑
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-black text-gray-950">
                Withdrawal #{withdrawal.id}
              </h3>

              <span
                className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${getStatusClasses(
                  withdrawal.status
                )}`}
              >
                {getStatusLabel(withdrawal.status)}
              </span>
            </div>

            <p className="mt-2 text-xl font-black tracking-tight text-gray-950">
              {formatAmount(withdrawal.amount)}
            </p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-gray-400">
              <span>User #{withdrawal.user_id}</span>

              <span>
                {formatDate(withdrawal.created_at)}
              </span>

              {withdrawal.withdrawal_method && (
                <span>
                  {withdrawal.withdrawal_method}
                </span>
              )}
            </div>

            {/* PAYOUT DETAILS */}

            {(withdrawal.bank_name ||
              withdrawal.account_name ||
              withdrawal.account_number) && (
              <div className="mt-4 grid gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 sm:grid-cols-3">
                {withdrawal.bank_name && (
                  <DetailItem
                    label="Bank"
                    value={withdrawal.bank_name}
                  />
                )}

                {withdrawal.account_name && (
                  <DetailItem
                    label="Account name"
                    value={withdrawal.account_name}
                  />
                )}

                {withdrawal.account_number && (
                  <DetailItem
                    label="Account number"
                    value={withdrawal.account_number}
                    mono
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* ACTIONS */}

        {actions.length > 0 && (
          <div className="grid shrink-0 gap-2 sm:flex xl:flex-col 2xl:flex-row">
            {actions.includes("approve") && (
              <button
                type="button"
                onClick={() =>
                  onAction(withdrawal, "approve")
                }
                className="rounded-xl bg-gray-950 px-5 py-3 text-sm font-black text-white transition hover:bg-[#635BFF]"
              >
                Approve
              </button>
            )}

            {actions.includes("complete") && (
              <button
                type="button"
                onClick={() =>
                  onAction(withdrawal, "complete")
                }
                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-700"
              >
                Complete
              </button>
            )}

            {actions.includes("reject") && (
              <button
                type="button"
                onClick={() =>
                  onAction(withdrawal, "reject")
                }
                className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-600 transition hover:bg-red-100"
              >
                Reject
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

/* ========================================================= */
/* DETAIL ITEM */
/* ========================================================= */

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
      <p className="text-[10px] font-black uppercase tracking-[0.1em] text-gray-400">
        {label}
      </p>

      <p
        className={`mt-1 truncate text-xs font-bold text-gray-700 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

/* ========================================================= */
/* ACTION MODAL */
/* ========================================================= */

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
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const isReject = action === "reject";
  const isComplete = action === "complete";
  const isApprove = action === "approve";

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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="withdrawal-action-title"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6">
        {/* MODAL HEADER */}

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
              Administrative action
            </p>

            <h2
              id="withdrawal-action-title"
              className="mt-2 text-xl font-black tracking-tight text-gray-950"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-lg font-bold text-gray-500 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        {/* SUMMARY */}

        <div className="mt-5 rounded-2xl border border-gray-100 bg-gray-50 p-4">
          <InfoRow
            label="Withdrawal"
            value={`#${withdrawal.id}`}
          />

          <InfoRow
            label="Amount"
            value={formatAmount(withdrawal.amount)}
            emphasized
          />

          <InfoRow
            label="User"
            value={`#${withdrawal.user_id}`}
          />

          {withdrawal.bank_name && (
            <InfoRow
              label="Bank"
              value={withdrawal.bank_name}
            />
          )}

          {withdrawal.account_number && (
            <InfoRow
              label="Account"
              value={withdrawal.account_number}
              mono
            />
          )}
        </div>

        {/* REJECTION */}

        {isReject && (
          <div className="mt-5">
            <label
              htmlFor="withdrawal-rejection-reason"
              className="text-xs font-black uppercase tracking-[0.12em] text-gray-500"
            >
              Rejection reason
            </label>

            <textarea
              id="withdrawal-rejection-reason"
              value={reason}
              onChange={(event) =>
                onReasonChange(event.target.value)
              }
              rows={4}
              disabled={processing}
              placeholder="Explain why this withdrawal is being rejected..."
              className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:bg-gray-50"
            />
          </div>
        )}

        {/* APPROVAL NOTICE */}

        {isApprove && (
          <Notice
            type="blue"
            title="Verify before approving"
            text="Confirm that the withdrawal amount, account details, and user's eligibility have been reviewed before approving this request."
          />
        )}

        {/* COMPLETION NOTICE */}

        {isComplete && (
          <Notice
            type="green"
            title="Confirm payout completion"
            text="Only mark this withdrawal as completed after the payout has actually been sent successfully."
          />
        )}

        {/* REJECTION NOTICE */}

        {isReject && (
          <Notice
            type="red"
            title="This action cannot be treated as routine"
            text="Rejecting a withdrawal changes its status and the reason will be recorded as part of the administrative action."
          />
        )}

        {/* ACTIONS */}

        <div className="mt-6 grid gap-2 sm:flex sm:flex-row-reverse sm:justify-start">
          <button
            type="button"
            onClick={onConfirm}
            disabled={
              processing ||
              (isReject && !reason.trim())
            }
            className={`rounded-xl px-5 py-3 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isReject
                ? "bg-red-600 hover:bg-red-700"
                : isComplete
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-gray-950 hover:bg-[#635BFF]"
            }`}
          >
            {buttonLabel}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ========================================================= */
/* INFO ROW */
/* ========================================================= */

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
    <div className="flex items-center justify-between gap-4 border-b border-gray-200 py-2.5 last:border-b-0">
      <span className="shrink-0 text-xs font-bold text-gray-400">
        {label}
      </span>

      <span
        className={`truncate text-right ${
          emphasized
            ? "text-base font-black text-gray-950"
            : "text-sm font-bold text-gray-800"
        } ${mono ? "font-mono" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

/* ========================================================= */
/* NOTICE */
/* ========================================================= */

function Notice({
  type,
  title,
  text,
}: {
  type: "blue" | "green" | "red";
  title: string;
  text: string;
}) {
  const styles = {
    blue: {
      wrapper:
        "border-blue-200 bg-blue-50",
      title: "text-blue-800",
      text: "text-blue-700",
    },
    green: {
      wrapper:
        "border-emerald-200 bg-emerald-50",
      title: "text-emerald-800",
      text: "text-emerald-700",
    },
    red: {
      wrapper:
        "border-red-200 bg-red-50",
      title: "text-red-800",
      text: "text-red-700",
    },
  };

  const style = styles[type];

  return (
    <div
      className={`mt-5 rounded-2xl border p-4 ${style.wrapper}`}
    >
      <p
        className={`text-sm font-black ${style.title}`}
      >
        {title}
      </p>

      <p
        className={`mt-1 text-xs font-medium leading-5 ${style.text}`}
      >
        {text}
      </p>
    </div>
  );
}