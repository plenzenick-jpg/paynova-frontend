"use client";

import { useEffect, useState } from "react";

import { getToken } from "@/lib/auth";

type Deposit = {
  id: number;
  user_id: number;
  amount: number | string;
  status: string;
  payment_method?: string | null;
  payment_reference?: string | null;
  reference?: string | null;
  proof_url?: string | null;
  admin_note?: string | null;
  created_at: string;
  updated_at?: string | null;
};

type ReviewModalProps = {
  deposit: Deposit;
  action: "approve" | "reject";
  note: string;
  setNote: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

function formatAmount(amount: number | string) {
  const numericAmount = Number(amount);

  if (Number.isNaN(numericAmount)) {
    return "₦0.00";
  }

  return `₦${numericAmount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }

  return parsedDate.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

function ReviewModal({
  deposit,
  action,
  note,
  setNote,
  loading,
  onClose,
  onConfirm,
}: ReviewModalProps) {
  const approving = action === "approve";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
              Deposit review
            </p>

            <h2 className="mt-2 text-xl font-black tracking-tight text-gray-950">
              {approving ? "Approve deposit" : "Reject deposit"}
            </h2>

            <p className="mt-1 text-sm font-medium leading-6 text-gray-500">
              {approving
                ? "Confirm that this deposit should be credited to the user's wallet."
                : "Provide a reason for rejecting this deposit."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-lg font-bold text-gray-500 transition hover:bg-gray-200"
          >
            ×
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-gray-400">
                Deposit #{deposit.id}
              </p>

              <p className="mt-1 text-lg font-black text-gray-950">
                {formatAmount(deposit.amount)}
              </p>
            </div>

            <span className="rounded-full bg-amber-100 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-amber-700">
              {statusLabel(deposit.status)}
            </span>
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="admin-note"
            className="mb-2 block text-xs font-black uppercase tracking-[0.12em] text-gray-500"
          >
            {approving ? "Admin note" : "Rejection reason"}
          </label>

          <textarea
            id="admin-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={4}
            placeholder={
              approving
                ? "Optional note for this deposit..."
                : "Explain why this deposit is being rejected..."
            }
            className="w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || (!approving && !note.trim())}
            className={`rounded-xl px-5 py-3 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
              approving
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {loading
              ? "Processing..."
              : approving
                ? "Approve deposit"
                : "Reject deposit"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedDeposit, setSelectedDeposit] =
    useState<Deposit | null>(null);

  const [reviewAction, setReviewAction] =
    useState<"approve" | "reject" | null>(null);

  const [adminNote, setAdminNote] = useState("");

  async function loadDeposits() {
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
        "/api/admin/deposits/pending",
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
            "Unable to load pending deposits."
        );
      }

      const data = (await response.json()) as Deposit[];

      setDeposits(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending deposits."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDeposits();
  }, []);

  function openReview(
    deposit: Deposit,
    action: "approve" | "reject"
  ) {
    setSelectedDeposit(deposit);
    setReviewAction(action);
    setAdminNote("");
    setError("");
    setSuccess("");
  }

  function closeReview() {
    if (actionLoading) {
      return;
    }

    setSelectedDeposit(null);
    setReviewAction(null);
    setAdminNote("");
  }

  async function handleReview() {
    if (!selectedDeposit || !reviewAction) {
      return;
    }

    if (reviewAction === "reject" && !adminNote.trim()) {
      setError("A rejection reason is required.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      const endpoint =
        reviewAction === "approve"
          ? `/api/admin/deposits/${selectedDeposit.id}/approve`
          : `/api/admin/deposits/${selectedDeposit.id}/reject`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          admin_note: adminNote.trim() || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(
          () => null
        );

        throw new Error(
          data?.detail ||
            `Unable to ${reviewAction} deposit.`
        );
      }

      setSuccess(
        reviewAction === "approve"
          ? `Deposit #${selectedDeposit.id} was approved successfully.`
          : `Deposit #${selectedDeposit.id} was rejected successfully.`
      );

      closeReview();

      await loadDeposits();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process deposit."
      );
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* HEADER */}
      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-600">
                    Requires review
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Deposit Management
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Review payment confirmations and decide
                  which deposits should be credited to user
                  wallets.
                </p>
              </div>

              <button
                type="button"
                onClick={loadDeposits}
                disabled={loading}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh deposits"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* SUCCESS */}
          {success && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 font-black text-emerald-600">
                  ✓
                </div>

                <p className="text-sm font-bold text-emerald-700">
                  {success}
                </p>
              </div>
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-sm font-black text-red-800">
                    Deposit operation failed
                  </p>

                  <p className="mt-1 text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SUMMARY */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Pending deposits
              </p>

              <p className="mt-2 text-2xl font-black text-gray-950">
                {loading ? "—" : deposits.length}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Awaiting administrator review
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Pending value
              </p>

              <p className="mt-2 text-2xl font-black text-gray-950">
                {loading
                  ? "—"
                  : formatAmount(
                      deposits.reduce(
                        (total, deposit) =>
                          total + Number(deposit.amount || 0),
                        0
                      )
                    )}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Total amount awaiting review
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Review status
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />

                <span className="text-sm font-black text-gray-900">
                  Payment confirmed
                </span>
              </div>

              <p className="mt-1 text-xs font-medium text-gray-400">
                These deposits require final approval.
              </p>
            </div>
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="text-base font-black text-gray-950">
                Pending deposits
              </h2>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Review each confirmed payment before
                crediting the user's wallet.
              </p>
            </div>

            {loading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 5 }).map(
                  (_, index) => (
                    <div
                      key={index}
                      className="h-16 animate-pulse rounded-xl bg-gray-100"
                    />
                  )
                )}
              </div>
            ) : deposits.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-black text-emerald-600">
                  ✓
                </div>

                <h3 className="mt-4 text-base font-black text-gray-950">
                  No pending deposits
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm font-medium leading-6 text-gray-400">
                  All confirmed deposits have been reviewed.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/70">
                      <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                        Deposit
                      </th>

                      <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                        User
                      </th>

                      <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                        Payment
                      </th>

                      <th className="px-5 py-3 text-left text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                        Date
                      </th>

                      <th className="px-5 py-3 text-right text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {deposits.map((deposit) => (
                      <tr
                        key={deposit.id}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-black text-gray-950">
                            {formatAmount(deposit.amount)}
                          </p>

                          <p className="mt-1 text-[11px] font-medium text-gray-400">
                            #{deposit.id}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-gray-900">
                            User #{deposit.user_id}
                          </p>

                          <p className="mt-1 text-[11px] text-gray-400">
                            Account ID {deposit.user_id}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-gray-700">
                            {deposit.payment_method ||
                              "Payment"}
                          </p>

                          <p className="mt-1 max-w-[180px] truncate text-[11px] text-gray-400">
                            {deposit.payment_reference ||
                              deposit.reference ||
                              "No reference"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-xs font-bold text-gray-700">
                            {formatDate(deposit.created_at)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openReview(
                                  deposit,
                                  "reject"
                                )
                              }
                              className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-black text-red-600 transition hover:bg-red-50"
                            >
                              Reject
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openReview(
                                  deposit,
                                  "approve"
                                )
                              }
                              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* MOBILE CARDS */}
          <div className="space-y-3 md:hidden">
            {loading ? (
              Array.from({ length: 4 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="h-52 animate-pulse rounded-2xl bg-white"
                  />
                )
              )
            ) : deposits.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-black text-emerald-600">
                  ✓
                </div>

                <h3 className="mt-4 text-base font-black text-gray-950">
                  No pending deposits
                </h3>

                <p className="mt-1 text-sm font-medium text-gray-400">
                  Everything has been reviewed.
                </p>
              </div>
            ) : (
              deposits.map((deposit) => (
                <div
                  key={deposit.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Deposit #{deposit.id}
                      </p>

                      <p className="mt-2 text-2xl font-black text-gray-950">
                        {formatAmount(deposit.amount)}
                      </p>
                    </div>

                    <span className="rounded-full bg-amber-100 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-amber-700">
                      Pending
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        User
                      </p>

                      <p className="mt-1 text-xs font-bold text-gray-800">
                        #{deposit.user_id}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Payment
                      </p>

                      <p className="mt-1 truncate text-xs font-bold text-gray-800">
                        {deposit.payment_method ||
                          "Payment"}
                      </p>
                    </div>

                    <div className="col-span-2">
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Submitted
                      </p>

                      <p className="mt-1 text-xs font-bold text-gray-800">
                        {formatDate(deposit.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openReview(deposit, "reject")
                      }
                      className="flex-1 rounded-xl border border-red-200 px-4 py-3 text-xs font-black text-red-600 transition hover:bg-red-50"
                    >
                      Reject
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openReview(deposit, "approve")
                      }
                      className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-black text-white transition hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* REVIEW MODAL */}
      {selectedDeposit && reviewAction && (
        <ReviewModal
          deposit={selectedDeposit}
          action={reviewAction}
          note={adminNote}
          setNote={setAdminNote}
          loading={actionLoading}
          onClose={closeReview}
          onConfirm={handleReview}
        />
      )}
    </div>
  );
}