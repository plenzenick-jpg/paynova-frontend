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

  const styles = {
    SUBMITTED:
      "border-amber-200 bg-amber-50 text-amber-700",
    APPROVED:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    REJECTED:
      "border-red-200 bg-red-50 text-red-700",
  };

  const labels = {
    SUBMITTED: "Pending review",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  };

  const style =
    styles[normalized as keyof typeof styles] ??
    "border-gray-200 bg-gray-100 text-gray-600";

  const label =
    labels[normalized as keyof typeof labels] ??
    status.replaceAll("_", " ");

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] ${style}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          normalized === "SUBMITTED"
            ? "bg-amber-500"
            : normalized === "APPROVED"
              ? "bg-emerald-500"
              : normalized === "REJECTED"
                ? "bg-red-500"
                : "bg-gray-400"
        }`}
      />

      {label}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  description,
  accent = false,
}: {
  label: string;
  value: string | number;
  description: string;
  accent?: boolean;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)]">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-[#635BFF] opacity-0 transition group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p
            className={`mt-2 text-2xl font-black tracking-[-0.04em] ${
              accent ? "text-[#635BFF]" : "text-gray-950"
            }`}
          >
            {value}
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-400">
          <span className="h-2 w-2 rounded-full bg-current" />
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  hasSearch,
  onClear,
}: {
  hasSearch: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-2xl font-black text-[#635BFF]">
        ✓
      </div>

      <h3 className="mt-5 text-lg font-black tracking-tight text-gray-950">
        {hasSearch
          ? "No matching proofs"
          : "Review queue is clear"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-gray-400">
        {hasSearch
          ? "No pending task proofs match your current search. Try another proof, user, task, or status."
          : "There are currently no submitted task proofs waiting for administrator verification."}
      </p>

      {hasSearch && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-xl bg-gray-950 px-4 py-2.5 text-xs font-black text-white transition hover:bg-gray-800"
        >
          Clear search
        </button>
      )}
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-md">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-task-title"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/20 bg-white shadow-[0_30px_100px_rgba(0,0,0,0.25)]"
      >
        <div className="border-b border-gray-100 px-6 py-6">
          <div className="flex items-start justify-between gap-5">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-lg font-black text-red-600">
                !
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-500">
                  Proof review
                </p>

                <h2
                  id="reject-task-title"
                  className="mt-1 text-xl font-black tracking-tight text-gray-950"
                >
                  Reject proof #{claim.id}
                </h2>

                <p className="mt-1 text-sm font-medium leading-5 text-gray-400">
                  Give the customer a clear reason so they know what
                  needs to be corrected.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-lg font-bold text-gray-500 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close rejection dialog"
            >
              ×
            </button>
          </div>
        </div>

        <div className="px-6 py-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                Customer
              </p>

              <p className="mt-1 text-sm font-black text-gray-900">
                User #{claim.user_id}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                Reward
              </p>

              <p className="mt-1 text-sm font-black text-gray-950">
                {formatCurrency(claim.reward)}
              </p>
            </div>
          </div>

          <label
            htmlFor="rejection-reason"
            className="mt-6 block text-sm font-black text-gray-900"
          >
            Rejection reason
          </label>

          <textarea
            id="rejection-reason"
            value={reason}
            onChange={(event) =>
              onReasonChange(event.target.value)
            }
            placeholder="Example: The submitted screenshot does not clearly show that the task was completed. Please submit a clearer proof."
            rows={5}
            maxLength={1000}
            disabled={loading}
            autoFocus
            className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm font-medium leading-6 text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10 disabled:bg-gray-100"
          />

          <div className="mt-2 flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-400">
              Be specific and helpful.
            </p>

            <span className="text-[11px] font-bold text-gray-400">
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

  async function apiRequest(
    url: string,
    options: RequestInit = {},
  ) {
    const token = getToken();

    if (!token) {
      throw new Error("Authentication session not found.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        getErrorMessage(
          data,
          "Unable to complete this request.",
        ),
      );
    }

    return data;
  }

  async function loadProofs() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(
        "/api/admin/tasks/proofs/pending",
      );

      setClaims(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending task proofs.",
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
      `Approve task proof #${claim.id} and credit ${formatCurrency(
        claim.reward,
      )} to user #${claim.user_id}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(claim.id);
      setError("");
      setSuccess("");

      await apiRequest(
        `/api/admin/tasks/proofs/${claim.id}/approve`,
        {
          method: "POST",
        },
      );

      setClaims((current) =>
        current.filter((item) => item.id !== claim.id),
      );

      setSuccess(
        `Proof #${claim.id} was approved and ${formatCurrency(
          claim.reward,
        )} was credited to the user's task balance.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to approve this task proof.",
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
      setError("A rejection reason is required.");
      return;
    }

    try {
      setActionLoading(rejectingClaim.id);
      setError("");
      setSuccess("");

      const claimId = rejectingClaim.id;

      await apiRequest(
        `/api/admin/tasks/proofs/${claimId}/reject`,
        {
          method: "POST",
          body: JSON.stringify({
            reason,
          }),
        },
      );

      setClaims((current) =>
        current.filter((item) => item.id !== claimId),
      );

      setRejectingClaim(null);
      setRejectionReason("");

      setSuccess(
        `Proof #${claimId} was rejected successfully and the customer was given the submitted reason.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reject this task proof.",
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

  const pendingRewards = useMemo(() => {
    return claims.reduce(
      (total, claim) => total + Number(claim.reward || 0),
      0,
    );
  }, [claims]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-950">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <header className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                    Task administration
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.045em] text-gray-950 sm:text-4xl">
                  Task Management
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Review customer submissions, verify task completion,
                  and approve or reject rewards from one place.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/admin"
                  className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={loadProofs}
                  disabled={loading}
                  className="inline-flex items-center justify-center rounded-xl bg-gray-950 px-4 py-3 text-sm font-black text-white shadow-sm transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Refreshing..." : "Refresh queue"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ================================================== */}
      {/* CONTENT */}
      {/* ================================================== */}

      <main className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* ALERTS */}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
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
                  className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg font-bold text-red-400 transition hover:bg-red-100 hover:text-red-600"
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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-black text-emerald-600">
                  ✓
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-black text-emerald-800">
                    Review completed
                  </p>

                  <p className="mt-1 text-sm font-medium leading-5 text-emerald-600">
                    {success}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg font-bold text-emerald-400 transition hover:bg-emerald-100 hover:text-emerald-600"
                  aria-label="Dismiss success"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* SUMMARY */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              label="Pending proofs"
              value={loading ? "—" : claims.length}
              description="Submissions awaiting verification"
            />

            <SummaryCard
              label="Pending rewards"
              value={
                loading
                  ? "—"
                  : formatCurrency(pendingRewards)
              }
              description="Total rewards in the review queue"
            />

            <SummaryCard
              label="Current queue"
              value={
                loading ? "—" : filteredClaims.length
              }
              description="Proofs matching the current search"
              accent
            />
          </section>

          {/* SEARCH */}

          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-gray-400">
                  ⌕
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search proof, user, task, or status..."
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm font-semibold text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                />
              </div>

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="h-12 rounded-xl border border-gray-200 bg-white px-5 text-sm font-black text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-gray-400">
                {loading
                  ? "Loading review queue..."
                  : `${filteredClaims.length} ${
                      filteredClaims.length === 1
                        ? "submission"
                        : "submissions"
                    } shown`}
              </p>

              {search && (
                <p className="text-xs font-semibold text-[#635BFF]">
                  Filtering: “{search}”
                </p>
              )}
            </div>
          </section>

          {/* REVIEW QUEUE */}

          <section className="mt-6">
            <div className="mb-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                  Verification queue
                </p>

                <h2 className="mt-1 text-xl font-black tracking-tight text-gray-950">
                  Submitted proofs
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="hidden lg:block">
                  <div className="h-14 animate-pulse border-b border-gray-100 bg-gray-50" />

                  {Array.from({ length: 6 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-20 animate-pulse border-b border-gray-100 bg-white last:border-0"
                      />
                    ),
                  )}
                </div>

                <div className="space-y-3 p-4 lg:hidden">
                  {Array.from({ length: 4 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-48 animate-pulse rounded-2xl bg-gray-100"
                      />
                    ),
                  )}
                </div>
              </div>
            ) : filteredClaims.length === 0 ? (
              <EmptyState
                hasSearch={Boolean(search.trim())}
                onClear={() => setSearch("")}
              />
            ) : (
              <>
                {/* DESKTOP */}

                <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/80">
                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Proof
                          </th>

                          <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Customer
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
                            Review
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredClaims.map((claim) => {
                          const busy =
                            actionLoading === claim.id;

                          return (
                            <tr
                              key={claim.id}
                              className="border-b border-gray-100 transition last:border-0 hover:bg-gray-50/70"
                            >
                              <td className="px-5 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF]/10 text-xs font-black text-[#635BFF]">
                                    #
                                  </div>

                                  <div>
                                    <p className="text-sm font-black text-gray-950">
                                      {claim.id}
                                    </p>

                                    <p className="mt-0.5 text-[11px] font-medium text-gray-400">
                                      Task claim
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-5">
                                <p className="text-sm font-black text-gray-900">
                                  User #{claim.user_id}
                                </p>

                                <p className="mt-1 text-[11px] font-medium text-gray-400">
                                  Customer account
                                </p>
                              </td>

                              <td className="px-5 py-5">
                                <p className="text-sm font-black text-gray-900">
                                  Task #{claim.task_id}
                                </p>

                                <p className="mt-1 text-[11px] font-medium text-gray-400">
                                  Submitted task
                                </p>
                              </td>

                              <td className="px-5 py-5">
                                <p className="text-sm font-black text-gray-950">
                                  {formatCurrency(
                                    claim.reward,
                                  )}
                                </p>

                                <p className="mt-1 text-[11px] font-medium text-gray-400">
                                  Task reward
                                </p>
                              </td>

                              <td className="px-5 py-5">
                                <p className="text-xs font-bold text-gray-700">
                                  {formatDate(
                                    claim.proof_submitted_at ||
                                      claim.completed_at ||
                                      claim.claimed_at,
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
                                    disabled={busy}
                                    className="rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-black text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {busy
                                      ? "Processing..."
                                      : "Approve"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectingClaim(
                                        claim,
                                      );
                                      setRejectionReason("");
                                      setError("");
                                      setSuccess("");
                                    }}
                                    disabled={busy}
                                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-black text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* MOBILE */}

                <div className="space-y-3 lg:hidden">
                  {filteredClaims.map((claim) => {
                    const busy =
                      actionLoading === claim.id;

                    return (
                      <article
                        key={claim.id}
                        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635BFF]/10 text-xs font-black text-[#635BFF]">
                              #
                            </div>

                            <div>
                              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                                Proof
                              </p>

                              <h3 className="mt-0.5 text-lg font-black tracking-tight text-gray-950">
                                {claim.id}
                              </h3>
                            </div>
                          </div>

                          <StatusBadge
                            status={claim.status}
                          />
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-gray-50 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                              Customer
                            </p>

                            <p className="mt-1 text-sm font-black text-gray-900">
                              #{claim.user_id}
                            </p>
                          </div>

                          <div className="rounded-xl bg-gray-50 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                              Task
                            </p>

                            <p className="mt-1 text-sm font-black text-gray-900">
                              #{claim.task_id}
                            </p>
                          </div>

                          <div className="rounded-xl bg-gray-50 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                              Reward
                            </p>

                            <p className="mt-1 text-sm font-black text-gray-950">
                              {formatCurrency(
                                claim.reward,
                              )}
                            </p>
                          </div>

                          <div className="rounded-xl bg-gray-50 p-3.5">
                            <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                              Submitted
                            </p>

                            <p className="mt-1 text-xs font-bold leading-5 text-gray-700">
                              {formatDate(
                                claim.proof_submitted_at ||
                                  claim.completed_at ||
                                  claim.claimed_at,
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
                            disabled={busy}
                            className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {busy
                              ? "Processing..."
                              : "Approve"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setRejectingClaim(claim);
                              setRejectionReason("");
                              setError("");
                              setSuccess("");
                            }}
                            disabled={busy}
                            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {/* REJECTION MODAL */}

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