"use client";

import { useEffect, useState } from "react";

import { getToken } from "@/lib/auth";

type Withdrawal = {
  id: number;
  user_id: number;
  amount: number;
  status: string;
  withdrawal_method?: string | null;
  account_name?: string | null;
  account_number?: string | null;
  bank_name?: string | null;
  created_at: string;
  updated_at?: string | null;
};

type ActionType = "approve" | "reject" | "complete" | null;

function formatAmount(amount: number) {
  return `₦${Number(amount).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusClasses(status: string) {
  switch (status) {
    case "PENDING":
      return "border-amber-200 bg-amber-50 text-amber-700";

    case "APPROVED":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "PROCESSING":
      return "border-purple-200 bg-purple-50 text-purple-700";

    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "REJECTED":
      return "border-red-200 bg-red-50 text-red-700";

    default:
      return "border-gray-200 bg-gray-50 text-gray-600";
  }
}

function WithdrawalSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-[145px] animate-pulse rounded-2xl border border-gray-200 bg-white"
        />
      ))}
    </div>
  );
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<
    Withdrawal[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);

  const [action, setAction] =
    useState<ActionType>(null);

  const [reason, setReason] = useState("");
  const [processing, setProcessing] = useState(false);

  async function loadWithdrawals() {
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
        "/api/admin/withdrawals/pending",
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
          data?.detail ||
            "Unable to load pending withdrawals."
        );
      }

      const data =
        (await response.json()) as Withdrawal[];

      setWithdrawals(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load withdrawals."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWithdrawals();
  }, []);

  function openAction(
    withdrawal: Withdrawal,
    actionType: ActionType
  ) {
    setSelectedWithdrawal(withdrawal);
    setAction(actionType);
    setReason("");
    setError("");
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
        "Please provide a rejection reason."
      );

      return;
    }

    try {
      setProcessing(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      let endpoint = "";

      if (action === "approve") {
        endpoint =
          `/api/admin/withdrawals/` +
          `${selectedWithdrawal.id}/approve`;
      }

      if (action === "reject") {
        endpoint =
          `/api/admin/withdrawals/` +
          `${selectedWithdrawal.id}/reject`;
      }

      if (action === "complete") {
        endpoint =
          `/api/admin/withdrawals/` +
          `${selectedWithdrawal.id}/complete`;
      }

      const body =
        action === "reject"
          ? JSON.stringify({
              reason: reason.trim(),
            })
          : undefined;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body,
      });

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => null);

        throw new Error(
          data?.detail ||
            `Unable to ${action} withdrawal.`
        );
      }

      closeAction();

      await loadWithdrawals();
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
                  <span className="h-2 w-2 rounded-full bg-orange-500" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-600">
                    Withdrawal review
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Withdrawal Management
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Review withdrawal requests, approve
                  valid payouts, reject invalid requests,
                  and mark completed withdrawals.
                </p>
              </div>

              <button
                type="button"
                onClick={loadWithdrawals}
                disabled={loading}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-700 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Refreshing..."
                  : "Refresh"}
              </button>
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

                <div className="min-w-0">
                  <p className="text-sm font-black text-red-800">
                    Withdrawal operation failed
                  </p>

                  <p className="mt-1 break-words text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================================================== */}
          {/* SUMMARY */}
          {/* ================================================== */}

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                Pending withdrawals
              </p>

              <p className="mt-2 text-3xl font-black text-gray-950">
                {loading
                  ? "—"
                  : withdrawals.length}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Requests currently requiring attention
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                Withdrawal value
              </p>

              <p className="mt-2 text-3xl font-black text-gray-950">
                {loading
                  ? "—"
                  : formatAmount(
                      withdrawals.reduce(
                        (total, withdrawal) =>
                          total +
                          Number(
                            withdrawal.amount
                          ),
                        0
                      )
                    )}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Total value in the current queue
              </p>
            </div>
          </div>

          {/* ================================================== */}
          {/* WITHDRAWAL LIST */}
          {/* ================================================== */}

          <section>
            <div className="mb-4">
              <h2 className="text-lg font-black tracking-tight text-gray-950">
                Withdrawal queue
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                Carefully verify payout details before
                completing a withdrawal.
              </p>
            </div>

            {loading ? (
              <WithdrawalSkeleton />
            ) : withdrawals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-black text-emerald-600">
                  ✓
                </div>

                <h3 className="mt-5 text-lg font-black text-gray-950">
                  No pending withdrawals
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-gray-400">
                  There are currently no withdrawal
                  requests waiting for administration.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {withdrawals.map((withdrawal) => {
                  const actions =
                    getAvailableActions(
                      withdrawal
                    );

                  return (
                    <div
                      key={withdrawal.id}
                      className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                    >
                      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                        {/* INFO */}

                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-lg font-black text-orange-600">
                            ↑
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-black text-gray-950">
                                Withdrawal #
                                {withdrawal.id}
                              </h3>

                              <span
                                className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${getStatusClasses(
                                  withdrawal.status
                                )}`}
                              >
                                {withdrawal.status.replace(
                                  /_/g,
                                  " "
                                )}
                              </span>
                            </div>

                            <p className="mt-2 text-xl font-black text-gray-950">
                              {formatAmount(
                                withdrawal.amount
                              )}
                            </p>

                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-gray-400">
                              <span>
                                User #
                                {withdrawal.user_id}
                              </span>

                              <span>
                                {formatDate(
                                  withdrawal.created_at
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

                            {/* BANK DETAILS */}

                            {(withdrawal.bank_name ||
                              withdrawal.account_name ||
                              withdrawal.account_number) && (
                              <div className="mt-3 grid gap-2 rounded-xl bg-gray-50 p-3 sm:grid-cols-3">
                                {withdrawal.bank_name && (
                                  <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.1em] text-gray-400">
                                      Bank
                                    </p>

                                    <p className="mt-1 truncate text-xs font-bold text-gray-700">
                                      {
                                        withdrawal.bank_name
                                      }
                                    </p>
                                  </div>
                                )}

                                {withdrawal.account_name && (
                                  <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.1em] text-gray-400">
                                      Account name
                                    </p>

                                    <p className="mt-1 truncate text-xs font-bold text-gray-700">
                                      {
                                        withdrawal.account_name
                                      }
                                    </p>
                                  </div>
                                )}

                                {withdrawal.account_number && (
                                  <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.1em] text-gray-400">
                                      Account number
                                    </p>

                                    <p className="mt-1 font-mono text-xs font-bold text-gray-700">
                                      {
                                        withdrawal.account_number
                                      }
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* ACTIONS */}

                        {actions.length > 0 && (
                          <div className="flex shrink-0 flex-col gap-2 sm:flex-row xl:flex-col 2xl:flex-row">
                            {actions.includes(
                              "approve"
                            ) && (
                              <button
                                type="button"
                                onClick={() =>
                                  openAction(
                                    withdrawal,
                                    "approve"
                                  )
                                }
                                className="rounded-xl bg-gray-950 px-5 py-3 text-sm font-black text-white transition hover:bg-[#635BFF]"
                              >
                                Approve
                              </button>
                            )}

                            {actions.includes(
                              "complete"
                            ) && (
                              <button
                                type="button"
                                onClick={() =>
                                  openAction(
                                    withdrawal,
                                    "complete"
                                  )
                                }
                                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-700"
                              >
                                Complete
                              </button>
                            )}

                            {actions.includes(
                              "reject"
                            ) && (
                              <button
                                type="button"
                                onClick={() =>
                                  openAction(
                                    withdrawal,
                                    "reject"
                                  )
                                }
                                className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-600 transition hover:bg-red-100"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ================================================== */}
      {/* ACTION MODAL */}
      {/* ================================================== */}

      {selectedWithdrawal && action && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                  Withdrawal review
                </p>

                <h2 className="mt-2 text-xl font-black text-gray-950">
                  {action === "approve" &&
                    "Approve withdrawal?"}

                  {action === "reject" &&
                    "Reject withdrawal?"}

                  {action === "complete" &&
                    "Complete withdrawal?"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeAction}
                disabled={processing}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-gray-200 disabled:opacity-50"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-gray-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold text-gray-400">
                  Withdrawal
                </span>

                <span className="text-sm font-black text-gray-900">
                  #{selectedWithdrawal.id}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="text-xs font-bold text-gray-400">
                  Amount
                </span>

                <span className="text-lg font-black text-gray-950">
                  {formatAmount(
                    selectedWithdrawal.amount
                  )}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="text-xs font-bold text-gray-400">
                  User
                </span>

                <span className="text-sm font-black text-gray-900">
                  #{selectedWithdrawal.user_id}
                </span>
              </div>
            </div>

            {action === "reject" && (
              <div className="mt-5">
                <label
                  htmlFor="rejection-reason"
                  className="text-xs font-black uppercase tracking-[0.12em] text-gray-500"
                >
                  Rejection reason
                </label>

                <textarea
                  id="rejection-reason"
                  value={reason}
                  onChange={(event) =>
                    setReason(event.target.value)
                  }
                  rows={4}
                  placeholder="Explain why this withdrawal is being rejected..."
                  className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
                />
              </div>
            )}

            {action === "complete" && (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm font-black text-emerald-800">
                  Confirm payout completion
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-emerald-700">
                  Only mark this withdrawal as completed
                  after the payout has actually been sent
                  successfully.
                </p>
              </div>
            )}

            {action === "approve" && (
              <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-black text-blue-800">
                  Confirm withdrawal approval
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-blue-700">
                  Make sure the withdrawal details have
                  been verified before approving it.
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeAction}
                disabled={processing}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAction}
                disabled={
                  processing ||
                  (action === "reject" &&
                    !reason.trim())
                }
                className={`rounded-xl px-5 py-3 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  action === "reject"
                    ? "bg-red-600 hover:bg-red-700"
                    : action === "complete"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-gray-950 hover:bg-[#635BFF]"
                }`}
              >
                {processing
                  ? "Processing..."
                  : action === "approve"
                    ? "Approve withdrawal"
                    : action === "reject"
                      ? "Reject withdrawal"
                      : "Complete withdrawal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}