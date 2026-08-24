"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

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

type ReviewAction = "approve" | "reject";

type ReviewModalProps = {
  deposit: Deposit;
  action: ReviewAction;
  note: string;
  setNote: (value: string) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

function formatAmount(amount: number | string) {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return "₦0.00";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function statusLabel(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getPaymentReference(deposit: Deposit) {
  return (
    deposit.payment_reference ||
    deposit.reference ||
    "No payment reference"
  );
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
    const detail = data.detail;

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

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedDeposit, setSelectedDeposit] =
    useState<Deposit | null>(null);

  const [reviewAction, setReviewAction] =
    useState<ReviewAction | null>(null);

  const [adminNote, setAdminNote] = useState("");

  const pendingValue = useMemo(
    () =>
      deposits.reduce(
        (total, deposit) =>
          total + Number(deposit.amount || 0),
        0,
      ),
    [deposits],
  );

  const loadDeposits = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Your authentication session could not be found.",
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
        },
      );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to load pending deposits.",
          ),
        );
      }

      setDeposits(
        Array.isArray(data) ? data : [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending deposits.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeposits();
  }, [loadDeposits]);

  function openReview(
    deposit: Deposit,
    action: ReviewAction,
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

    if (
      reviewAction === "reject" &&
      !adminNote.trim()
    ) {
      setError(
        "Please provide a reason before rejecting this deposit.",
      );
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Your authentication session could not be found.",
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
          admin_note:
            adminNote.trim() || null,
        }),
      });

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            `Unable to ${reviewAction} this deposit.`,
          ),
        );
      }

      const depositId = selectedDeposit.id;

      closeReview();

      setSuccess(
        reviewAction === "approve"
          ? `Deposit #${depositId} was approved successfully.`
          : `Deposit #${depositId} was rejected successfully.`,
      );

      await loadDeposits();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process this deposit.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-gray-950">
      {/* Header */}
      <header className="border-b border-gray-200/80 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-3 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                </span>

                <span className="text-[9px] font-black uppercase tracking-[0.16em] text-amber-700">
                  Payment review queue
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.055em] text-gray-950 sm:text-4xl lg:text-[42px]">
                Deposit management
              </h1>

              <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-gray-500 sm:text-[15px]">
                Review incoming payment submissions,
                verify their details, and approve valid
                deposits before wallet crediting.
              </p>
            </div>

            <button
              type="button"
              onClick={loadDeposits}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2.5 rounded-xl border border-gray-200 bg-white px-4 text-xs font-black text-gray-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#635bff]/25 hover:bg-[#635bff]/5 hover:text-[#635bff] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <RefreshIcon />

              {loading
                ? "Refreshing..."
                : "Refresh queue"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        {/* Alerts */}
        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() => setSuccess("")}
          />
        )}

        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() => setError("")}
          />
        )}

        {/* Metrics */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Pending deposits"
            value={
              loading
                ? "—"
                : deposits.length.toString()
            }
            description="Awaiting administrator review"
            icon={<PendingIcon />}
            tone="amber"
          />

          <MetricCard
            label="Pending value"
            value={
              loading
                ? "—"
                : formatAmount(pendingValue)
            }
            description="Total value currently in queue"
            icon={<WalletIcon />}
            tone="purple"
          />

          <MetricCard
            label="Payment status"
            value="Confirmed"
            description="Submissions ready for verification"
            icon={<CheckIcon />}
            tone="emerald"
          />

          <MetricCard
            label="Review mode"
            value="Manual"
            description="Admin approval required"
            icon={<ShieldIcon />}
            tone="slate"
          />
        </section>

        {/* Queue */}
        <section className="mt-5 overflow-hidden rounded-[28px] border border-gray-200/80 bg-white shadow-[0_18px_55px_rgba(16,24,40,0.045)]">
          <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-black tracking-[-0.03em] text-gray-950">
                    Pending deposits
                  </h2>

                  {!loading && (
                    <span className="rounded-full bg-[#635bff]/10 px-2.5 py-1 text-[9px] font-black text-[#635bff]">
                      {deposits.length}
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-xs font-medium leading-5 text-gray-400">
                  Verify payment information before
                  approving or rejecting a submission.
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-100 bg-gray-50 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                <span className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
                  Admin review required
                </span>
              </div>
            </div>
          </div>

          {/* Desktop */}
          <div className="hidden md:block">
            {loading ? (
              <DesktopSkeleton />
            ) : deposits.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                  <thead>
                    <tr className="border-b border-gray-100 bg-[#fafbfc]">
                      <TableHeader>
                        Deposit
                      </TableHeader>

                      <TableHeader>
                        User
                      </TableHeader>

                      <TableHeader>
                        Payment
                      </TableHeader>

                      <TableHeader>
                        Submitted
                      </TableHeader>

                      <TableHeader align="right">
                        Action
                      </TableHeader>
                    </tr>
                  </thead>

                  <tbody>
                    {deposits.map((deposit) => (
                      <DesktopDepositRow
                        key={deposit.id}
                        deposit={deposit}
                        onApprove={() =>
                          openReview(
                            deposit,
                            "approve",
                          )
                        }
                        onReject={() =>
                          openReview(
                            deposit,
                            "reject",
                          )
                        }
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Mobile */}
          <div className="space-y-3 p-4 md:hidden">
            {loading ? (
              <MobileSkeleton />
            ) : deposits.length === 0 ? (
              <EmptyState compact />
            ) : (
              deposits.map((deposit) => (
                <MobileDepositCard
                  key={deposit.id}
                  deposit={deposit}
                  onApprove={() =>
                    openReview(
                      deposit,
                      "approve",
                    )
                  }
                  onReject={() =>
                    openReview(
                      deposit,
                      "reject",
                    )
                  }
                />
              ))
            )}
          </div>
        </section>
      </main>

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

/* -------------------------------------------------------------------------- */
/* Review Modal                                                               */
/* -------------------------------------------------------------------------- */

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
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#080b16]/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-title"
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-[30px] border border-white/10 bg-white shadow-[0_30px_100px_rgba(8,11,22,0.3)]">
        {/* Modal header */}
        <div className="border-b border-gray-100 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex items-start justify-between gap-5">
            <div className="flex min-w-0 items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  approving
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {approving ? (
                  <CheckIcon />
                ) : (
                  <WarningIcon />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                  Deposit review
                </p>

                <h2
                  id="review-title"
                  className="mt-1 text-xl font-black tracking-[-0.035em] text-gray-950 sm:text-2xl"
                >
                  {approving
                    ? "Approve this deposit?"
                    : "Reject this deposit?"}
                </h2>

                <p className="mt-1.5 text-sm leading-6 text-gray-500">
                  {approving
                    ? "The deposit will be credited to the user's wallet after approval."
                    : "Only reject this deposit after confirming that the payment cannot be verified."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              aria-label="Close review"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-lg font-bold text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ×
            </button>
          </div>
        </div>

        {/* Deposit summary */}
        <div className="px-5 pt-5 sm:px-7 sm:pt-6">
          <div className="rounded-[22px] border border-gray-100 bg-[#f8f9fc] p-5">
            <div className="flex items-start justify-between gap-5">
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
                  Deposit #{deposit.id}
                </p>

                <p className="mt-2 text-2xl font-black tracking-[-0.04em] text-gray-950">
                  {formatAmount(deposit.amount)}
                </p>
              </div>

              <StatusBadge status={deposit.status} />
            </div>

            <div className="mt-5 grid gap-4 border-t border-gray-200/70 pt-4 sm:grid-cols-2">
              <ReviewInfo
                label="User"
                value={`User #${deposit.user_id}`}
              />

              <ReviewInfo
                label="Payment method"
                value={
                  deposit.payment_method ||
                  "Not specified"
                }
              />

              <ReviewInfo
                label="Payment reference"
                value={getPaymentReference(deposit)}
              />

              <ReviewInfo
                label="Submitted"
                value={formatDate(deposit.created_at)}
              />
            </div>
          </div>
        </div>

        {/* Note */}
        <div className="px-5 pt-5 sm:px-7 sm:pt-6">
          <label
            htmlFor="admin-note"
            className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-gray-500"
          >
            {approving
              ? "Admin note"
              : "Rejection reason"}
          </label>

          <textarea
            id="admin-note"
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
            rows={4}
            maxLength={500}
            autoFocus
            placeholder={
              approving
                ? "Optional internal note..."
                : "Explain why this payment is being rejected..."
            }
            disabled={loading}
            className="w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635bff] focus:ring-4 focus:ring-[#635bff]/10 disabled:cursor-not-allowed disabled:bg-gray-50"
          />

          <div className="mt-1.5 flex items-start justify-between gap-4">
            <p className="text-[11px] font-medium leading-5 text-gray-400">
              {approving
                ? "Optional internal record for this review."
                : "A clear reason helps the user understand what needs to be corrected."}
            </p>

            <span className="shrink-0 text-[10px] font-bold text-gray-300">
              {note.length}/500
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2.5 px-5 py-5 sm:flex-row sm:justify-end sm:px-7 sm:py-6">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={
              loading ||
              (!approving && !note.trim())
            }
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-black text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
              approving
                ? "bg-emerald-600 shadow-emerald-600/15 hover:bg-emerald-700"
                : "bg-red-600 shadow-red-600/15 hover:bg-red-700"
            }`}
          >
            {loading && <Spinner />}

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

/* -------------------------------------------------------------------------- */
/* Desktop Row                                                                */
/* -------------------------------------------------------------------------- */

function DesktopDepositRow({
  deposit,
  onApprove,
  onReject,
}: {
  deposit: Deposit;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <tr className="group border-b border-gray-100 last:border-0 transition-colors hover:bg-[#fafbff]">
      <td className="px-5 py-5">
        <p className="text-sm font-black text-gray-950">
          {formatAmount(deposit.amount)}
        </p>

        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-[10px] font-bold text-gray-400">
            Deposit #{deposit.id}
          </span>

          <span className="h-1 w-1 rounded-full bg-gray-300" />

          <StatusBadge status={deposit.status} />
        </div>
      </td>

      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-[10px] font-black text-[#635bff]">
            {deposit.user_id}
          </div>

          <div className="min-w-0">
            <p className="text-xs font-black text-gray-900">
              User #{deposit.user_id}
            </p>

            <p className="mt-0.5 text-[10px] font-medium text-gray-400">
              Account ID {deposit.user_id}
            </p>
          </div>
        </div>
      </td>

      <td className="max-w-[280px] px-5 py-5">
        <p className="text-xs font-black text-gray-800">
          {deposit.payment_method ||
            "Payment transfer"}
        </p>

        <p
          title={getPaymentReference(deposit)}
          className="mt-1 truncate text-[10px] font-medium text-gray-400"
        >
          {getPaymentReference(deposit)}
        </p>
      </td>

      <td className="px-5 py-5">
        <p className="text-xs font-bold text-gray-700">
          {formatDate(deposit.created_at)}
        </p>
      </td>

      <td className="px-5 py-5">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onReject}
            className="rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-[11px] font-black text-red-600 transition hover:bg-red-50"
          >
            Reject
          </button>

          <button
            type="button"
            onClick={onApprove}
            className="rounded-xl bg-gray-950 px-3.5 py-2.5 text-[11px] font-black text-white transition hover:bg-[#635bff] hover:shadow-lg hover:shadow-[#635bff]/15"
          >
            Approve
          </button>
        </div>
      </td>
    </tr>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile Card                                                                */
/* -------------------------------------------------------------------------- */

function MobileDepositCard({
  deposit,
  onApprove,
  onReject,
}: {
  deposit: Deposit;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-[0_8px_25px_rgba(16,24,40,0.035)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
            Deposit #{deposit.id}
          </p>

          <p className="mt-2 text-2xl font-black tracking-[-0.04em] text-gray-950">
            {formatAmount(deposit.amount)}
          </p>
        </div>

        <StatusBadge status={deposit.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5">
        <MobileInfo
          label="User"
          value={`#${deposit.user_id}`}
        />

        <MobileInfo
          label="Payment"
          value={
            deposit.payment_method ||
            "Transfer"
          }
        />

        <MobileInfo
          label="Reference"
          value={getPaymentReference(deposit)}
          wide
        />

        <MobileInfo
          label="Submitted"
          value={formatDate(deposit.created_at)}
          wide
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onReject}
          className="rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-black text-red-600 transition hover:bg-red-50 active:scale-[0.98]"
        >
          Reject
        </button>

        <button
          type="button"
          onClick={onApprove}
          className="rounded-xl bg-gray-950 px-4 py-3 text-xs font-black text-white transition hover:bg-[#635bff] active:scale-[0.98]"
        >
          Approve
        </button>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Small Components                                                           */
/* -------------------------------------------------------------------------- */

function ReviewInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
        {label}
      </p>

      <p className="mt-1 truncate text-xs font-bold text-gray-800">
        {value}
      </p>
    </div>
  );
}

function MobileInfo({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
        {label}
      </p>

      <p className="mt-1 truncate text-xs font-bold text-gray-800">
        {value}
      </p>
    </div>
  );
}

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
  tone: "amber" | "purple" | "emerald" | "slate";
}) {
  const toneClasses = {
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-[#635bff]/10 text-[#635bff]",
    emerald: "bg-emerald-50 text-emerald-600",
    slate: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="group rounded-[24px] border border-gray-200/80 bg-white p-5 shadow-[0_12px_35px_rgba(16,24,40,0.035)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(16,24,40,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p className="mt-2 truncate text-xl font-black tracking-[-0.03em] text-gray-950">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-[11px] font-medium leading-5 text-gray-400">
        {description}
      </p>
    </div>
  );
}

function Alert({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  const success = type === "success";

  return (
    <div
      className={`mb-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
        success
          ? "border-emerald-100 bg-emerald-50"
          : "border-red-100 bg-red-50"
      }`}
      role="alert"
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
          success
            ? "bg-emerald-100 text-emerald-600"
            : "bg-red-100 text-red-600"
        }`}
      >
        {success ? "✓" : "!"}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-bold leading-5 ${
            success
              ? "text-emerald-700"
              : "text-red-700"
          }`}
        >
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="text-lg font-bold text-gray-400 transition hover:text-gray-700"
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

function EmptyState({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`text-center ${
        compact
          ? "rounded-2xl border border-gray-200 p-10"
          : "px-6 py-20"
      }`}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-black text-emerald-600">
        ✓
      </div>

      <h3 className="mt-5 text-base font-black text-gray-950">
        Queue is clear
      </h3>

      <p className="mx-auto mt-1 max-w-sm text-sm font-medium leading-6 text-gray-400">
        There are currently no pending deposits waiting
        for administrator review.
      </p>
    </div>
  );
}

function TableHeader({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={`px-5 py-3 ${
        align === "right"
          ? "text-right"
          : "text-left"
      } text-[9px] font-black uppercase tracking-[0.14em] text-gray-400`}
    >
      {children}
    </th>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized = status.toLowerCase();

  let className = "bg-gray-100 text-gray-500";

  if (
    normalized.includes("approved") ||
    normalized.includes("completed") ||
    normalized.includes("success")
  ) {
    className = "bg-emerald-50 text-emerald-600";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("confirm") ||
    normalized.includes("review")
  ) {
    className = "bg-amber-50 text-amber-700";
  } else if (
    normalized.includes("reject") ||
    normalized.includes("fail")
  ) {
    className = "bg-red-50 text-red-600";
  }

  return (
    <span
      className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${className}`}
    >
      {statusLabel(status)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Skeletons                                                                  */
/* -------------------------------------------------------------------------- */

function DesktopSkeleton() {
  return (
    <div className="space-y-2 p-5">
      {Array.from({ length: 6 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-[76px] animate-pulse rounded-2xl bg-gray-100"
          />
        ),
      )}
    </div>
  );
}

function MobileSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-[250px] animate-pulse rounded-[22px] bg-gray-100"
          />
        ),
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Icons                                                                      */
/* -------------------------------------------------------------------------- */

function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 11a8.1 8.1 0 0 0-15.5-2M4 5v4h4M4 13a8.1 8.1 0 0 0 15.5 2M20 19v-4h-4"
      />
    </svg>
  );
}

function PendingIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="8" />
      <path
        strokeLinecap="round"
        d="M12 8v4l2.5 2"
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
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z"
      />

      <path
        strokeLinecap="round"
        d="M16 13h2"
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
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m7 12 3 3 7-7"
      />

      <circle cx="12" cy="12" r="8" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4 19 7v5c0 4.5-2.8 7.2-7 9-4.2-1.8-7-4.5-7-9V7l7-3Z"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m9 12 2 2 4-4"
      />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4 20 19H4L12 4Z"
      />

      <path
        strokeLinecap="round"
        d="M12 9v4"
      />

      <path
        strokeLinecap="round"
        d="M12 16h.01"
      />
    </svg>
  );
}

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
  );
}