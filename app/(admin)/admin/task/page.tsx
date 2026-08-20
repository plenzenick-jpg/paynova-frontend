"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { getToken } from "@/lib/auth";

type TaskClaim = {
  id: number;
  user_id: number;
  task_id: number;
  status: string;
  reward: string | number;
  reward_paid: boolean;
  claimed_at: string;
  completed_at: string | null;
  verified_at: string | null;
  proof_submitted_at?: string | null;
  rejection_reason?: string | null;
};

type RejectModalProps = {
  claim: TaskClaim;
  reason: string;
  loading: boolean;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
};

function formatCurrency(value: string | number) {
  const amount = Number(value);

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

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getErrorMessage(data: unknown, fallback: string) {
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
      "message" in detail
    ) {
      const message = (
        detail as {
          message?: unknown;
        }
      ).message;

      if (typeof message === "string") {
        return message;
      }
    }
  }

  return fallback;
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized = status.toUpperCase();

  if (normalized === "SUBMITTED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-amber-700">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Pending review
      </span>
    );
  }

  if (normalized === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Approved
      </span>
    );
  }

  if (normalized === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-gray-600">
      {status}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-xl font-black text-[#635BFF]">
        ✓
      </div>

      <h3 className="mt-5 text-lg font-black text-gray-950">
        No pending task proofs
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-gray-400">
        There are currently no submitted task proofs waiting
        for administrator verification.
      </p>
    </div>
  );
}

