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
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "₦0.00";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";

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
  if (milliseconds <= 0) return "00:00:00";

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

function normalizeStatus(status?: string) {
  return String(status || "").trim().toUpperCase();
}

function formatStatus(status?: string) {
  return String(status || "UNKNOWN")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusClass(status?: string) {
  const normalized = normalizeStatus(status);

  if (
    normalized === "COMPLETED" ||
    normalized === "APPROVED" ||
    normalized === "VERIFIED"
  ) {
    return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "EXPIRED" ||
    normalized === "CANCELLED"
  ) {
    return "border-red-400/20 bg-red-400/10 text-red-300";
  }

  if (
    normalized === "SUBMITTED" ||
    normalized === "PENDING"
  ) {
    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }

  return "border-white/10 bg-white/5 text-white/60";
}

function StatusIcon({
  status,
}: {
  status?: string;
}) {
  const normalized = normalizeStatus(status);

  if (
    normalized === "COMPLETED" ||
    normalized === "APPROVED" ||
    normalized === "VERIFIED"
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-3.5 w-3.5"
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
    normalized === "EXPIRED" ||
    normalized === "CANCELLED"
  ) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-3.5 w-3.5"
        stroke="currentColor"
        strokeWidth="2.5"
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
      className="h-3.5 w-3.5"
      stroke="currentColor"
      strokeWidth="2"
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
  description,
  accent = "neutral",
}: {
  label: string;
  value: string;
  description?: string;
  accent?: "neutral" | "green" | "purple" | "red" | "amber";
}) {
  const styles = {
    neutral: {
      wrapper:
        "border-gray-200 bg-white",
      label: "text-gray-400",
      value: "text-gray-950",
    },

    green: {
      wrapper:
        "border-emerald-200 bg-emerald-50/70",
      label: "text-emerald-600",
      value: "text-emerald-950",
    },

    purple: {
      wrapper:
        "border-[#635BFF]/20 bg-[#635BFF]/10",
      label: "text-[#635BFF]",
      value: "text-gray-950",
    },

    red: {
      wrapper:
        "border-red-200 bg-red-50/70",
      label: "text-red-600",
      value: "text-red-950",
    },

    amber: {
      wrapper:
        "border-amber-200 bg-amber-50/70",
      label: "text-amber-600",
      value: "text-amber-950",
    },
  };

  const style = styles[accent];

  return (
    <div
      className={[
        "rounded-2xl border p-4 shadow-sm",
        style.wrapper,
      ].join(" ")}
    >
      <p
        className={[
          "text-[9px] font-black uppercase tracking-[0.14em]",
          style.label,
        ].join(" ")}
      >
        {label}
      </p>

      <p
        className={[
          "mt-2 break-words text-sm font-black",
          style.value,
        ].join(" ")}
      >
        {value}
      </p>

      {description && (
        <p className="mt-1 text-[10px] font-medium leading-5 text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "arrow-left"
    | "arrow-right"
    | "clock"
    | "upload"
    | "shield"
    | "external"
    | "file"
    | "x"
    | "check"
    | "info";
  className?: string;
}) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    className,
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "arrow-left":
      return (
        <svg {...props}>
          <path d="M19 12H5" />
          <path d="m11 18-6-6 6-6" />
        </svg>
      );

    case "arrow-right":
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );

    case "clock":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );

    case "upload":
      return (
        <svg {...props}>
          <path d="M12 16V4" />
          <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
          <path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
        </svg>
      );

    case "shield":
      return (
        <svg {...props}>
          <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "external":
      return (
        <svg {...props}>
          <path d="M14 5h5v5" />
          <path d="m19 5-8 8" />
          <path d="M18 13v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
        </svg>
      );

    case "file":
      return (
        <svg {...props}>
          <path d="M6 3h8l4 4v14H6z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      );

    case "x":
      return (
        <svg {...props}>
          <path d="m7 7 10 10M17 7 7 17" />
        </svg>
      );

    case "check":
      return (
        <svg {...props}>
          <path d="m5 12 4.5 4.5L19 7" />
        </svg>
      );

    case "info":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 10v6" />
          <path d="M12 7.5h.01" />
        </svg>
      );
  }
}

