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
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED"
  ) {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (
    normalized === "SUBMITTED" ||
    normalized === "PENDING"
  ) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-indigo-200 bg-indigo-50 text-indigo-700";
}

function StatusIcon({ status }: { status: string }) {
  const normalized = normalizeStatus(status);

  if (
    normalized === "APPROVED" ||
    normalized === "COMPLETED" ||
    normalized === "VERIFIED"
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-3 w-3"
        stroke="currentColor"
        strokeWidth="3"
      >
        <path
          d="m5 12 4.5 4.5L19 7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED"
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-3 w-3"
        stroke="currentColor"
        strokeWidth="3"
      >
        <path
          d="M7 7l10 10M17 7 7 17"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-3 w-3"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <circle cx="12" cy="12" r="8" />
      <path
        d="M12 8v4l2.5 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoCard({
  label,
  value,
  accent = "default",
  icon,
}: {
  label: string;
  value: string;
  accent?: "default" | "green" | "purple";
  icon?: React.ReactNode;
}) {
  const valueClass =
    accent === "green"
      ? "text-emerald-600"
      : accent === "purple"
        ? "text-[#635bff]"
        : "text-[#101828]";

  return (
    <div className="group rounded-[22px] border border-[#eaecf0] bg-[#fcfcfd] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#dfe3ea] hover:bg-white hover:shadow-[0_10px_30px_rgba(16,24,40,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
          {label}
        </p>

        {icon && (
          <span className="text-[#c0c5cf] transition group-hover:text-[#635bff]">
            {icon}
          </span>
        )}
      </div>

      <p
        className={`mt-2 break-words text-sm font-black tracking-tight ${valueClass}`}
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
    <div className="flex items-start justify-between gap-5">
      <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.08em] text-[#98a2b3]">
        {label}
      </span>

      <span
        className={`max-w-[64%] text-right text-xs font-black ${valueClass}`}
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
    proof_submitted_at: historyItem.proof_submitted_at ?? null,
    reviewed_at: historyItem.reviewed_at ?? null,
    rejection_reason: historyItem.rejection_reason ?? null,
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
          <div className="rounded-[30px] border border-[#eaecf0] bg-white p-6 sm:p-8">
            <div className="h-7 w-44 rounded-full bg-[#f2f4f7]" />

            <div className="mt-7 h-11 w-3/4 rounded-xl bg-[#f2f4f7]" />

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
            <div className="h-80 rounded-[30px] bg-white" />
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

  const isRejected = claimStatus === "REJECTED";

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
    setSuccess("");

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
        <div className="w-full max-w-lg rounded-[32px] border border-[#eaecf0] bg-white p-8 text-center shadow-[0_24px_80px_rgba(16,24,40,0.08)] sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-red-50 text-xl font-black text-red-600">
            !
          </div>

          <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-red-600">
            PayNova Task Wallet
          </p>

          <h1 className="mt-2 text-2xl font-black tracking-tight text-[#101828]">
            Unable to load claim
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#667085]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="mt-8 h-12 rounded-2xl bg-[#080b16] px-7 text-xs font-black text-white transition-all hover:-translate-y-0.5 hover:bg-[#635bff] hover:shadow-lg hover:shadow-[#635bff]/20"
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

  const isUrgent =
    remaining !== Infinity &&
    remaining > 0 &&
    remaining < 5 * 60 * 1000;

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-5 text-[#101828] sm:px-6 sm:py-7 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <header className="mb-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="group inline-flex items-center gap-2 rounded-xl px-1 py-2 text-xs font-black text-[#667085] transition hover:text-[#635bff]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-sm shadow-sm ring-1 ring-[#eaecf0] transition group-hover:-translate-x-0.5 group-hover:border-[#635bff]/20">
              ←
            </span>

            <span className="hidden sm:inline">
              Back to marketplace
            </span>

            <span className="sm:hidden">
              Tasks
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/tasks/history")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e4e7ec] bg-white px-4 py-2.5 text-[10px] font-black text-[#344054] shadow-sm transition hover:border-[#635bff]/30 hover:text-[#635bff]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M4 6h16M4 12h16M4 18h10"
                strokeLinecap="round"
              />
            </svg>

            Activity
          </button>
        </header>

        {/* ALERTS */}
        {error && (
          <div
            role="alert"
            className="mb-5 overflow-hidden rounded-[22px] border border-red-100 bg-red-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                !
              </div>

              <div className="min-w-0">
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
            className="mb-5 overflow-hidden rounded-[22px] border border-emerald-100 bg-emerald-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-600">
                ✓
              </div>

              <div className="min-w-0">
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

          {/* MAIN CONTENT */}
          <section className="min-w-0 rounded-[30px] border border-[#eaecf0] bg-white p-5 shadow-[0_20px_60px_rgba(16,24,40,0.05)] sm:p-8 lg:p-10">

            {/* CATEGORY + STATUS */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#e8e5ff] bg-[#f5f3ff] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-[#635bff]">
                {task.category}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${getStatusStyle(
                  claim.status,
                )}`}
              >
                <StatusIcon status={claim.status} />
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

            {/* REWARD STRIP */}
            <div className="mt-7 overflow-hidden rounded-[24px] border border-[#eaecf0] bg-[#fbfcfe]">
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#635bff]/10 text-lg font-black text-[#635bff]">
                    ₦
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                      Earn on completion
                    </p>

                    <p className="mt-0.5 text-lg font-black tracking-tight text-[#101828]">
                      {formatNaira(claim.reward)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#eaecf0] pt-3 text-left sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 sm:text-right">
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                    Claim
                  </p>

                  <p className="mt-0.5 font-mono text-xs font-black text-[#344054]">
                    #{claim.id}
                  </p>
                </div>
              </div>
            </div>

            {/* COUNTDOWN */}
            {!isCompleted &&
              !alreadySubmitted &&
              !isRejected && (
                <div
                  className={`relative mt-5 overflow-hidden rounded-[26px] ${
                    expired
                      ? "border border-red-100 bg-red-50"
                      : isUrgent
                        ? "border border-amber-100 bg-amber-50"
                        : "bg-[#080b16]"
                  }`}
                >
                  {!expired && !isUrgent && (
                    <>
                      <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#635bff]/20 blur-3xl" />
                      <div className="absolute -bottom-24 left-1/3 h-40 w-40 rounded-full bg-[#635bff]/10 blur-3xl" />
                    </>
                  )}

                  <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            expired
                              ? "bg-red-500"
                              : isUrgent
                                ? "animate-pulse bg-amber-500"
                                : "animate-pulse bg-emerald-400"
                          }`}
                        />

                        <p
                          className={`text-[9px] font-black uppercase tracking-[0.17em] ${
                            expired
                              ? "text-red-500"
                              : isUrgent
                                ? "text-amber-600"
                                : "text-white/40"
                          }`}
                        >
                          Claim time remaining
                        </p>
                      </div>

                      <p
                        className={`mt-2 font-mono text-3xl font-black tracking-[-0.05em] sm:text-4xl ${
                          expired
                            ? "text-red-600"
                            : isUrgent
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
                          : isUrgent
                            ? "bg-amber-100 text-amber-700"
                            : "bg-white/10 text-white/70"
                      }`}
                    >
                      {expired
                        ? "Submission closed"
                        : isUrgent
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
                        The submission window has closed. Return to the
                        marketplace to find another available task.
                      </p>

                      <button
                        type="button"
                        onClick={() => router.push("/tasks")}
                        className="mt-4 rounded-xl bg-red-600 px-4 py-2.5 text-[10px] font-black text-white transition hover:bg-red-700"
                      >
                        Browse available tasks
                      </button>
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
                      Your task has been successfully verified. Your reward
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

                    <button
                      type="button"
                      onClick={() => router.push("/tasks")}
                      className="mt-4 rounded-xl bg-red-600 px-4 py-2.5 text-[10px] font-black text-white transition hover:bg-red-700"
                    >
                      Find another task
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* CLAIM INFORMATION */}
            <div className="mt-8">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                Claim information
              </p>

              <p className="mt-1 text-xs text-[#98a2b3]">
                Important details about this task claim.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <InfoCard
                  label="Reward"
                  value={formatNaira(claim.reward)}
                  accent="green"
                  icon={
                    <span className="text-xs font-black">
                      ₦
                    </span>
                  }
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
                    <div className="inline-flex items-center rounded-full bg-[#f5f3ff] px-3 py-1.5">
                      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                        Proof submission
                      </p>
                    </div>

                    <h2 className="mt-3 text-xl font-black tracking-tight text-[#101828] sm:text-2xl">
                      Show us you completed the task.
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667085]">
                      Upload clear evidence that a reviewer can easily
                      verify. Genuine submissions are reviewed before rewards
                      are credited.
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

                      <span className="rounded-full bg-[#f2f4f7] px-2.5 py-1 text-[9px] font-bold text-[#667085]">
                        Max 10 MB
                      </span>
                    </div>

                    {!proofFile ? (
                      <label
                        htmlFor="proof-file"
                        className="group mt-2 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-[26px] border-2 border-dashed border-[#d0d5dd] bg-[#fbfcfe] p-6 text-center transition-all duration-200 hover:border-[#635bff]/50 hover:bg-[#635bff]/[0.025]"
                      >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635bff]/10 text-xl text-[#635bff] transition-transform duration-200 group-hover:-translate-y-1">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-6 w-6"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          >
                            <path
                              d="M12 16V4m0 0L8 8m4-4 4 4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M5 14v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>

                        <p className="mt-4 text-xs font-black text-[#344054]">
                          Choose your proof file
                        </p>

                        <p className="mt-1 max-w-sm text-[10px] leading-5 text-[#98a2b3]">
                          Upload a clear screenshot, image, or PDF that proves
                          you completed the task.
                        </p>

                        <span className="mt-4 rounded-xl bg-white px-4 py-2.5 text-[10px] font-black text-[#635bff] shadow-sm ring-1 ring-[#e4e7ec] transition group-hover:ring-[#635bff]/20">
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
                      <div className="mt-2 overflow-hidden rounded-[26px] border border-[#e4e7ec] bg-[#fbfcfe]">
                        {proofPreviewUrl && (
                          <div className="relative border-b border-[#e4e7ec] bg-[#f2f4f7] p-3">
                            <img
                              src={proofPreviewUrl}
                              alt="Selected proof preview"
                              className="max-h-[300px] w-full rounded-2xl object-contain"
                            />
                          </div>
                        )}

                        <div className="flex items-center gap-3 p-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-[9px] font-black text-[#635bff]">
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

                        <label
                          htmlFor="proof-file"
                          className="block cursor-pointer border-t border-[#e4e7ec] px-4 py-3 text-center text-[10px] font-black text-[#635bff] transition hover:bg-[#635bff]/5"
                        >
                          Choose a different file
                        </label>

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
                    className="mt-5 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#080b16] text-sm font-black text-white shadow-[0_12px_30px_rgba(8,11,22,0.12)] transition-all hover:-translate-y-0.5 hover:bg-[#635bff] hover:shadow-[0_14px_35px_rgba(99,91,255,0.2)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                        Submitting proof...
                      </>
                    ) : (
                      <>
                        Submit proof

                        <span className="text-lg transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-2 text-center text-[10px] leading-5 text-[#98a2b3]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-3.5 w-3.5 shrink-0"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <span>
                      Make sure your proof is genuine, readable, and directly
                      related to this task.
                    </span>
                  </div>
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
                          ? formatDate(claim.proof_submitted_at)
                          : "successfully"}
                        . You do not need to submit it again.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ACTIVITY TIMELINE */}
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
                      <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#635bff] ring-4 ring-[#635bff]/10" />

                      {(claim.proof_submitted_at ||
                        claim.reviewed_at ||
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
                        <div className="mt-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-4 ring-amber-500/10" />

                        {(claim.reviewed_at ||
                          claim.completed_at) && (
                          <div className="absolute top-4 h-full w-px bg-[#eaecf0]" />
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-black text-[#344054]">
                          Proof submitted
                        </p>

                        <p className="mt-1 text-[10px] text-[#98a2b3]">
                          {formatDate(claim.proof_submitted_at)}
                        </p>
                      </div>
                    </div>
                  )}

                  {claim.reviewed_at && (
                    <div className="flex gap-3">
                      <div className="relative flex w-5 justify-center">
                        <div
                          className={`mt-1 h-2.5 w-2.5 rounded-full ring-4 ${
                            isRejected
                              ? "bg-red-500 ring-red-500/10"
                              : "bg-emerald-500 ring-emerald-500/10"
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
                        <div className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10" />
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
          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">

            {/* REWARD CARD */}
            <div className="relative overflow-hidden rounded-[30px] bg-[#080b16] p-6 text-white shadow-[0_20px_60px_rgba(16,24,40,0.12)]">
              <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#635bff]/25 blur-3xl" />
              <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/40">
                    Task reward
                  </p>

                  <span className="rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/60">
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
                    <span className="text-[9px] font-bold tracking-[0.1em] text-white/35">
                      CURRENT STATUS
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-white/70">
                      <StatusIcon status={claim.status} />
                      {formatStatus(claim.status)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CLAIM DETAILS */}
            <div className="rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.04)]">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#635bff]" />

                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                  Claim details
                </p>
              </div>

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
            <div className="rounded-[30px] border border-[#e8e5ff] bg-gradient-to-br from-[#f8f7ff] to-white p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#635bff]/10 text-sm text-[#635bff]">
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

                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-[8px] font-black text-emerald-600">
                        ✓
                      </span>
                      Clear evidence
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-[8px] font-black text-emerald-600">
                        ✓
                      </span>
                      Genuine submission
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-[8px] font-black text-emerald-600">
                        ✓
                      </span>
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
                className="group flex w-full items-center justify-between rounded-2xl bg-[#f7f8fc] px-4 py-3.5 text-xs font-black text-[#344054] transition hover:bg-[#635bff]/10 hover:text-[#635bff]"
              >
                <span>View task history</span>

                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </button>

              <button
                type="button"
                onClick={() => router.push("/tasks")}
                className="group mt-2 flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-xs font-black text-[#667085] transition hover:bg-gray-50 hover:text-[#635bff]"
              >
                <span>Browse more tasks</span>

                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}