function RejectModal({
  claim,
  reason,
  loading,
  onReasonChange,
  onClose,
  onConfirm,
}: RejectModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-task-title"
        className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="border-b border-gray-100 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-500">
                Reject submission
              </p>

              <h2
                id="reject-task-title"
                className="mt-1 text-xl font-black tracking-tight text-gray-950"
              >
                Reject task proof #{claim.id}
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                The user will need a clear reason for the
                rejection.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-lg font-bold text-gray-500 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </div>

        <div className="px-6 py-6">
          <div className="mb-5 rounded-2xl bg-gray-50 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                  User
                </p>

                <p className="mt-1 text-sm font-black text-gray-900">
                  User #{claim.user_id}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                  Reward
                </p>

                <p className="mt-1 text-sm font-black text-gray-950">
                  {formatCurrency(claim.reward)}
                </p>
              </div>
            </div>
          </div>

          <label
            htmlFor="rejection-reason"
            className="mb-2 block text-sm font-black text-gray-900"
          >
            Rejection reason
          </label>

          <textarea
            id="rejection-reason"
            value={reason}
            onChange={(event) =>
              onReasonChange(event.target.value)
            }
            placeholder="Explain why this proof does not meet the task requirements..."
            rows={5}
            maxLength={1000}
            disabled={loading}
            className="w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10 disabled:bg-gray-50"
          />

          <div className="mt-2 flex justify-end">
            <span className="text-[11px] font-medium text-gray-400">
              {reason.length}/1000
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || !reason.trim()}
            className="rounded-xl bg-red-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Rejecting..." : "Reject proof"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminTasksPage() {
  const [claims, setClaims] = useState<TaskClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [rejectingClaim, setRejectingClaim] =
    useState<TaskClaim | null>(null);
  const [rejectionReason, setRejectionReason] =
    useState("");

  async function loadProofs() {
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
        "/api/admin/tasks/proofs/pending",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to load pending task proofs."
          )
        );
      }

      setClaims(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending task proofs."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProofs();
  }, []);

  async function approveProof(claim: TaskClaim) {
    const confirmed = window.confirm(
      `Approve task proof #${claim.id} and pay ${formatCurrency(
        claim.reward
      )} to user #${claim.user_id}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(claim.id);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      const response = await fetch(
        `/api/admin/tasks/proofs/${claim.id}/approve`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to approve this task proof."
          )
        );
      }

      setClaims((current) =>
        current.filter(
          (item) => item.id !== claim.id
        )
      );

      setSuccess(
        `Task proof #${claim.id} approved successfully. ${formatCurrency(
          claim.reward
        )} has been credited to the user's task balance.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to approve this task proof."
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function rejectProof() {
    if (!rejectingClaim) {
      return;
    }

    const reason = rejectionReason.trim();

    if (!reason) {
      setError(
        "A rejection reason is required."
      );
      return;
    }

    try {
      setActionLoading(rejectingClaim.id);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      const response = await fetch(
        `/api/admin/tasks/proofs/${rejectingClaim.id}/reject`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason,
          }),
        }
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to reject this task proof."
          )
        );
      }

      const claimId = rejectingClaim.id;

      setClaims((current) =>
        current.filter(
          (item) => item.id !== claimId
        )
      );

      setRejectingClaim(null);
      setRejectionReason("");

      setSuccess(
        `Task proof #${claimId} has been rejected successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reject this task proof."
      );
    } finally {
      setActionLoading(null);
    }
  }

  const filteredClaims = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return claims;
    }

    return claims.filter((claim) => {
      return (
        String(claim.id).includes(query) ||
        String(claim.user_id).includes(query) ||
        String(claim.task_id).includes(query) ||
        claim.status.toLowerCase().includes(query)
      );
    });
  }, [claims, search]);

  return (
    <div className="min-h-screen">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                    Task administration
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Task Management
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Review submitted task proofs, verify user
                  submissions, and manage reward approvals.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/admin"
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-50"
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={loadProofs}
                  disabled={loading}
                  className="rounded-xl bg-gray-950 px-4 py-3 text-sm font-black text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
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
          {/* ALERTS */}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-black text-red-800">
                    Action unavailable
                  </p>

                  <p className="mt-1 text-sm font-medium leading-5 text-red-600">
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

          {success && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 font-black text-emerald-600">
                  ✓
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-black text-emerald-800">
                    Action completed
                  </p>

                  <p className="mt-1 text-sm font-medium leading-5 text-emerald-600">
                    {success}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  className="ml-auto text-lg font-bold text-emerald-400 hover:text-emerald-600"
                  aria-label="Dismiss success"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* ================================================== */}
          {/* SUMMARY */}
          {/* ================================================== */}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Pending proofs
              </p>

              <p className="mt-2 text-3xl font-black tracking-tight text-gray-950">
                {loading ? "—" : claims.length}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Awaiting verification
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Pending rewards
              </p>

              <p className="mt-2 text-3xl font-black tracking-tight text-gray-950">
                {loading
                  ? "—"
                  : formatCurrency(
                      claims.reduce(
                        (total, claim) =>
                          total + Number(claim.reward || 0),
                        0
                      )
                    )}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Rewards awaiting approval
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Review queue
              </p>

              <p className="mt-2 text-3xl font-black tracking-tight text-[#635BFF]">
                {loading
                  ? "—"
                  : filteredClaims.length}
              </p>

              <p className="mt-1 text-xs font-medium text-gray-400">
                Matching current search
              </p>
            </div>
          </div>

          {/* ================================================== */}
          {/* SEARCH */}
          {/* ================================================== */}

          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                  ⌕
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search by proof, user, task, or status..."
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                />
              </div>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="h-12 rounded-xl border border-gray-200 bg-white px-4 text-sm font-black text-gray-500 transition hover:bg-gray-50"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ================================================== */}
          {/* TABLE */}
          {/* ================================================== */}

          <section className="mt-6">
            {loading ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="hidden animate-pulse lg:block">
                  <div className="h-14 border-b border-gray-100 bg-gray-50" />

                  {Array.from({ length: 6 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-20 border-b border-gray-100 last:border-0"
                      />
                    )
                  )}
                </div>

                <div className="space-y-3 p-4 lg:hidden">
                  {Array.from({ length: 4 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-44 animate-pulse rounded-2xl bg-gray-100"
                      />
                    )
                  )}
                </div>
              </div>
            ) : filteredClaims.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                {/* DESKTOP TABLE */}

                <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px]">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/80">
                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Proof
                          </th>

                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            User
                          </th>

                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Task
                          </th>

                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Reward
                          </th>

                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Submitted
                          </th>

                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Status
                          </th>

                          <th className="px-5 py-4 text-right text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredClaims.map((claim) => (
                          <tr
                            key={claim.id}
                            className="border-b border-gray-100 transition last:border-0 hover:bg-gray-50/70"
                          >
                            <td className="px-5 py-5">
                              <div>
                                <p className="text-sm font-black text-gray-950">
                                  #{claim.id}
                                </p>

                                <p className="mt-1 text-xs font-medium text-gray-400">
                                  Task claim
                                </p>
                              </div>
                            </td>

                            <td className="px-5 py-5">
                              <p className="text-sm font-black text-gray-900">
                                User #{claim.user_id}
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <p className="text-sm font-black text-gray-900">
                                Task #{claim.task_id}
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <p className="text-sm font-black text-gray-950">
                                {formatCurrency(
                                  claim.reward
                                )}
                              </p>

                              <p className="mt-1 text-[11px] font-medium text-gray-400">
                                Task balance
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <p className="text-xs font-bold text-gray-700">
                                {formatDate(
                                  claim.proof_submitted_at ||
                                    claim.completed_at ||
                                    claim.claimed_at
                                )}
                              </p>
                            </td>

                            <td className="px-5 py-5">
                              <StatusBadge
                                status={claim.status}
                              />
                            </td>

                            <td className="px-5 py-5">
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    approveProof(claim)
                                  }
                                  disabled={
                                    actionLoading ===
                                    claim.id
                                  }
                                  className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {actionLoading ===
                                  claim.id
                                    ? "..."
                                    : "Approve"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setRejectingClaim(
                                      claim
                                    );
                                    setRejectionReason(
                                      ""
                                    );
                                    setError("");
                                  }}
                                  disabled={
                                    actionLoading ===
                                    claim.id
                                  }
                                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-black text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* MOBILE CARDS */}

                <div className="space-y-3 lg:hidden">
                  {filteredClaims.map((claim) => (
                    <article
                      key={claim.id}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Proof
                          </p>

                          <h3 className="mt-1 text-lg font-black text-gray-950">
                            #{claim.id}
                          </h3>
                        </div>

                        <StatusBadge
                          status={claim.status}
                        />
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-gray-50 p-3">
                          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                            User
                          </p>

                          <p className="mt-1 text-sm font-black text-gray-900">
                            #{claim.user_id}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 p-3">
                          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                            Task
                          </p>

                          <p className="mt-1 text-sm font-black text-gray-900">
                            #{claim.task_id}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 p-3">
                          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                            Reward
                          </p>

                          <p className="mt-1 text-sm font-black text-gray-950">
                            {formatCurrency(
                              claim.reward
                            )}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 p-3">
                          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                            Submitted
                          </p>

                          <p className="mt-1 text-xs font-bold text-gray-700">
                            {formatDate(
                              claim.proof_submitted_at ||
                                claim.completed_at ||
                                claim.claimed_at
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            approveProof(claim)
                          }
                          disabled={
                            actionLoading === claim.id
                          }
                          className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {actionLoading === claim.id
                            ? "Processing..."
                            : "Approve"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setRejectingClaim(claim);
                            setRejectionReason("");
                            setError("");
                          }}
                          disabled={
                            actionLoading === claim.id
                          }
                          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* ================================================== */}
      {/* REJECTION MODAL */}
      {/* ================================================== */}

      {rejectingClaim && (
        <RejectModal
          claim={rejectingClaim}
          reason={rejectionReason}
          loading={
            actionLoading === rejectingClaim.id
          }
          onReasonChange={setRejectionReason}
          onClose={() => {
            if (
              actionLoading === rejectingClaim.id
            ) {
              return;
            }

            setRejectingClaim(null);
            setRejectionReason("");
          }}
          onConfirm={rejectProof}
        />
      )}
    </div>
  );
}