function getClaimFromHistory(item: {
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
}): TaskClaim {
  return {
    id: item.claim_id,
    user_id: 0,
    task_id: item.task_id,
    status: item.status,
    reward: item.reward,
    reward_paid: item.reward_paid,
    claimed_at: item.claimed_at,
    expires_at: item.expires_at ?? null,
    proof_submitted_at: item.proof_submitted_at ?? null,
    reviewed_at: item.reviewed_at ?? null,
    rejection_reason: item.rejection_reason ?? null,
    completed_at: item.completed_at ?? null,
    verified_at: null,
    created_at: item.claimed_at,
    updated_at: item.claimed_at,
  };
}

function LoadingSkeleton() {
  return (
    <main className="min-h-screen bg-[#070912] px-4 py-6 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-9 w-28 rounded-xl bg-white/5" />

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="rounded-[32px] border border-white/[0.06] bg-[#0c101c] p-6 sm:p-9">
            <div className="h-6 w-28 rounded-full bg-white/5" />
            <div className="mt-7 h-12 w-4/5 rounded-xl bg-white/5" />
            <div className="mt-4 h-4 w-full rounded bg-white/5" />
            <div className="mt-2 h-4 w-3/4 rounded bg-white/5" />
            <div className="mt-8 h-32 rounded-[24px] bg-white/5" />
            <div className="mt-6 h-56 rounded-[24px] bg-white/5" />
          </div>

          <div className="space-y-6">
            <div className="h-64 rounded-[32px] bg-[#0c101c]" />
            <div className="h-72 rounded-[32px] bg-[#0c101c]" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function TaskClaimPage() {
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
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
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

    async function loadClaim() {
      try {
        setLoading(true);
        setError("");

        const [taskData, history] = await Promise.all([
          getTask(taskId),
          getTaskHistory(),
        ]);

        const historyItem = history.items.find(
          (item) => Number(item.claim_id) === claimId,
        );

        if (!historyItem) {
          throw new Error(
            "This task claim could not be found.",
          );
        }

        setTask(taskData);
        setClaim(getClaimFromHistory(historyItem));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this task claim.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadClaim();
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

  const status = normalizeStatus(claim?.status);

  const isCompleted =
    status === "COMPLETED" ||
    status === "APPROVED" ||
    status === "VERIFIED";

  const isRejected =
    status === "REJECTED";

  const isSubmitted =
    Boolean(claim?.proof_submitted_at) ||
    status === "SUBMITTED" ||
    status === "PENDING";

  const isUrgent =
    remaining !== Infinity &&
    remaining > 0 &&
    remaining <= 5 * 60 * 1000;

  const canSubmit =
    Boolean(claim) &&
    Boolean(task) &&
    Boolean(proofFile) &&
    !submitting &&
    !expired &&
    !isCompleted &&
    !isRejected &&
    !isSubmitted;

  const isImage =
    proofFile?.type.startsWith("image/") ?? false;

  const previewUrl = useMemo(() => {
    if (!proofFile || !isImage) {
      return null;
    }

    return URL.createObjectURL(proofFile);
  }, [proofFile, isImage]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setProofFile(null);
      return;
    }

    if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
      setProofFile(null);

      event.target.value = "";

      setError(
        "Unsupported file type. Use JPG, PNG, WEBP, GIF, or PDF.",
      );

      return;
    }

    if (file.size > MAX_PROOF_SIZE) {
      setProofFile(null);

      event.target.value = "";

      setError(
        "The selected file is larger than the 10 MB limit.",
      );

      return;
    }

    setProofFile(file);
  }

  function removeFile() {
    setProofFile(null);

    const input = document.getElementById(
      "proof-file",
    ) as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }
  }

  async function handleSubmit() {
    if (!claim || !task) return;

    setError("");
    setSuccess("");

    if (!proofFile) {
      setError("Please select your proof file first.");
      return;
    }

    if (expired) {
      setError(
        "This claim has expired and can no longer accept proof.",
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
      setProofFile(null);
      setProofNote("");

      const input = document.getElementById(
        "proof-file",
      ) as HTMLInputElement | null;

      if (input) {
        input.value = "";
      }

      setSuccess(
        result.message ||
          "Your proof has been submitted successfully.",
      );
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

  if (!task || !claim) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070912] px-4">
        <div className="w-full max-w-md rounded-[32px] border border-white/[0.08] bg-[#0c101c] p-8 text-center text-white shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-xl font-black text-red-400">
            !
          </div>

          <p className="mt-5 text-[10px] font-black uppercase tracking-[0.2em] text-red-400">
            Task Wallet
          </p>

          <h1 className="mt-2 text-2xl font-black tracking-tight">
            Claim unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/45">
            {error || "We couldn't load this task claim."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-2xl bg-[#7567ff] px-6 text-xs font-black text-white transition hover:bg-[#8478ff]"
          >
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to tasks
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070912] px-4 py-5 text-white sm:px-6 sm:py-7 lg:px-10">
      {/* V2 BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-240px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#635bff]/[0.07] blur-[130px]" />
        <div className="absolute bottom-[-250px] right-[-150px] h-[500px] w-[500px] rounded-full bg-blue-500/[0.035] blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* HEADER */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="group inline-flex items-center gap-2 text-xs font-black text-white/45 transition hover:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] transition group-hover:-translate-x-0.5 group-hover:border-white/15 group-hover:bg-white/[0.06]">
              <Icon
                name="arrow-left"
                className="h-4 w-4"
              />
            </span>

            <span className="hidden sm:inline">
              Task marketplace
            </span>

            <span className="sm:hidden">
              Tasks
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              router.push("/tasks/history")
            }
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.035] px-3.5 text-[10px] font-black text-white/55 transition hover:border-[#7567ff]/30 hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
          >
            Activity
            <Icon
              name="arrow-right"
              className="h-3.5 w-3.5"
            />
          </button>
        </header>

        {/* ALERTS */}
        {error && (
          <div className="mt-5 rounded-2xl border border-red-400/15 bg-red-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-400">
                !
              </div>

              <div>
                <p className="text-xs font-black text-red-300">
                  Action required
                </p>

                <p className="mt-1 text-[11px] leading-5 text-red-300/60">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-2xl border border-emerald-400/15 bg-emerald-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-sm font-black text-emerald-400">
                <Icon
                  name="check"
                  className="h-4 w-4"
                />
              </div>

              <div>
                <p className="text-xs font-black text-emerald-300">
                  Proof submitted
                </p>

                <p className="mt-1 text-[11px] leading-5 text-emerald-300/60">
                  {success}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* MAIN */}
          <section className="min-w-0 rounded-[32px] border border-white/[0.07] bg-[#0c101c] p-5 shadow-[0_30px_100px_rgba(0,0,0,0.25)] sm:p-8 lg:p-10">
            {/* TOP META */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#7567ff]/20 bg-[#7567ff]/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.14em] text-[#a78bfa]">
                {task.category}
              </span>

              <span className="rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.14em] text-white/40">
                {task.tier}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] ${getStatusClass(
                  claim.status,
                )}`}
              >
                <StatusIcon status={claim.status} />
                {formatStatus(claim.status)}
              </span>
            </div>

            {/* TITLE */}
            <h1 className="mt-6 max-w-4xl text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-[46px] lg:leading-[1.05]">
              {task.title}
            </h1>

            <p className="mt-5 max-w-3xl text-sm leading-7 text-white/45">
              {task.description}
            </p>

            {/* TASK URL */}
            {task.task_url && (
              <a
                href={task.task_url}
                target="_blank"
                rel="noreferrer"
                className="group mt-6 inline-flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.035] px-4 py-3 text-[10px] font-black text-white/60 transition hover:border-[#7567ff]/30 hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
              >
                Open task destination
                <Icon
                  name="external"
                  className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                />
              </a>
            )}

            {/* REWARD */}
            <div className="relative mt-8 overflow-hidden rounded-[26px] border border-[#7567ff]/15 bg-gradient-to-br from-[#7567ff]/10 via-white/[0.025] to-transparent p-5 sm:p-6">
              <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#7567ff]/10 blur-3xl" />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
                    Potential earnings
                  </p>

                  <p className="mt-2 text-3xl font-black tracking-[-0.05em] text-white sm:text-4xl">
                    {formatNaira(claim.reward)}
                  </p>

                  <p className="mt-1 text-[10px] text-white/30">
                    Credited after successful verification.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-black/10 px-4 py-3">
                  <p className="text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
                    Claim ID
                  </p>

                  <p className="mt-1 font-mono text-xs font-black text-white/70">
                    #{claim.id}
                  </p>
                </div>
              </div>
            </div>

            {/* COUNTDOWN */}
            {!isCompleted &&
              !isRejected &&
              !isSubmitted && (
                <div
                  className={`mt-5 overflow-hidden rounded-[26px] border p-5 ${
                    expired
                      ? "border-red-400/15 bg-red-500/[0.06]"
                      : isUrgent
                        ? "border-amber-400/15 bg-amber-500/[0.06]"
                        : "border-white/[0.07] bg-white/[0.025]"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            expired
                              ? "bg-red-400"
                              : isUrgent
                                ? "animate-pulse bg-amber-400"
                                : "animate-pulse bg-emerald-400"
                          }`}
                        />

                        <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
                          Time remaining
                        </p>
                      </div>

                      <p
                        className={`mt-2 font-mono text-3xl font-black tracking-[-0.04em] ${
                          expired
                            ? "text-red-400"
                            : isUrgent
                              ? "text-amber-300"
                              : "text-white"
                        }`}
                      >
                        {expired
                          ? "Expired"
                          : formatRemaining(remaining)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.035] px-4 py-3 text-[10px] font-bold text-white/40">
                      {expired
                        ? "Submission closed"
                        : isUrgent
                          ? "Complete this task soon"
                          : "Finish before the timer ends"}
                    </div>
                  </div>
                </div>
              )}

            {/* INSTRUCTIONS */}
            {(task.instructions ||
              task.proof_instructions) && (
              <div className="mt-8 rounded-[26px] border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7567ff]/10 text-[#a78bfa]">
                    <Icon
                      name="info"
                      className="h-4 w-4"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-black text-white">
                      How to complete this task
                    </p>

                    <p className="mt-0.5 text-[10px] text-white/30">
                      Follow the requirements carefully.
                    </p>
                  </div>
                </div>

                {task.instructions && (
                  <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-white/55">
                    {task.instructions}
                  </div>
                )}

                {task.proof_instructions && (
                  <div className="mt-5 border-t border-white/[0.06] pt-5">
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                      Proof requirements
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-white/50">
                      {task.proof_instructions}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* CLAIM DETAILS */}
            <div className="mt-8">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                  Claim overview
                </p>

                <p className="mt-1 text-xs text-white/25">
                  Current information for this task.
                </p>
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
                      : "Awaiting verification"
                  }
                  accent={
                    claim.reward_paid
                      ? "green"
                      : "neutral"
                  }
                />
              </div>
            </div>

            {/* EXPIRED */}
            {expired &&
              !isCompleted &&
              !isSubmitted &&
              !isRejected && (
                <div className="mt-8 rounded-[26px] border border-red-400/15 bg-red-500/[0.06] p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
                      <Icon
                        name="clock"
                        className="h-5 w-5"
                      />
                    </div>

                    <div>
                      <p className="text-sm font-black text-red-300">
                        This claim has expired
                      </p>

                      <p className="mt-1 text-xs leading-6 text-red-300/50">
                        The submission window has closed.
                        Browse the marketplace for another
                        available task.
                      </p>

                      <button
                        type="button"
                        onClick={() => router.push("/tasks")}
                        className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-red-500/10 px-4 text-[10px] font-black text-red-300 transition hover:bg-red-500/20"
                      >
                        Browse tasks
                        <Icon
                          name="arrow-right"
                          className="h-3.5 w-3.5"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

            {/* COMPLETED */}
            {isCompleted && (
              <div className="mt-8 rounded-[26px] border border-emerald-400/15 bg-emerald-500/[0.06] p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                    <Icon
                      name="check"
                      className="h-5 w-5"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-black text-emerald-300">
                      Task completed
                    </p>

                    <p className="mt-1 text-xs leading-6 text-emerald-300/50">
                      Your submission has been successfully
                      verified.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* REJECTED */}
            {isRejected && (
              <div className="mt-8 rounded-[26px] border border-red-400/15 bg-red-500/[0.06] p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
                    !
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-black text-red-300">
                      Proof was rejected
                    </p>

                    <p className="mt-1 text-xs leading-6 text-red-300/50">
                      {claim.rejection_reason ||
                        "Your submitted proof was not accepted."}
                    </p>

                    {claim.reviewed_at && (
                      <p className="mt-3 text-[10px] text-red-300/30">
                        Reviewed {formatDate(claim.reviewed_at)}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => router.push("/tasks")}
                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-red-500/10 px-4 text-[10px] font-black text-red-300 transition hover:bg-red-500/20"
                    >
                      Find another task
                      <Icon
                        name="arrow-right"
                        className="h-3.5 w-3.5"
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PROOF SUBMISSION */}
            {!isCompleted &&
              !isRejected &&
              !isSubmitted &&
              !expired && (
                <div className="mt-10 border-t border-white/[0.06] pt-9">
                  <div>
                    <span className="inline-flex rounded-full border border-[#7567ff]/15 bg-[#7567ff]/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-[#a78bfa]">
                      Submit proof
                    </span>

                    <h2 className="mt-4 text-2xl font-black tracking-[-0.04em] text-white">
                      Prove you completed the task.
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/40">
                      Upload clear evidence that directly
                      demonstrates completion. Your proof will
                      be reviewed before the reward is credited.
                    </p>
                  </div>

                  {/* FILE */}
                  <div className="mt-7">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="proof-file"
                        className="text-xs font-black text-white/70"
                      >
                        Proof file
                      </label>

                      <span className="text-[9px] font-bold text-white/25">
                        JPG, PNG, WEBP, GIF or PDF · 10 MB max
                      </span>
                    </div>

                    {!proofFile ? (
                      <label
                        htmlFor="proof-file"
                        className="group mt-3 flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed border-white/[0.12] bg-white/[0.02] p-6 text-center transition hover:border-[#7567ff]/40 hover:bg-[#7567ff]/[0.035]"
                      >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa] transition group-hover:-translate-y-1">
                          <Icon
                            name="upload"
                            className="h-6 w-6"
                          />
                        </div>

                        <p className="mt-4 text-xs font-black text-white/75">
                          Upload your proof
                        </p>

                        <p className="mt-1 max-w-sm text-[10px] leading-5 text-white/25">
                          Choose a screenshot, image, or PDF
                          that clearly proves the task was
                          completed.
                        </p>

                        <span className="mt-5 inline-flex h-10 items-center rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 text-[10px] font-black text-white/55 transition group-hover:border-[#7567ff]/30 group-hover:text-[#a78bfa]">
                          Choose file
                        </span>

                        <input
                          id="proof-file"
                          type="file"
                          className="hidden"
                          accept={ALLOWED_PROOF_TYPES.join(",")}
                          onChange={handleFileChange}
                        />
                      </label>
                    ) : (
                      <div className="mt-3 overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.025]">
                        {previewUrl && (
                          <div className="border-b border-white/[0.07] bg-black/10 p-3">
                            <img
                              src={previewUrl}
                              alt="Selected proof preview"
                              className="max-h-[360px] w-full rounded-2xl object-contain"
                            />
                          </div>
                        )}

                        <div className="flex items-center gap-3 p-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7567ff]/10 text-[#a78bfa]">
                            <Icon
                              name="file"
                              className="h-5 w-5"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-black text-white/75">
                              {proofFile.name}
                            </p>

                            <p className="mt-1 text-[10px] text-white/25">
                              {(
                                proofFile.size /
                                (1024 * 1024)
                              ).toFixed(2)}{" "}
                              MB
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={removeFile}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-white/30 transition hover:bg-red-500/10 hover:text-red-400"
                            aria-label="Remove file"
                          >
                            <Icon
                              name="x"
                              className="h-4 w-4"
                            />
                          </button>
                        </div>

                        <label
                          htmlFor="proof-file"
                          className="block cursor-pointer border-t border-white/[0.07] py-3 text-center text-[10px] font-black text-[#a78bfa] transition hover:bg-[#7567ff]/[0.04]"
                        >
                          Choose a different file
                        </label>

                        <input
                          id="proof-file"
                          type="file"
                          className="hidden"
                          accept={ALLOWED_PROOF_TYPES.join(",")}
                          onChange={handleFileChange}
                        />
                      </div>
                    )}
                  </div>

                  {/* NOTE */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="proof-note"
                        className="text-xs font-black text-white/70"
                      >
                        Note{" "}
                        <span className="font-medium text-white/25">
                          optional
                        </span>
                      </label>

                      <span className="text-[9px] text-white/25">
                        {proofNote.length}/500
                      </span>
                    </div>

                    <textarea
                      id="proof-note"
                      value={proofNote}
                      maxLength={500}
                      rows={4}
                      onChange={(event) => {
                        setProofNote(event.target.value);
                        setError("");
                      }}
                      placeholder="Tell the reviewer anything important about your submission..."
                      className="mt-3 w-full resize-none rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#7567ff]/50 focus:bg-white/[0.04] focus:ring-4 focus:ring-[#7567ff]/10"
                    />
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    className="mt-5 flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#7567ff] text-sm font-black text-white shadow-[0_15px_40px_rgba(117,103,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#8478ff] hover:shadow-[0_18px_45px_rgba(117,103,255,0.25)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit proof
                        <Icon
                          name="arrow-right"
                          className="h-4 w-4"
                        />
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-2 text-center text-[10px] leading-5 text-white/20">
                    <Icon
                      name="shield"
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    Genuine submissions only. Proof is reviewed
                    before rewards are released.
                  </div>
                </div>
              )}

            {/* PENDING */}
            {isSubmitted &&
              !isCompleted &&
              !isRejected && (
                <div className="mt-9 border-t border-white/[0.06] pt-8">
                  <div className="rounded-[26px] border border-amber-400/15 bg-amber-500/[0.06] p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-300">
                        <Icon
                          name="clock"
                          className="h-5 w-5"
                        />
                      </div>

                      <div>
                        <p className="text-sm font-black text-amber-200">
                          Proof is under review
                        </p>

                        <p className="mt-1 text-xs leading-6 text-amber-200/45">
                          Your proof has been received. You do
                          not need to submit it again.
                        </p>

                        {claim.proof_submitted_at && (
                          <p className="mt-3 text-[10px] text-amber-200/30">
                            Submitted{" "}
                            {formatDate(
                              claim.proof_submitted_at,
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            {/* ACTIVITY */}
            <div className="mt-9 border-t border-white/[0.06] pt-8">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                Claim activity
              </p>

              <div className="mt-5 space-y-5">
                <div className="flex gap-4">
                  <div className="relative flex w-4 justify-center">
                    <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[#7567ff] ring-4 ring-[#7567ff]/10" />

                    <div className="absolute top-4 h-full w-px bg-white/[0.07]" />
                  </div>

                  <div>
                    <p className="text-xs font-black text-white/70">
                      Task claimed
                    </p>

                    <p className="mt-1 text-[10px] text-white/25">
                      {formatDate(claim.claimed_at)}
                    </p>
                  </div>
                </div>

                {claim.proof_submitted_at && (
                  <div className="flex gap-4">
                    <div className="relative flex w-4 justify-center">
                      <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-4 ring-amber-400/10" />

                      {claim.reviewed_at && (
                        <div className="absolute top-4 h-full w-px bg-white/[0.07]" />
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-black text-white/70">
                        Proof submitted
                      </p>

                      <p className="mt-1 text-[10px] text-white/25">
                        {formatDate(
                          claim.proof_submitted_at,
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {claim.reviewed_at && (
                  <div className="flex gap-4">
                    <div className="relative flex w-4 justify-center">
                      <div
                        className={`mt-1.5 h-2.5 w-2.5 rounded-full ring-4 ${
                          isRejected
                            ? "bg-red-400 ring-red-400/10"
                            : "bg-emerald-400 ring-emerald-400/10"
                        }`}
                      />

                      {claim.completed_at && (
                        <div className="absolute top-4 h-full w-px bg-white/[0.07]" />
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-black text-white/70">
                        Proof reviewed
                      </p>

                      <p className="mt-1 text-[10px] text-white/25">
                        {formatDate(claim.reviewed_at)}
                      </p>
                    </div>
                  </div>
                )}

                {claim.completed_at && (
                  <div className="flex gap-4">
                    <div className="flex w-4 justify-center">
                      <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
                    </div>

                    <div>
                      <p className="text-xs font-black text-white/70">
                        Task completed
                      </p>

                      <p className="mt-1 text-[10px] text-white/25">
                        {formatDate(claim.completed_at)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* SIDEBAR */}
          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            {/* REWARD CARD */}
            <div className="relative overflow-hidden rounded-[32px] border border-white/[0.07] bg-gradient-to-br from-[#17132c] via-[#0d101b] to-[#0b0e18] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.3)]">
              <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#7567ff]/20 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/30">
                    Task reward
                  </p>

                  <span className="rounded-full border border-white/[0.07] bg-white/[0.04] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/30">
                    PayNova
                  </span>
                </div>

                <p className="mt-5 text-4xl font-black tracking-[-0.06em] text-white">
                  {formatNaira(claim.reward)}
                </p>

                <p className="mt-2 text-xs leading-5 text-white/30">
                  {claim.reward_paid
                    ? "Reward already credited."
                    : "Released after successful verification."}
                </p>

                <div className="mt-6 border-t border-white/[0.07] pt-5">
                  <p className="text-[8px] font-black uppercase tracking-[0.16em] text-white/20">
                    Current status
                  </p>

                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${getStatusClass(
                      claim.status,
                    )}`}
                  >
                    <StatusIcon status={claim.status} />
                    {formatStatus(claim.status)}
                  </span>
                </div>
              </div>
            </div>

            {/* DETAILS */}
            <div className="rounded-[32px] border border-white/[0.07] bg-[#0c101c] p-6">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                Claim details
              </p>

              <div className="mt-6 space-y-5">
                {[
                  ["Category", task.category],
                  ["Tier", task.tier],
                  ["Claim ID", `#${claim.id}`],
                  ["Task ID", `#${task.id}`],
                  ["Claimed", formatDate(claim.claimed_at)],
                  [
                    "Expires",
                    claim.expires_at
                      ? formatDate(claim.expires_at)
                      : "No expiry",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4"
                  >
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-white/20">
                      {label}
                    </span>

                    <span className="max-w-[62%] text-right text-[11px] font-black text-white/55">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* PROOF STANDARD */}
            <div className="rounded-[32px] border border-[#7567ff]/15 bg-[#7567ff]/[0.05] p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7567ff]/10 text-[#a78bfa]">
                  <Icon
                    name="shield"
                    className="h-5 w-5"
                  />
                </div>

                <div>
                  <p className="text-xs font-black text-white/75">
                    Proof standards
                  </p>

                  <p className="mt-2 text-[10px] leading-5 text-white/30">
                    Strong proof makes verification faster
                    and helps protect your reward.
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {[
                      "Clear and readable",
                      "Genuine evidence",
                      "Directly related to task",
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 text-[10px] font-bold text-white/40"
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
                          <Icon
                            name="check"
                            className="h-2.5 w-2.5"
                          />
                        </span>

                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* NAVIGATION */}
            <div className="rounded-[32px] border border-white/[0.07] bg-[#0c101c] p-4">
              <button
                type="button"
                onClick={() =>
                  router.push("/tasks/history")
                }
                className="group flex w-full items-center justify-between rounded-2xl bg-white/[0.035] px-4 py-3.5 text-xs font-black text-white/55 transition hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
              >
                <span>Task history</span>

                <Icon
                  name="arrow-right"
                  className="h-4 w-4 transition group-hover:translate-x-0.5"
                />
              </button>

              <button
                type="button"
                onClick={() => router.push("/tasks")}
                className="group mt-2 flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-xs font-black text-white/30 transition hover:bg-white/[0.035] hover:text-white/60"
              >
                <span>Browse more tasks</span>

                <Icon
                  name="arrow-right"
                  className="h-4 w-4 transition group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}