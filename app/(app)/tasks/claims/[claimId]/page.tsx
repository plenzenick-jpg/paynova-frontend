"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";

import {
  getTask,
  getTaskHistory,
  submitTaskProof,
  type Task,
  type TaskClaim,
} from "@/lib/api";

const MAX_PROOF_SIZE = 10 * 1024 * 1024;

const ALLOWED_PROOF_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

function formatNaira(value: string | number) {
  const amount = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(amount)) {
    return "₦0.00";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value?: string | null) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatRemaining(milliseconds: number) {
  if (milliseconds <= 0) {
    return "00:00:00";
  }

  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
}

function normalizeStatus(status: string) {
  return String(status || "")
    .trim()
    .toUpperCase();
}

function formatStatus(status: string) {
  return String(status || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusStyle(status: string) {
  const normalized = normalizeStatus(status);

  if (
    normalized === "APPROVED" ||
    normalized === "COMPLETED" ||
    normalized === "VERIFIED"
  ) {
    return "border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED"
  ) {
    return "border-red-100 bg-red-50 text-red-700";
  }

  if (
    normalized === "SUBMITTED" ||
    normalized === "PENDING"
  ) {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  return "border-indigo-100 bg-indigo-50 text-indigo-700";
}

function InfoCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "default" | "green" | "purple";
}) {
  const valueClass =
    accent === "green"
      ? "text-emerald-600"
      : accent === "purple"
        ? "text-[#635bff]"
        : "text-[#344054]";

  return (
    <div className="rounded-[20px] border border-[#eaecf0] bg-[#fbfcfe] p-4 transition hover:border-[#dfe3ea] hover:bg-white">
      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
        {label}
      </p>

      <p
        className={`mt-2 break-words text-sm font-black ${valueClass}`}
      >
        {value}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
  valueClass = "text-[#344054]",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#98a2b3]">
        {label}
      </span>

      <span
        className={`max-w-[62%] text-right text-xs font-black ${valueClass}`}
      >
        {value}
      </span>
    </div>
  );
}

function getClaimFromHistory(
  historyItem: {
    claim_id: number;
    task_id: number;
    status: string;
    reward: string | number;
    reward_paid: boolean;
    claimed_at: string;
    expires_at?: string | null;
    proof_submitted_at?: string | null;
    reviewed_at?: string | null;
    rejection_reason?: string | null;
    completed_at?: string | null;
  },
): TaskClaim {
  return {
    id: historyItem.claim_id,
    user_id: 0,
    task_id: historyItem.task_id,
    status: historyItem.status,
    reward: historyItem.reward,
    reward_paid: historyItem.reward_paid,
    claimed_at: historyItem.claimed_at,
    expires_at: historyItem.expires_at ?? null,
    proof_submitted_at:
      historyItem.proof_submitted_at ?? null,
    reviewed_at: historyItem.reviewed_at ?? null,
    rejection_reason:
      historyItem.rejection_reason ?? null,
    completed_at: historyItem.completed_at ?? null,
    verified_at: null,
    created_at: historyItem.claimed_at,
    updated_at: historyItem.claimed_at,
  };
}

function LoadingSkeleton() {
  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-5 w-32 rounded-lg bg-white" />

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="rounded-[30px] border border-[#eaecf0] bg-white p-8">
            <div className="h-6 w-40 rounded-full bg-[#f2f4f7]" />
            <div className="mt-7 h-10 w-3/4 rounded-xl bg-[#f2f4f7]" />
            <div className="mt-4 h-4 w-full rounded bg-[#f2f4f7]" />
            <div className="mt-2 h-4 w-5/6 rounded bg-[#f2f4f7]" />

            <div className="mt-8 h-28 rounded-[24px] bg-[#f2f4f7]" />

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="h-24 rounded-[20px] bg-[#f2f4f7]" />
              <div className="h-24 rounded-[20px] bg-[#f2f4f7]" />
              <div className="h-24 rounded-[20px] bg-[#f2f4f7]" />
              <div className="h-24 rounded-[20px] bg-[#f2f4f7]" />
            </div>
          </div>

          <div className="space-y-5">
            <div className="h-64 rounded-[30px] bg-white" />
            <div className="h-72 rounded-[30px] bg-white" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ClaimedTaskPage() {
  const router = useRouter();
  const params = useParams();

  const taskId = Number(params.taskId);
  const claimId = Number(params.claimId);

  const [task, setTask] = useState<Task | null>(null);
  const [claim, setClaim] = useState<TaskClaim | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofNote, setProofNote] = useState("");

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (
      !Number.isInteger(taskId) ||
      taskId <= 0 ||
      !Number.isInteger(claimId) ||
      claimId <= 0
    ) {
      setError("Invalid task claim.");
      setLoading(false);
      return;
    }

    async function loadClaimedTask() {
      try {
        setLoading(true);
        setError("");

        const [taskData, history] = await Promise.all([
          getTask(taskId),
          getTaskHistory(),
        ]);

        setTask(taskData);

        const historyItem = history.items.find(
          (item) => Number(item.claim_id) === claimId,
        );

        if (!historyItem) {
          throw new Error(
            "This task claim could not be found.",
          );
        }

        setClaim(getClaimFromHistory(historyItem));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your claimed task.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadClaimedTask();
  }, [taskId, claimId]);

  const remaining = useMemo(() => {
    if (!claim?.expires_at) {
      return Infinity;
    }

    const expiry = new Date(claim.expires_at).getTime();

    if (!Number.isFinite(expiry)) {
      return Infinity;
    }

    return Math.max(expiry - now, 0);
  }, [claim?.expires_at, now]);

  const expired =
    remaining !== Infinity && remaining <= 0;

  const claimStatus = normalizeStatus(claim?.status || "");

  const alreadySubmitted = Boolean(
    claim?.proof_submitted_at,
  );

  const isCompleted =
    claimStatus === "COMPLETED" ||
    claimStatus === "VERIFIED" ||
    claimStatus === "APPROVED";

  const isRejected =
    claimStatus === "REJECTED";

  const isPendingReview =
    alreadySubmitted &&
    !isCompleted &&
    !isRejected;

  const canSubmit =
    Boolean(claim) &&
    Boolean(task) &&
    !expired &&
    !alreadySubmitted &&
    !isCompleted &&
    !isRejected &&
    !submitting;

  const isImageProof =
    proofFile?.type.startsWith("image/") ?? false;

  const proofPreviewUrl = useMemo(() => {
    if (!proofFile || !isImageProof) {
      return null;
    }

    return URL.createObjectURL(proofFile);
  }, [proofFile, isImageProof]);

  useEffect(() => {
    return () => {
      if (proofPreviewUrl) {
        URL.revokeObjectURL(proofPreviewUrl);
      }
    };
  }, [proofPreviewUrl]);

  function handleProofFile(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0] ?? null;

    setError("");

    if (!file) {
      setProofFile(null);
      return;
    }

    if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
      setError(
        "Unsupported proof format. Upload a JPG, PNG, WEBP, GIF, or PDF file.",
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_PROOF_SIZE) {
      setError(
        "This file is too large. Proof files must be 10 MB or smaller.",
      );

      event.target.value = "";
      return;
    }

    setProofFile(file);
  }

  function removeProofFile() {
    setProofFile(null);

    const input = document.getElementById(
      "proof-file",
    ) as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }
  }

  async function handleSubmitProof() {
    if (!claim || !task) {
      return;
    }

    setError("");
    setSuccess("");

    if (!proofFile) {
      setError(
        "Select the proof file you want to submit before continuing.",
      );
      return;
    }

    if (expired) {
      setError(
        "This claim has expired. Proof can no longer be submitted.",
      );
      return;
    }

    if (!canSubmit) {
      setError(
        "This claim is not currently accepting proof submissions.",
      );
      return;
    }

    try {
      setSubmitting(true);

      const result = await submitTaskProof(
        claim.id,
        proofFile,
        proofNote.trim() || undefined,
      );

      setClaim(result.claim);

      setSuccess(
        result.message ||
          "Your proof has been submitted successfully and is now awaiting review.",
      );

      setProofFile(null);
      setProofNote("");

      const input = document.getElementById(
        "proof-file",
      ) as HTMLInputElement | null;

      if (input) {
        input.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your proof.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error && !task) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-4">
        <div className="w-full max-w-lg rounded-[30px] border border-[#eaecf0] bg-white p-8 text-center shadow-[0_20px_60px_rgba(16,24,40,0.06)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-xl font-black text-red-600">
            !
          </div>

          <p className="mt-5 text-[10px] font-black uppercase tracking-[0.18em] text-red-600">
            PayNova Task Wallet
          </p>

          <h1 className="mt-2 text-2xl font-black tracking-tight text-[#101828]">
            Unable to load claim
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#667085]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="mt-7 h-12 rounded-2xl bg-[#080b16] px-7 text-xs font-black text-white transition hover:-translate-y-0.5 hover:bg-[#635bff]"
          >
            Back to tasks
          </button>
        </div>
      </main>
    );
  }

  if (!task || !claim) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-5 text-[#101828] sm:px-6 sm:py-7 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* TOP NAVIGATION */}
        <header className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="group inline-flex items-center gap-2 rounded-xl px-1 py-2 text-xs font-black text-[#667085] transition hover:text-[#635bff]"
          >
            <span className="text-base transition group-hover:-translate-x-0.5">
              ←
            </span>

            Back to marketplace
          </button>

          <button
            type="button"
            onClick={() => router.push("/tasks/history")}
            className="rounded-xl border border-[#e4e7ec] bg-white px-4 py-2.5 text-[10px] font-black text-[#344054] shadow-sm transition hover:border-[#635bff]/30 hover:text-[#635bff]"
          >
            Activity
          </button>
        </header>

        {/* ALERTS */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-[22px] border border-red-100 bg-red-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                !
              </div>

              <div>
                <p className="text-xs font-black text-red-700">
                  Action required
                </p>

                <p className="mt-1 text-[11px] leading-5 text-red-600">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-[22px] border border-emerald-100 bg-emerald-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-600">
                ✓
              </div>

              <div>
                <p className="text-xs font-black text-emerald-700">
                  Proof submitted
                </p>

                <p className="mt-1 text-[11px] leading-5 text-emerald-600">
                  {success}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">

          {/* MAIN */}
          <section className="min-w-0 rounded-[30px] border border-[#eaecf0] bg-white p-5 shadow-[0_20px_60px_rgba(16,24,40,0.05)] sm:p-8 lg:p-10">

            {/* CATEGORY / STATUS */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#e8e5ff] bg-[#f5f3ff] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-[#635bff]">
                {task.category}
              </span>

              <span
                className={`rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${getStatusStyle(
                  claim.status,
                )}`}
              >
                {formatStatus(claim.status)}
              </span>
            </div>

            {/* TITLE */}
            <h1 className="mt-5 max-w-4xl text-3xl font-black tracking-[-0.055em] text-[#101828] sm:text-4xl lg:text-[42px] lg:leading-[1.08]">
              {task.title}
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#667085]">
              {task.description}
            </p>

            {/* QUICK REWARD STRIP */}
            <div className="mt-7 flex flex-col gap-3 rounded-[24px] border border-[#eaecf0] bg-[#fbfcfe] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#635bff]/10 text-lg">
                  ₦
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                    Earn on completion
                  </p>

                  <p className="mt-0.5 text-base font-black text-[#101828]">
                    {formatNaira(claim.reward)}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                  Claim
                </p>

                <p className="mt-0.5 font-mono text-xs font-black text-[#344054]">
                  #{claim.id}
                </p>
              </div>
            </div>

            {/* COUNTDOWN */}
            {!isCompleted &&
              !alreadySubmitted &&
              !isRejected && (
                <div
                  className={`mt-5 overflow-hidden rounded-[26px] p-5 sm:p-6 ${
                    expired
                      ? "border border-red-100 bg-red-50"
                      : remaining < 5 * 60 * 1000
                        ? "border border-amber-100 bg-amber-50"
                        : "bg-[#080b16]"
                  }`}
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p
                        className={`text-[9px] font-black uppercase tracking-[0.17em] ${
                          expired
                            ? "text-red-500"
                            : remaining < 5 * 60 * 1000
                              ? "text-amber-600"
                              : "text-white/40"
                        }`}
                      >
                        Claim time remaining
                      </p>

                      <p
                        className={`mt-2 font-mono text-3xl font-black tracking-[-0.05em] ${
                          expired
                            ? "text-red-600"
                            : remaining < 5 * 60 * 1000
                              ? "text-amber-700"
                              : "text-white"
                        }`}
                      >
                        {expired
                          ? "Expired"
                          : formatRemaining(remaining)}
                      </p>
                    </div>

                    <div
                      className={`rounded-2xl px-4 py-3 text-xs font-bold ${
                        expired
                          ? "bg-red-100 text-red-700"
                          : remaining < 5 * 60 * 1000
                            ? "bg-amber-100 text-amber-700"
                            : "bg-white/10 text-white/70"
                      }`}
                    >
                      {expired
                        ? "Submission closed"
                        : remaining < 5 * 60 * 1000
                          ? "Time is running low"
                          : "Complete before the timer ends"}
                    </div>
                  </div>
                </div>
              )}

            {/* EXPIRED */}
            {expired &&
              !isCompleted &&
              !alreadySubmitted && (
                <div className="mt-5 rounded-[24px] border border-red-100 bg-red-50 p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                      !
                    </div>

                    <div>
                      <p className="text-sm font-black text-red-800">
                        This claim has expired
                      </p>

                      <p className="mt-1 text-xs leading-5 text-red-700/70">
                        The submission window has closed. You can return to
                        the marketplace to find another available task.
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* COMPLETED */}
            {isCompleted && (
              <div className="mt-6 rounded-[26px] border border-emerald-100 bg-emerald-50 p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-lg font-black text-emerald-600">
                    ✓
                  </div>

                  <div>
                    <p className="text-sm font-black text-emerald-800">
                      Task completed successfully
                    </p>

                    <p className="mt-1 text-xs leading-5 text-emerald-700/70">
                      Your task has been successfully verified. The reward
                      status is shown below.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* REJECTED */}
            {isRejected && (
              <div className="mt-6 rounded-[26px] border border-red-100 bg-red-50 p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-lg font-black text-red-600">
                    !
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-black text-red-800">
                      Proof was rejected
                    </p>

                    <p className="mt-1 text-xs leading-5 text-red-700/70">
                      {claim.rejection_reason ||
                        "Your submitted proof was not accepted for this task."}
                    </p>

                    {claim.reviewed_at && (
                      <p className="mt-3 text-[10px] font-bold text-red-600/60">
                        Reviewed {formatDate(claim.reviewed_at)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* CLAIM INFORMATION */}
            <div className="mt-8">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                    Claim information
                  </p>

                  <p className="mt-1 text-xs text-[#98a2b3]">
                    Important details about this task claim.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <InfoCard
                  label="Reward"
                  value={formatNaira(claim.reward)}
                  accent="green"
                />

                <InfoCard
                  label="Claimed"
                  value={formatDate(claim.claimed_at)}
                />

                <InfoCard
                  label="Expires"
                  value={
                    claim.expires_at
                      ? formatDate(claim.expires_at)
                      : "No expiry"
                  }
                />

                <InfoCard
                  label="Reward status"
                  value={
                    claim.reward_paid
                      ? "Paid"
                      : "Awaiting processing"
                  }
                  accent={
                    claim.reward_paid
                      ? "green"
                      : "default"
                  }
                />
              </div>
            </div>

            {/* PROOF SUBMISSION */}
            {!isCompleted &&
              !alreadySubmitted &&
              !isRejected &&
              !expired && (
                <div className="mt-9 border-t border-[#f0f2f5] pt-8">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                      Proof submission
                    </p>

                    <h2 className="mt-2 text-xl font-black tracking-tight text-[#101828]">
                      Show us you completed the task.
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667085]">
                      Upload clear evidence that a reviewer can easily verify.
                      Genuine submissions are reviewed before rewards are
                      credited.
                    </p>
                  </div>

                  {/* FILE UPLOAD */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="proof-file"
                        className="text-xs font-black text-[#344054]"
                      >
                        Proof file
                      </label>

                      <span className="text-[10px] font-medium text-[#98a2b3]">
                        Max 10 MB
                      </span>
                    </div>

                    {!proofFile ? (
                      <label
                        htmlFor="proof-file"
                        className="mt-2 flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-[#d0d5dd] bg-[#fbfcfe] p-6 text-center transition hover:border-[#635bff]/40 hover:bg-[#635bff]/[0.025]"
                      >
                        <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#635bff]/10 text-xl text-[#635bff]">
                          ↑
                        </div>

                        <p className="mt-3 text-xs font-black text-[#344054]">
                          Choose your proof file
                        </p>

                        <p className="mt-1 max-w-sm text-[10px] leading-5 text-[#98a2b3]">
                          Upload a clear screenshot, image, or PDF that proves
                          you completed the task.
                        </p>

                        <span className="mt-4 rounded-xl bg-white px-4 py-2 text-[10px] font-black text-[#635bff] shadow-sm ring-1 ring-[#e4e7ec]">
                          Browse files
                        </span>

                        <input
                          id="proof-file"
                          type="file"
                          className="hidden"
                          accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                          onChange={handleProofFile}
                        />
                      </label>
                    ) : (
                      <div className="mt-2 overflow-hidden rounded-[24px] border border-[#e4e7ec] bg-[#fbfcfe]">
                        {proofPreviewUrl && (
                          <div className="relative border-b border-[#e4e7ec] bg-[#f2f4f7] p-3">
                            <img
                              src={proofPreviewUrl}
                              alt="Selected proof preview"
                              className="max-h-[280px] w-full rounded-2xl object-contain"
                            />
                          </div>
                        )}

                        <div className="flex items-center gap-3 p-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-xs font-black text-[#635bff]">
                            {isImageProof ? "IMG" : "PDF"}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-[#344054]">
                              {proofFile.name}
                            </p>

                            <p className="mt-1 text-[10px] text-[#98a2b3]">
                              {(proofFile.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={removeProofFile}
                            className="rounded-xl px-3 py-2 text-[10px] font-black text-red-600 transition hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>

                        <input
                          id="proof-file"
                          type="file"
                          className="hidden"
                          accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                          onChange={handleProofFile}
                        />
                      </div>
                    )}
                  </div>

                  {/* NOTE */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="proof-note"
                        className="text-xs font-black text-[#344054]"
                      >
                        Additional note{" "}
                        <span className="font-medium text-[#98a2b3]">
                          optional
                        </span>
                      </label>

                      <span className="text-[10px] text-[#98a2b3]">
                        {proofNote.length}/500
                      </span>
                    </div>

                    <textarea
                      id="proof-note"
                      value={proofNote}
                      maxLength={500}
                      onChange={(event) => {
                        setProofNote(event.target.value);
                        setError("");
                      }}
                      placeholder="Add anything the reviewer should know..."
                      rows={4}
                      className="mt-2 w-full resize-none rounded-2xl border border-[#e4e7ec] bg-[#fbfcfe] px-4 py-3 text-sm text-[#101828] outline-none transition placeholder:text-[#98a2b3] hover:border-[#d0d5dd] focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10"
                    />
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="button"
                    onClick={handleSubmitProof}
                    disabled={!canSubmit}
                    className="mt-5 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#080b16] text-sm font-black text-white shadow-[0_12px_30px_rgba(8,11,22,0.12)] transition hover:-translate-y-0.5 hover:bg-[#635bff] hover:shadow-[0_14px_35px_rgba(99,91,255,0.2)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        Submitting proof...
                      </>
                    ) : (
                      <>
                        Submit proof
                        <span className="text-lg">→</span>
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center text-[10px] leading-5 text-[#98a2b3]">
                    Make sure your proof is genuine, readable, and directly
                    related to this task.
                  </p>
                </div>
              )}

            {/* PENDING REVIEW */}
            {isPendingReview && (
              <div className="mt-8 border-t border-[#f0f2f5] pt-8">
                <div className="rounded-[26px] border border-amber-100 bg-amber-50 p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-lg">
                      ⏳
                    </div>

                    <div>
                      <p className="text-sm font-black text-amber-800">
                        Proof is under review
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-700/70">
                        Your proof was submitted{" "}
                        {claim.proof_submitted_at
                          ? formatDate(
                              claim.proof_submitted_at,
                            )
                          : "successfully"}
                        . You do not need to submit it again.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* COMPLETION TIMELINE */}
            {(claim.proof_submitted_at ||
              claim.reviewed_at ||
              claim.completed_at) && (
              <div className="mt-9 border-t border-[#f0f2f5] pt-8">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                  Activity
                </p>

                <div className="mt-5 space-y-5">
                  <div className="flex gap-3">
                    <div className="relative flex w-5 justify-center">
                      <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#635bff]" />

                      {(claim.reviewed_at ||
                        claim.completed_at) && (
                        <div className="absolute top-4 h-full w-px bg-[#eaecf0]" />
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-black text-[#344054]">
                        Task claimed
                      </p>

                      <p className="mt-1 text-[10px] text-[#98a2b3]">
                        {formatDate(claim.claimed_at)}
                      </p>
                    </div>
                  </div>

                  {claim.proof_submitted_at && (
                    <div className="flex gap-3">
                      <div className="relative flex w-5 justify-center">
                        <div className="mt-1 h-2.5 w-2.5 rounded-full bg-amber-500" />

                        {claim.reviewed_at && (
                          <div className="absolute top-4 h-full w-px bg-[#eaecf0]" />
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-black text-[#344054]">
                          Proof submitted
                        </p>

                        <p className="mt-1 text-[10px] text-[#98a2b3]">
                          {formatDate(
                            claim.proof_submitted_at,
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  {claim.reviewed_at && (
                    <div className="flex gap-3">
                      <div className="relative flex w-5 justify-center">
                        <div
                          className={`mt-1 h-2.5 w-2.5 rounded-full ${
                            isRejected
                              ? "bg-red-500"
                              : "bg-emerald-500"
                          }`}
                        />

                        {claim.completed_at && (
                          <div className="absolute top-4 h-full w-px bg-[#eaecf0]" />
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-black text-[#344054]">
                          Proof reviewed
                        </p>

                        <p className="mt-1 text-[10px] text-[#98a2b3]">
                          {formatDate(claim.reviewed_at)}
                        </p>
                      </div>
                    </div>
                  )}

                  {claim.completed_at && (
                    <div className="flex gap-3">
                      <div className="flex w-5 justify-center">
                        <div className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      </div>

                      <div>
                        <p className="text-xs font-black text-[#344054]">
                          Task completed
                        </p>

                        <p className="mt-1 text-[10px] text-[#98a2b3]">
                          {formatDate(claim.completed_at)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* SIDEBAR */}
          <aside className="space-y-5">

            {/* REWARD CARD */}
            <div className="relative overflow-hidden rounded-[30px] bg-[#080b16] p-6 text-white shadow-[0_20px_60px_rgba(16,24,40,0.12)]">
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#635bff]/20 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/40">
                    Task reward
                  </p>

                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/60">
                    PayNova
                  </span>
                </div>

                <p className="mt-4 text-4xl font-black tracking-[-0.06em] sm:text-[42px]">
                  {formatNaira(claim.reward)}
                </p>

                <p className="mt-2 text-xs leading-5 text-white/40">
                  {claim.reward_paid
                    ? "This reward has already been paid."
                    : "Reward is processed after successful verification."}
                </p>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold text-white/35">
                      CURRENT STATUS
                    </span>

                    <span className="rounded-full bg-white/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-white/70">
                      {formatStatus(claim.status)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CLAIM DETAILS */}
            <div className="rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.04)]">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                Claim details
              </p>

              <div className="mt-6 space-y-5">
                <DetailRow
                  label="Category"
                  value={task.category}
                />

                <DetailRow
                  label="Claim ID"
                  value={`#${claim.id}`}
                />

                <DetailRow
                  label="Task ID"
                  value={`#${task.id}`}
                />

                <DetailRow
                  label="Claimed"
                  value={formatDate(claim.claimed_at)}
                />

                <DetailRow
                  label="Expires"
                  value={
                    claim.expires_at
                      ? formatDate(claim.expires_at)
                      : "No expiry"
                  }
                />

                <div className="border-t border-[#f0f2f5] pt-5">
                  <DetailRow
                    label="Reward"
                    value={
                      claim.reward_paid
                        ? "Already paid"
                        : "Pending payment"
                    }
                    valueClass={
                      claim.reward_paid
                        ? "text-emerald-600"
                        : "text-[#344054]"
                    }
                  />
                </div>
              </div>
            </div>

            {/* REVIEW CARD */}
            <div className="rounded-[30px] border border-[#e8e5ff] bg-[#f8f7ff] p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#635bff]/10 text-sm">
                  🛡
                </div>

                <div>
                  <p className="text-xs font-black text-[#344054]">
                    Proof review
                  </p>

                  <p className="mt-2 text-[10px] leading-5 text-[#667085]">
                    Submit genuine, readable evidence that directly proves
                    you completed the task.
                  </p>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                      <span className="text-emerald-500">✓</span>
                      Clear evidence
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                      <span className="text-emerald-500">✓</span>
                      Genuine submission
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                      <span className="text-emerald-500">✓</span>
                      Relevant to this task
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* NAVIGATION */}
            <div className="rounded-[30px] border border-[#eaecf0] bg-white p-5">
              <button
                type="button"
                onClick={() => router.push("/tasks/history")}
                className="flex w-full items-center justify-between rounded-2xl bg-[#f7f8fc] px-4 py-3.5 text-xs font-black text-[#344054] transition hover:bg-[#635bff]/10 hover:text-[#635bff]"
              >
                <span>View task history</span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={() => router.push("/tasks")}
                className="mt-2 flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-xs font-black text-[#667085] transition hover:bg-gray-50 hover:text-[#635bff]"
              >
                <span>Browse more tasks</span>
                <span>→</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}