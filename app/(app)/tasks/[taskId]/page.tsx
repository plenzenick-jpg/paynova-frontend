"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  claimTask,
  getTask,
  submitTaskProof,
  type Task,
  type TaskClaim,
} from "@/lib/api";

function formatNaira(value: string | number) {
  const amount =
    typeof value === "number" ? value : Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatCategory(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatTier(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatVerification(value: string) {
  const normalized = value.toLowerCase();

  if (normalized.includes("telegram")) {
    return "Telegram verification";
  }

  if (normalized.includes("whatsapp")) {
    return "WhatsApp verification";
  }

  if (normalized.includes("screenshot")) {
    return "Screenshot proof";
  }

  if (normalized.includes("manual")) {
    return "Manual review";
  }

  return formatCategory(value);
}

function formatTimeRemaining(
  expiresAt: string | null,
) {
  if (!expiresAt) {
    return null;
  }

  const remaining =
    new Date(expiresAt).getTime() - Date.now();

  if (remaining <= 0) {
    return "Expired";
  }

  const totalSeconds = Math.floor(
    remaining / 1000,
  );

  const hours = Math.floor(
    totalSeconds / 3600,
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60,
  );

  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }

  return `${seconds}s`;
}

function getStatusLabel(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusStyle(status: string) {
  const normalized = status.toLowerCase();

  if (
    normalized.includes("completed") ||
    normalized.includes("verified") ||
    normalized.includes("approved")
  ) {
    return "border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  if (
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  if (
    normalized.includes("rejected") ||
    normalized.includes("expired") ||
    normalized.includes("failed")
  ) {
    return "border-red-100 bg-red-50 text-red-700";
  }

  return "border-gray-200 bg-gray-50 text-gray-600";
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-100 bg-[#f8faf9] p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-black text-[#12372a]">
        {value}
      </p>
    </div>
  );
}

function PageSkeleton() {
  return (
    <main className="min-h-screen bg-[#f5f8f6]">
      <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="animate-pulse">
          <div className="h-4 w-28 rounded bg-gray-200" />

          <div className="mt-6 h-10 w-3/4 max-w-xl rounded bg-gray-200" />

          <div className="mt-3 h-4 w-full max-w-2xl rounded bg-gray-200" />

          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="rounded-[28px] bg-white p-6">
              <div className="h-5 w-32 rounded bg-gray-200" />

              <div className="mt-5 space-y-3">
                <div className="h-4 w-full rounded bg-gray-100" />
                <div className="h-4 w-5/6 rounded bg-gray-100" />
                <div className="h-4 w-4/6 rounded bg-gray-100" />
              </div>

              <div className="mt-8 h-40 rounded-2xl bg-gray-100" />
            </div>

            <div className="h-72 rounded-[28px] bg-white" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function TaskClaimPage() {
  const params = useParams();
  const router = useRouter();

  const taskId = Number(params.taskId);

  const [task, setTask] =
    useState<Task | null>(null);

  const [claim, setClaim] =
    useState<TaskClaim | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [claiming, setClaiming] =
    useState(false);

  const [submittingProof, setSubmittingProof] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [proofNote, setProofNote] =
    useState("");

  const [timeRemaining, setTimeRemaining] =
    useState<string | null>(null);

  const loadTask = useCallback(async () => {
    if (!Number.isFinite(taskId)) {
      setError("Invalid task.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getTask(taskId);

      setTask(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load this task.",
      );
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

  useEffect(() => {
    if (!claim?.expires_at) {
      setTimeRemaining(null);
      return;
    }

    const updateTimer = () => {
      setTimeRemaining(
        formatTimeRemaining(
          claim.expires_at,
        ),
      );
    };

    updateTimer();

    const interval = window.setInterval(
      updateTimer,
      1000,
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [claim?.expires_at]);

  const claimExpired = useMemo(() => {
    if (!claim?.expires_at) {
      return false;
    }

    return (
      new Date(claim.expires_at).getTime() <=
      Date.now()
    );
  }, [claim?.expires_at, timeRemaining]);

  async function handleClaim() {
    if (!task) {
      return;
    }

    try {
      setClaiming(true);
      setError("");
      setSuccess("");

      const response =
        await claimTask(task.id);

      setClaim(response);

      setSuccess(
        "Task claimed successfully. Complete the task and submit your proof before the claim expires.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to claim this task.",
      );
    } finally {
      setClaiming(false);
    }
  }

  async function handleSubmitProof() {
    if (!claim) {
      return;
    }

    if (!selectedFile) {
      setError(
        "Please select your proof file first.",
      );
      return;
    }

    try {
      setSubmittingProof(true);
      setError("");
      setSuccess("");

      const response =
        await submitTaskProof(
          claim.id,
          selectedFile,
          proofNote,
        );

      setClaim(response.claim);

      setSelectedFile(null);
      setProofNote("");

      setSuccess(
        "Your proof has been submitted successfully and is now awaiting review.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your proof.",
      );
    } finally {
      setSubmittingProof(false);
    }
  }

  if (loading) {
    return <PageSkeleton />;
  }

  if (!task) {
    return (
      <main className="min-h-screen bg-[#f5f8f6]">
        <div className="mx-auto max-w-[800px] px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/tasks"
            className="text-xs font-black text-emerald-700"
          >
            ← Back to tasks
          </Link>

          <div className="mt-8 rounded-[28px] border border-red-100 bg-white p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl font-black text-red-500">
              !
            </div>

            <h1 className="mt-5 text-xl font-black text-[#12372a]">
              Task unavailable
            </h1>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {error ||
                "This task could not be found."}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push("/tasks")
              }
              className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white"
            >
              Back to tasks
            </button>
          </div>
        </div>
      </main>
    );
  }

  const hasActiveClaim =
    claim &&
    !claimExpired &&
    ![
      "COMPLETED",
      "VERIFIED",
      "REJECTED",
      "EXPIRED",
    ].includes(
      claim.status.toUpperCase(),
    );

  const proofSubmitted =
    Boolean(claim?.proof_submitted_at);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f8f6] text-[#102a20]">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* =====================================================
            HEADER
        ===================================================== */}

        <header>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-2 text-xs font-black text-gray-400 transition hover:text-emerald-700"
          >
            <span>←</span>
            Back to Task Marketplace
          </Link>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-emerald-700">
                {formatCategory(task.category)}
              </span>

              <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-gray-500">
                {formatTier(task.tier)}
              </span>
            </div>

            <h1 className="mt-4 max-w-4xl break-words text-3xl font-black tracking-[-0.05em] text-[#12372a] sm:text-4xl lg:text-5xl">
              {task.title}
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-500">
              {task.description}
            </p>
          </div>
        </header>

        {/* =====================================================
            ALERTS
        ===================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-semibold leading-6 text-emerald-700"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white">
              ✓
            </span>

            <span>{success}</span>
          </div>
        )}

        {/* =====================================================
            MAIN CONTENT
        ===================================================== */}

        <div className="mt-7 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* ===================================================
              LEFT
          =================================================== */}

          <div className="min-w-0 space-y-5">
            {/* Reward card */}

            <section className="overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-[0_12px_40px_rgba(16,24,40,0.05)]">
              <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 p-6 sm:p-8">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700/60">
                  Task reward
                </p>

                <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-4xl font-black tracking-[-0.06em] text-[#12372a] sm:text-5xl">
                      {formatNaira(task.reward)}
                    </p>

                    <p className="mt-2 text-xs font-bold text-gray-400">
                      Paid after successful verification
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-black text-emerald-600 shadow-sm">
                    ₦
                  </div>
                </div>
              </div>
            </section>

            {/* Instructions */}

            <section className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.035)] sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 font-black text-emerald-600">
                  01
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">
                    Task instructions
                  </p>

                  <h2 className="mt-1 text-xl font-black tracking-[-0.03em] text-[#12372a]">
                    What you need to do
                  </h2>
                </div>
              </div>

              {task.instructions ? (
                <div className="mt-6 whitespace-pre-wrap rounded-2xl border border-gray-100 bg-[#f8faf9] p-5 text-sm leading-7 text-gray-600">
                  {task.instructions}
                </div>
              ) : (
                <p className="mt-6 text-sm text-gray-400">
                  Follow the task requirements and
                  verification instructions below.
                </p>
              )}

              {task.task_url && (
                <div className="mt-5">
                  <a
                    href={task.task_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#12372a] px-5 py-3 text-xs font-black text-white transition hover:bg-[#0c2a20] active:scale-[0.98]"
                  >
                    Open task
                    <span>↗</span>
                  </a>
                </div>
              )}
            </section>

            {/* Verification */}

            <section className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.035)] sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 font-black text-violet-600">
                  02
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">
                    Verification
                  </p>

                  <h2 className="mt-1 text-xl font-black tracking-[-0.03em] text-[#12372a]">
                    How your task is verified
                  </h2>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <DetailItem
                  label="Verification type"
                  value={formatVerification(
                    task.verification_type,
                  )}
                />

                <DetailItem
                  label="Proof required"
                  value={
                    task.proof_required
                      ? "Yes"
                      : "No"
                  }
                />
              </div>

              {task.proof_instructions && (
                <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/60 p-5">
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-violet-700">
                    Proof instructions
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-violet-950/70">
                    {task.proof_instructions}
                  </p>
                </div>
              )}
            </section>

            {/* Task information */}

            <section className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,0.035)] sm:p-8">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                Task information
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <DetailItem
                  label="Completion time"
                  value={`${task.claim_duration_minutes} minutes`}
                />

                <DetailItem
                  label="Category"
                  value={formatCategory(
                    task.category,
                  )}
                />

                <DetailItem
                  label="Tier"
                  value={formatTier(
                    task.tier,
                  )}
                />

                <DetailItem
                  label="Repeatable"
                  value={
                    task.allow_repeat
                      ? "Yes"
                      : "No"
                  }
                />
              </div>
            </section>
          </div>

          {/* ===================================================
              RIGHT / CLAIM PANEL
          =================================================== */}

          <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
            <section className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_15px_45px_rgba(15,23,42,0.07)]">
              <div className="bg-[#12372a] p-6 text-white sm:p-7">
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-emerald-200/70">
                  Task claim
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em]">
                  {hasActiveClaim
                    ? "Your task is active"
                    : claim
                      ? "Claim status"
                      : "Ready to earn?"}
                </h2>

                <p className="mt-2 text-xs leading-5 text-white/55">
                  {hasActiveClaim
                    ? "Complete the task before your claim expires."
                    : claim
                      ? "Check the current status of your task claim."
                      : "Claim this task to begin your earning opportunity."}
                </p>
              </div>

              <div className="p-6 sm:p-7">
                {!claim && (
                  <>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-emerald-700/60">
                        You will earn
                      </p>

                      <p className="mt-1 text-3xl font-black tracking-[-0.05em] text-[#12372a]">
                        {formatNaira(task.reward)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={claiming}
                      onClick={handleClaim}
                      className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
                    >
                      {claiming ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Claiming...
                        </>
                      ) : (
                        <>
                          Claim task
                          <span>→</span>
                        </>
                      )}
                    </button>

                    <p className="mt-4 text-center text-[10px] leading-5 text-gray-400">
                      By claiming this task, you agree
                      to complete it according to the
                      provided instructions.
                    </p>
                  </>
                )}

                {claim && (
                  <div className="space-y-5">
                    {/* Status */}

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Status
                      </span>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.08em] ${getStatusStyle(
                          claim.status,
                        )}`}
                      >
                        {getStatusLabel(
                          claim.status,
                        )}
                      </span>
                    </div>

                    {/* Timer */}

                    {hasActiveClaim && (
                      <div
                        className={`rounded-2xl border p-5 ${
                          claimExpired
                            ? "border-red-100 bg-red-50"
                            : "border-amber-100 bg-amber-50"
                        }`}
                      >
                        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-500">
                          Time remaining
                        </p>

                        <p
                          className={`mt-1 text-2xl font-black tracking-[-0.04em] ${
                            claimExpired
                              ? "text-red-700"
                              : "text-amber-800"
                          }`}
                        >
                          {timeRemaining ||
                            "Calculating..."}
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-gray-500">
                          Complete the task and
                          submit your proof before
                          the timer expires.
                        </p>
                      </div>
                    )}

                    {/* Reward */}

                    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] font-bold text-gray-400">
                          Reward
                        </span>

                        <span className="text-lg font-black text-[#12372a]">
                          {formatNaira(
                            claim.reward,
                          )}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-[10px] font-bold text-gray-400">
                          Reward paid
                        </span>

                        <span className="text-[10px] font-black text-gray-700">
                          {claim.reward_paid
                            ? "Yes"
                            : "Not yet"}
                        </span>
                      </div>
                    </div>

                    {/* Proof */}

                    {task.proof_required &&
                      hasActiveClaim &&
                      !proofSubmitted && (
                        <div className="border-t border-gray-100 pt-5">
                          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                            Submit proof
                          </p>

                          <div className="mt-4">
                            <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-5 text-center transition hover:border-emerald-300 hover:bg-emerald-50/40">
                              <span className="text-xl">
                                ↑
                              </span>

                              <span className="mt-2 text-xs font-black text-gray-700">
                                {selectedFile
                                  ? selectedFile.name
                                  : "Choose proof file"}
                              </span>

                              <span className="mt-1 text-[9px] text-gray-400">
                                Upload the required
                                screenshot or proof
                              </span>

                              <input
                                type="file"
                                accept="image/*,.pdf"
                                className="hidden"
                                onChange={(event) =>
                                  setSelectedFile(
                                    event.target
                                      .files?.[0] ||
                                      null,
                                  )
                                }
                              />
                            </label>
                          </div>

                          <textarea
                            value={proofNote}
                            onChange={(event) =>
                              setProofNote(
                                event.target.value,
                              )
                            }
                            placeholder="Add a note about your proof (optional)"
                            rows={4}
                            className="mt-3 w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
                          />

                          <button
                            type="button"
                            disabled={
                              submittingProof ||
                              !selectedFile
                            }
                            onClick={
                              handleSubmitProof
                            }
                            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                          >
                            {submittingProof ? (
                              <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                Submit proof
                                <span>→</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                    {/* Proof submitted */}

                    {proofSubmitted && (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-sm font-black text-white">
                            ✓
                          </div>

                          <div>
                            <p className="text-xs font-black text-emerald-800">
                              Proof submitted
                            </p>

                            <p className="mt-1 text-[10px] leading-5 text-emerald-700/70">
                              Your proof has been
                              submitted and is awaiting
                              verification.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Rejection */}

                    {claim.rejection_reason && (
                      <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
                        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-red-500">
                          Review feedback
                        </p>

                        <p className="mt-2 text-xs leading-5 text-red-700">
                          {claim.rejection_reason}
                        </p>
                      </div>
                    )}

                    {/* Completed */}

                    {claim.completed_at && (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
                        <p className="text-xs font-black text-emerald-800">
                          Task completed
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-emerald-700/70">
                          Your task has been marked as
                          completed.
                        </p>
                      </div>
                    )}

                    {/* History */}

                    <Link
                      href="/tasks/history"
                      className="flex min-h-11 w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-black text-gray-600 transition hover:border-emerald-200 hover:text-emerald-700"
                    >
                      View task history
                      <span className="ml-2">
                        →
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </aside>
        </div>

        {/* =====================================================
            FOOTER NOTE
        ===================================================== */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm text-emerald-600">
              ✓
            </div>

            <div>
              <p className="text-xs font-black text-[#12372a]">
                Earn safely on PayNova
              </p>

              <p className="mt-1 text-[10px] leading-5 text-gray-400">
                Only submit genuine proof that follows
                the task instructions. False or misleading
                submissions may result in rejection.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}