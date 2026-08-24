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

/* ============================================================
   CONSTANTS
============================================================ */

const MAX_PROOF_SIZE = 10 * 1024 * 1024;

const ALLOWED_PROOF_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(
  value: string | number,
): string {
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

function formatDate(
  value?: string | null,
): string {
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

function formatRemaining(
  milliseconds: number,
): string {
  if (milliseconds <= 0) {
    return "00:00:00";
  }

  const totalSeconds =
    Math.floor(milliseconds / 1000);

  const hours =
    Math.floor(totalSeconds / 3600);

  const minutes =
    Math.floor(
      (totalSeconds % 3600) / 60,
    );

  const seconds =
    totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");
}

function normalizeStatus(
  status?: string,
): string {
  return String(status || "")
    .trim()
    .toUpperCase();
}

function formatStatus(
  status?: string,
): string {
  return String(status || "UNKNOWN")
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase(),
    );
}

function getStatusStyle(
  status?: string,
) {
  const normalized =
    normalizeStatus(status);

  if (
    normalized === "COMPLETED" ||
    normalized === "APPROVED" ||
    normalized === "VERIFIED"
  ) {
    return {
      wrapper:
        "bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    };
  }

  if (
    normalized === "REJECTED" ||
    normalized === "EXPIRED" ||
    normalized === "CANCELLED"
  ) {
    return {
      wrapper:
        "bg-red-50 text-red-700",
      dot: "bg-red-500",
    };
  }

  if (
    normalized === "SUBMITTED" ||
    normalized === "PENDING"
  ) {
    return {
      wrapper:
        "bg-amber-50 text-amber-700",
      dot: "bg-amber-500",
    };
  }

  return {
    wrapper:
      "bg-[#f0edfb] text-[#705fb0]",
    dot: "bg-[#7567ff]",
  };
}

function getClaimFromHistory(
  item: {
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
    id: item.claim_id,
    user_id: 0,
    task_id: item.task_id,
    status: item.status,
    reward: item.reward,
    reward_paid: item.reward_paid,
    claimed_at: item.claimed_at,
    expires_at:
      item.expires_at ?? null,
    proof_submitted_at:
      item.proof_submitted_at ??
      null,
    reviewed_at:
      item.reviewed_at ?? null,
    rejection_reason:
      item.rejection_reason ??
      null,
    completed_at:
      item.completed_at ?? null,
    verified_at: null,
    created_at: item.claimed_at,
    updated_at: item.claimed_at,
  };
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const style =
    getStatusStyle(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${style.wrapper}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
      />

      {formatStatus(status)}
    </span>
  );
}

/* ============================================================
   STATUS ICON
============================================================ */

function StatusIcon({
  status,
}: {
  status?: string;
}) {
  const normalized =
    normalizeStatus(status);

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
        aria-hidden="true"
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
        aria-hidden="true"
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
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8"
      />
      <path
        d="M12 8v4l2.5 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============================================================
   ICON
============================================================ */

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
    strokeLinecap:
      "round" as const,
    strokeLinejoin:
      "round" as const,
    "aria-hidden": true,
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
          <circle
            cx="12"
            cy="12"
            r="8.5"
          />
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
          <circle
            cx="12"
            cy="12"
            r="9"
          />
          <path d="M12 10v6" />
          <path d="M12 7.5h.01" />
        </svg>
      );

    default:
      return null;
  }
}

/* ============================================================
   INFO CARD
============================================================ */

function InfoCard({
  label,
  value,
  description,
  accent = "neutral",
}: {
  label: string;
  value: string;
  description?: string;
  accent?:
    | "neutral"
    | "green"
    | "purple"
    | "red"
    | "amber";
}) {
  const styles = {
    neutral: {
      wrapper:
        "border-[#dfe5eb] bg-white",
      label: "text-[#9aa6b2]",
      value: "text-[#0b1f3a]",
    },

    green: {
      wrapper:
        "border-emerald-100 bg-emerald-50",
      label: "text-emerald-600",
      value: "text-emerald-800",
    },

    purple: {
      wrapper:
        "border-[#ddd8f2] bg-[#f0edfb]",
      label: "text-[#705fb0]",
      value: "text-[#493e79]",
    },

    red: {
      wrapper:
        "border-red-100 bg-red-50",
      label: "text-red-600",
      value: "text-red-800",
    },

    amber: {
      wrapper:
        "border-amber-100 bg-amber-50",
      label: "text-amber-600",
      value: "text-amber-800",
    },
  };

  const style =
    styles[accent];

  return (
    <div
      className={[
        "rounded-[17px] border p-4 shadow-sm",
        style.wrapper,
      ].join(" ")}
    >
      <p
        className={[
          "text-[8px] font-black uppercase tracking-[0.13em]",
          style.label,
        ].join(" ")}
      >
        {label}
      </p>

      <p
        className={[
          "mt-1.5 break-words text-xs font-black",
          style.value,
        ].join(" ")}
      >
        {value}
      </p>

      {description && (
        <p className="mt-1 text-[9px] font-medium leading-5 text-[#9aa6b2]">
          {description}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoadingSkeleton() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px] px-4 pb-8 pt-5 sm:px-5">
        <div className="animate-pulse">
          <div className="h-9 w-24 rounded-xl bg-[#e5e9ed]" />

          <div className="mt-5 rounded-[28px] border border-[#e1e6eb] bg-white p-5 sm:p-6">
            <div className="h-6 w-24 rounded-full bg-[#edf1f5]" />

            <div className="mt-5 h-9 w-4/5 rounded-xl bg-[#edf1f5]" />

            <div className="mt-3 h-3 w-full rounded bg-[#f0f2f5]" />

            <div className="mt-2 h-3 w-2/3 rounded bg-[#f0f2f5]" />

            <div className="mt-6 h-28 rounded-[21px] bg-[#f0f3f6]" />

            <div className="mt-4 h-24 rounded-[21px] bg-[#f0f3f6]" />

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="h-20 rounded-[17px] bg-[#f0f3f6]" />
              <div className="h-20 rounded-[17px] bg-[#f0f3f6]" />
            </div>
          </div>

          <div className="mt-4 h-36 rounded-[24px] bg-white" />
          <div className="mt-4 h-52 rounded-[24px] bg-white" />
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function TaskClaimPage() {
  const router =
    useRouter();

  const params =
    useParams();

  const taskId =
    Number(params.taskId);

  const claimId =
    Number(params.claimId);

  const [task, setTask] =
    useState<Task | null>(
      null,
    );

  const [claim, setClaim] =
    useState<TaskClaim | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [proofFile, setProofFile] =
    useState<File | null>(null);

  const [proofNote, setProofNote] =
    useState("");

  const [now, setNow] =
    useState(Date.now());

  /* ==========================================================
     CLOCK
  ========================================================== */

  useEffect(() => {
    const interval =
      window.setInterval(() => {
        setNow(Date.now());
      }, 1000);

    return () =>
      window.clearInterval(
        interval,
      );
  }, []);

  /* ==========================================================
     LOAD CLAIM
  ========================================================== */

  useEffect(() => {
    if (
      !Number.isInteger(taskId) ||
      taskId <= 0 ||
      !Number.isInteger(claimId) ||
      claimId <= 0
    ) {
      setError(
        "Invalid task claim.",
      );
      setLoading(false);
      return;
    }

    let mounted = true;

    async function loadClaim() {
      try {
        setLoading(true);
        setError("");

        const [
          taskData,
          history,
        ] = await Promise.all([
          getTask(taskId),
          getTaskHistory(),
        ]);

        if (!mounted) {
          return;
        }

        const historyItem =
          history.items.find(
            (item) =>
              Number(
                item.claim_id,
              ) === claimId,
          );

        if (!historyItem) {
          throw new Error(
            "This task claim could not be found.",
          );
        }

        setTask(taskData);

        setClaim(
          getClaimFromHistory(
            historyItem,
          ),
        );
      } catch (err) {
        if (!mounted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this task claim.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadClaim();

    return () => {
      mounted = false;
    };
  }, [taskId, claimId]);

  /* ==========================================================
     DERIVED STATE
  ========================================================== */

  const remaining =
    useMemo(() => {
      if (!claim?.expires_at) {
        return Infinity;
      }

      const expiry =
        new Date(
          claim.expires_at,
        ).getTime();

      if (!Number.isFinite(expiry)) {
        return Infinity;
      }

      return Math.max(
        expiry - now,
        0,
      );
    }, [
      claim?.expires_at,
      now,
    ]);

  const expired =
    remaining !== Infinity &&
    remaining <= 0;

  const status =
    normalizeStatus(
      claim?.status,
    );

  const isCompleted =
    status === "COMPLETED" ||
    status === "APPROVED" ||
    status === "VERIFIED";

  const isRejected =
    status === "REJECTED";

  const isSubmitted =
    Boolean(
      claim?.proof_submitted_at,
    ) ||
    status === "SUBMITTED" ||
    status === "PENDING";

  const isUrgent =
    remaining !== Infinity &&
    remaining > 0 &&
    remaining <=
      5 * 60 * 1000;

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
    proofFile?.type.startsWith(
      "image/",
    ) ?? false;

  const previewUrl =
    useMemo(() => {
      if (
        !proofFile ||
        !isImage
      ) {
        return null;
      }

      return URL.createObjectURL(
        proofFile,
      );
    }, [
      proofFile,
      isImage,
    ]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(
          previewUrl,
        );
      }
    };
  }, [previewUrl]);

  /* ==========================================================
     FILE HANDLERS
  ========================================================== */

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setProofFile(null);
      return;
    }

    if (
      !ALLOWED_PROOF_TYPES.includes(
        file.type,
      )
    ) {
      setProofFile(null);
      event.target.value = "";

      setError(
        "Unsupported file type. Use JPG, PNG, WEBP, GIF, or PDF.",
      );

      return;
    }

    if (
      file.size >
      MAX_PROOF_SIZE
    ) {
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

    const input =
      document.getElementById(
        "proof-file",
      ) as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }
  }

  /* ==========================================================
     SUBMIT PROOF
  ========================================================== */

  async function handleSubmit() {
    if (!claim || !task) {
      return;
    }

    setError("");
    setSuccess("");

    if (!proofFile) {
      setError(
        "Please select your proof file first.",
      );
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

      const result =
        await submitTaskProof(
          claim.id,
          proofFile,
          proofNote.trim() ||
            undefined,
        );

      setClaim(
        result.claim,
      );

      setProofFile(null);
      setProofNote("");

      const input =
        document.getElementById(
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

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <LoadingSkeleton />
    );
  }

  /* ==========================================================
     MISSING CLAIM
  ========================================================== */

  if (!task || !claim) {
    return (
      <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] px-4 py-5 text-[#0b1728] sm:px-5">
        <div className="mx-auto flex min-h-[70vh] w-full max-w-[620px] items-center">
          <div className="w-full rounded-[28px] border border-[#dfe5eb] bg-white p-7 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-red-50 text-lg font-black text-red-600">
              !
            </div>

            <p className="mt-5 text-[8px] font-black uppercase tracking-[0.18em] text-red-600">
              Task Wallet
            </p>

            <h1 className="mt-2 text-[21px] font-black tracking-[-0.04em] text-[#243a50]">
              Claim unavailable
            </h1>

            <p className="mt-2 text-[10px] leading-5 text-[#9aa6b2]">
              {error ||
                "We couldn't load this task claim."}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/tasks",
                )
              }
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-[16px] bg-[#0b1f3a] px-5 text-[10px] font-black text-white"
            >
              <Icon
                name="arrow-left"
                className="h-3.5 w-3.5"
              />
              Back to tasks
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* ==========================================================
     MAIN
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px]">
        <div className="px-4 pb-8 pt-5 sm:px-5">
          {/* ==================================================
              TOP CONTROLS
          ================================================== */}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                router.push(
                  "/tasks",
                )
              }
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-[9px] font-black text-[#667789] shadow-sm"
            >
              <Icon
                name="arrow-left"
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
              />

              Tasks
            </button>

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/tasks/history",
                )
              }
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-[9px] font-black text-[#285b8f] shadow-sm"
            >
              Activity
              <Icon
                name="arrow-right"
                className="h-3.5 w-3.5"
              />
            </button>
          </div>

          {/* ==================================================
              ALERTS
          ================================================== */}

          {error && (
            <div className="mt-4 rounded-[20px] border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-xs font-black text-red-800">
                    Action required
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-[20px] border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <Icon
                    name="check"
                    className="h-4 w-4"
                  />
                </div>

                <div>
                  <p className="text-xs font-black text-emerald-800">
                    Proof submitted
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-emerald-700">
                    {success}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================
              CLAIM HEADER
          ================================================== */}

          <section className="mt-5 rounded-[28px] border border-[#dfe5eb] bg-white p-5 shadow-[0_8px_28px_rgba(15,35,58,.045)] sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#f0edfb] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] text-[#705fb0]">
                {task.category}
              </span>

              <span className="rounded-full bg-[#f1f4f7] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] text-[#718296]">
                {task.tier}
              </span>

              <StatusBadge
                status={
                  claim.status
                }
              />
            </div>

            <h1 className="mt-4 text-[24px] font-black tracking-[-0.05em] text-[#0b1f3a] sm:text-[29px]">
              {task.title}
            </h1>

            <p className="mt-2 text-[11px] leading-5 text-[#8795a4]">
              {task.description}
            </p>

            {task.task_url && (
              <a
                href={task.task_url}
                target="_blank"
                rel="noreferrer"
                className="group mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#f1f4f7] px-3.5 text-[9px] font-black text-[#667789] transition hover:bg-[#eaf3fb] hover:text-[#285b8f]"
              >
                Open task destination
                <Icon
                  name="external"
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                />
              </a>
            )}
          </section>

          {/* ==================================================
              REWARD
          ================================================== */}

          <section className="mt-4 rounded-[24px] border border-[#d9dff0] bg-[#f0edfb] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#705fb0]">
                  Potential earnings
                </p>

                <p className="mt-2 text-[30px] font-black tracking-[-0.055em] text-[#493e79]">
                  {formatNaira(
                    claim.reward,
                  )}
                </p>

                <p className="mt-1 text-[9px] text-[#705fb0]/70">
                  Credited after successful verification.
                </p>
              </div>

              <div className="rounded-[16px] bg-white/60 px-3 py-2.5 text-right">
                <p className="text-[7px] font-black uppercase tracking-[0.13em] text-[#9aa6b2]">
                  Claim ID
                </p>

                <p className="mt-1 font-mono text-[10px] font-black text-[#493e79]">
                  #{claim.id}
                </p>
              </div>
            </div>
          </section>

          {/* ==================================================
              COUNTDOWN
          ================================================== */}

          {!isCompleted &&
            !isRejected &&
            !isSubmitted && (
              <section
                className={`mt-4 rounded-[22px] border p-4 ${
                  expired
                    ? "border-red-200 bg-red-50"
                    : isUrgent
                      ? "border-amber-200 bg-amber-50"
                      : "border-[#dfe5eb] bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          expired
                            ? "bg-red-500"
                            : isUrgent
                              ? "animate-pulse bg-amber-500"
                              : "animate-pulse bg-emerald-500"
                        }`}
                      />

                      <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#8795a4]">
                        Time remaining
                      </p>
                    </div>

                    <p
                      className={`mt-1.5 font-mono text-[25px] font-black tracking-[-0.04em] ${
                        expired
                          ? "text-red-700"
                          : isUrgent
                            ? "text-amber-700"
                            : "text-[#0b1f3a]"
                      }`}
                    >
                      {expired
                        ? "Expired"
                        : formatRemaining(
                            remaining,
                          )}
                    </p>
                  </div>

                  <div
                    className={`rounded-xl px-3 py-2 text-right text-[8px] font-black ${
                      expired
                        ? "bg-red-100 text-red-700"
                        : isUrgent
                          ? "bg-amber-100 text-amber-700"
                          : "bg-[#f1f4f7] text-[#718296]"
                    }`}
                  >
                    {expired
                      ? "Submission closed"
                      : isUrgent
                        ? "Finish soon"
                        : "Before timer ends"}
                  </div>
                </div>
              </section>
            )}

          {/* ==================================================
              INSTRUCTIONS
          ================================================== */}

          {(task.instructions ||
            task.proof_instructions) && (
            <section className="mt-4 rounded-[24px] border border-[#dfe5eb] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
                  <Icon
                    name="info"
                    className="h-4 w-4"
                  />
                </div>

                <div>
                  <p className="text-[12px] font-black text-[#243a50]">
                    How to complete this task
                  </p>

                  <p className="mt-0.5 text-[9px] text-[#9aa6b2]">
                    Follow the requirements carefully.
                  </p>
                </div>
              </div>

              {task.instructions && (
                <div className="mt-5 whitespace-pre-wrap text-[11px] leading-6 text-[#667789]">
                  {task.instructions}
                </div>
              )}

              {task.proof_instructions && (
                <div className="mt-5 border-t border-[#edf0f3] pt-5">
                  <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9aa6b2]">
                    Proof requirements
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-[11px] leading-6 text-[#718296]">
                    {
                      task.proof_instructions
                    }
                  </p>
                </div>
              )}
            </section>
          )}

          {/* ==================================================
              CLAIM OVERVIEW
          ================================================== */}

          <section className="mt-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
                Claim overview
              </p>

              <p className="mt-1 text-[11px] text-[#9aa6b2]">
                Current information for this task.
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <InfoCard
                label="Reward"
                value={formatNaira(
                  claim.reward,
                )}
                accent="green"
              />

              <InfoCard
                label="Claimed"
                value={formatDate(
                  claim.claimed_at,
                )}
              />

              <InfoCard
                label="Expires"
                value={
                  claim.expires_at
                    ? formatDate(
                        claim.expires_at,
                      )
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
          </section>

          {/* ==================================================
              EXPIRED
          ================================================== */}

          {expired &&
            !isCompleted &&
            !isSubmitted &&
            !isRejected && (
              <section className="mt-4 rounded-[24px] border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <Icon
                      name="clock"
                      className="h-4 w-4"
                    />
                  </div>

                  <div>
                    <p className="text-[12px] font-black text-red-800">
                      This claim has expired
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-red-700/70">
                      The submission window has closed. Browse the
                      marketplace for another available task.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          "/tasks",
                        )
                      }
                      className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-100 px-4 text-[9px] font-black text-red-700"
                    >
                      Browse tasks
                      <Icon
                        name="arrow-right"
                        className="h-3.5 w-3.5"
                      />
                    </button>
                  </div>
                </div>
              </section>
            )}

          {/* ==================================================
              COMPLETED
          ================================================== */}

          {isCompleted && (
            <section className="mt-4 rounded-[24px] border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <Icon
                    name="check"
                    className="h-5 w-5"
                  />
                </div>

                <div>
                  <p className="text-[12px] font-black text-emerald-800">
                    Task completed
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-emerald-700/70">
                    Your submission has been successfully verified.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* ==================================================
              REJECTED
          ================================================== */}

          {isRejected && (
            <section className="mt-4 rounded-[24px] border border-red-200 bg-red-50 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  !
                </div>

                <div className="min-w-0">
                  <p className="text-[12px] font-black text-red-800">
                    Proof was rejected
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-red-700/70">
                    {claim.rejection_reason ||
                      "Your submitted proof was not accepted."}
                  </p>

                  {claim.reviewed_at && (
                    <p className="mt-2 text-[9px] text-red-700/50">
                      Reviewed{" "}
                      {formatDate(
                        claim.reviewed_at,
                      )}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        "/tasks",
                      )
                    }
                    className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-100 px-4 text-[9px] font-black text-red-700"
                  >
                    Find another task
                    <Icon
                      name="arrow-right"
                      className="h-3.5 w-3.5"
                    />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ==================================================
              PROOF SUBMISSION
          ================================================== */}

          {!isCompleted &&
            !isRejected &&
            !isSubmitted &&
            !expired && (
              <section className="mt-6 rounded-[28px] border border-[#dfe5eb] bg-white p-5 shadow-[0_8px_28px_rgba(15,35,58,.045)] sm:p-6">
                <div>
                  <span className="inline-flex rounded-full bg-[#f0edfb] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.15em] text-[#705fb0]">
                    Submit proof
                  </span>

                  <h2 className="mt-3 text-[21px] font-black tracking-[-0.04em] text-[#0b1f3a]">
                    Prove you completed the task.
                  </h2>

                  <p className="mt-1.5 text-[10px] leading-5 text-[#8795a4]">
                    Upload clear evidence that directly demonstrates
                    completion. Your proof will be reviewed before
                    the reward is credited.
                  </p>
                </div>

                {/* FILE */}

                <div className="mt-6">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="proof-file"
                      className="text-[11px] font-black text-[#42566c]"
                    >
                      Proof file
                    </label>

                    <span className="text-[8px] font-bold text-[#9aa6b2]">
                      JPG, PNG, WEBP, GIF or PDF · 10 MB
                    </span>
                  </div>

                  {!proofFile ? (
                    <label
                      htmlFor="proof-file"
                      className="group mt-3 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-[22px] border border-dashed border-[#dfe5eb] bg-[#f8fafc] p-6 text-center transition hover:border-[#285b8f]/30 hover:bg-[#f4f8fb]"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf3fb] text-[#285b8f] transition group-hover:-translate-y-0.5">
                        <Icon
                          name="upload"
                          className="h-5 w-5"
                        />
                      </div>

                      <p className="mt-3 text-[11px] font-black text-[#243a50]">
                        Upload your proof
                      </p>

                      <p className="mt-1 max-w-sm text-[9px] leading-5 text-[#9aa6b2]">
                        Choose a screenshot, image, or PDF that clearly
                        proves the task was completed.
                      </p>

                      <span className="mt-4 inline-flex min-h-9 items-center rounded-xl bg-white px-4 text-[9px] font-black text-[#285b8f] shadow-sm">
                        Choose file
                      </span>

                      <input
                        id="proof-file"
                        type="file"
                        className="hidden"
                        accept={ALLOWED_PROOF_TYPES.join(
                          ",",
                        )}
                        onChange={
                          handleFileChange
                        }
                      />
                    </label>
                  ) : (
                    <div className="mt-3 overflow-hidden rounded-[22px] border border-[#dfe5eb] bg-[#f8fafc]">
                      {previewUrl && (
                        <div className="border-b border-[#e7ebef] bg-[#eef2f5] p-3">
                          <img
                            src={previewUrl}
                            alt="Selected proof preview"
                            className="max-h-[330px] w-full rounded-2xl object-contain"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-3 p-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
                          <Icon
                            name="file"
                            className="h-4 w-4"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10px] font-black text-[#42566c]">
                            {proofFile.name}
                          </p>

                          <p className="mt-1 text-[8px] text-[#9aa6b2]">
                            {(
                              proofFile.size /
                              (1024 *
                                1024)
                            ).toFixed(2)}{" "}
                            MB
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={
                            removeFile
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#9aa6b2] transition hover:bg-red-50 hover:text-red-600"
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
                        className="block cursor-pointer border-t border-[#e7ebef] py-3 text-center text-[9px] font-black text-[#285b8f] transition hover:bg-[#eef5fa]"
                      >
                        Choose a different file
                      </label>
                    </div>
                  )}
                </div>

                {/* NOTE */}

                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="proof-note"
                      className="text-[11px] font-black text-[#42566c]"
                    >
                      Note{" "}
                      <span className="font-medium text-[#a1abb5]">
                        optional
                      </span>
                    </label>

                    <span className="text-[8px] text-[#9aa6b2]">
                      {proofNote.length}/500
                    </span>
                  </div>

                  <textarea
                    id="proof-note"
                    value={proofNote}
                    maxLength={500}
                    rows={4}
                    onChange={(
                      event,
                    ) => {
                      setProofNote(
                        event.target
                          .value,
                      );
                      setError("");
                    }}
                    placeholder="Tell the reviewer anything important about your submission..."
                    className="mt-2.5 w-full resize-none rounded-[18px] border border-[#dfe5eb] bg-[#f8fafc] px-4 py-3 text-[11px] text-[#243a50] outline-none transition placeholder:text-[#aab2ba] focus:border-[#285b8f]/40 focus:bg-white focus:ring-4 focus:ring-[#285b8f]/10"
                  />
                </div>

                {/* SUBMIT */}

                <button
                  type="button"
                  onClick={
                    handleSubmit
                  }
                  disabled={
                    !canSubmit
                  }
                  className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-[17px] bg-[#0b1f3a] text-[11px] font-black text-white shadow-[0_10px_25px_rgba(11,31,58,.12)] transition hover:-translate-y-0.5 hover:bg-[#102b50] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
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
                        className="h-3.5 w-3.5"
                      />
                    </>
                  )}
                </button>

                <div className="mt-3 flex items-center justify-center gap-2 text-center text-[8px] leading-4 text-[#a0a9b2]">
                  <Icon
                    name="shield"
                    className="h-3 w-3 shrink-0"
                  />

                  Genuine submissions only. Proof is reviewed before
                  rewards are released.
                </div>
              </section>
            )}

          {/* ==================================================
              PENDING
          ================================================== */}

          {isSubmitted &&
            !isCompleted &&
            !isRejected && (
              <section className="mt-4 rounded-[24px] border border-amber-200 bg-amber-50 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Icon
                      name="clock"
                      className="h-4 w-4"
                    />
                  </div>

                  <div>
                    <p className="text-[12px] font-black text-amber-800">
                      Proof is under review
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-amber-800/65">
                      Your proof has been received. You do not need to
                      submit it again.
                    </p>

                    {claim.proof_submitted_at && (
                      <p className="mt-2 text-[9px] text-amber-800/50">
                        Submitted{" "}
                        {formatDate(
                          claim.proof_submitted_at,
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

          {/* ==================================================
              CLAIM ACTIVITY
          ================================================== */}

          <section className="mt-5 rounded-[24px] border border-[#dfe5eb] bg-white p-5 shadow-sm">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
              Claim activity
            </p>

            <div className="mt-5 space-y-5">
              <TimelineItem
                label="Task claimed"
                date={claim.claimed_at}
                color="blue"
                last={
                  !claim.proof_submitted_at
                }
              />

              {claim.proof_submitted_at && (
                <TimelineItem
                  label="Proof submitted"
                  date={
                    claim.proof_submitted_at
                  }
                  color="amber"
                  last={
                    !claim.reviewed_at
                  }
                />
              )}

              {claim.reviewed_at && (
                <TimelineItem
                  label="Proof reviewed"
                  date={
                    claim.reviewed_at
                  }
                  color={
                    isRejected
                      ? "red"
                      : "green"
                  }
                  last={
                    !claim.completed_at
                  }
                />
              )}

              {claim.completed_at && (
                <TimelineItem
                  label="Task completed"
                  date={
                    claim.completed_at
                  }
                  color="green"
                  last
                />
              )}
            </div>
          </section>

          {/* ==================================================
              CLAIM DETAILS
          ================================================== */}

          <section className="mt-4 rounded-[24px] border border-[#dfe5eb] bg-white p-5 shadow-sm">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
              Claim details
            </p>

            <div className="mt-5 space-y-4">
              {[
                [
                  "Category",
                  task.category,
                ],
                [
                  "Tier",
                  task.tier,
                ],
                [
                  "Claim ID",
                  `#${claim.id}`,
                ],
                [
                  "Task ID",
                  `#${task.id}`,
                ],
                [
                  "Claimed",
                  formatDate(
                    claim.claimed_at,
                  ),
                ],
                [
                  "Expires",
                  claim.expires_at
                    ? formatDate(
                        claim.expires_at,
                      )
                    : "No expiry",
                ],
              ].map(
                ([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 border-b border-[#edf0f3] pb-3 last:border-0 last:pb-0"
                  >
                    <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-[#9aa6b2]">
                      {label}
                    </span>

                    <span className="max-w-[62%] break-words text-right text-[10px] font-black text-[#42566c]">
                      {value}
                    </span>
                  </div>
                ),
              )}
            </div>
          </section>

          {/* ==================================================
              PROOF STANDARDS
          ================================================== */}

          <section className="mt-4 rounded-[24px] border border-[#d9dff0] bg-[#f0edfb] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/60 text-[#705fb0]">
                <Icon
                  name="shield"
                  className="h-4 w-4"
                />
              </div>

              <div>
                <p className="text-[11px] font-black text-[#493e79]">
                  Proof standards
                </p>

                <p className="mt-1 text-[9px] leading-5 text-[#705fb0]/75">
                  Strong proof makes verification faster and helps
                  protect your reward.
                </p>

                <div className="mt-4 space-y-2">
                  {[
                    "Clear and readable",
                    "Genuine evidence",
                    "Directly related to task",
                  ].map(
                    (item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 text-[9px] font-bold text-[#705fb0]"
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/70 text-emerald-600">
                          <Icon
                            name="check"
                            className="h-2.5 w-2.5"
                          />
                        </span>

                        {item}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================
              NAVIGATION
          ================================================== */}

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                router.push(
                  "/tasks/history",
                )
              }
              className="flex min-h-11 items-center justify-center gap-2 rounded-[16px] bg-white text-[9px] font-black text-[#667789] shadow-sm"
            >
              Task history
              <Icon
                name="arrow-right"
                className="h-3.5 w-3.5"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/tasks",
                )
              }
              className="flex min-h-11 items-center justify-center gap-2 rounded-[16px] bg-[#0b1f3a] text-[9px] font-black text-white shadow-sm"
            >
              More tasks
              <Icon
                name="arrow-right"
                className="h-3.5 w-3.5"
              />
            </button>
          </div>

          <div className="h-2" />
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   TIMELINE ITEM
============================================================ */

function TimelineItem({
  label,
  date,
  color,
  last = false,
}: {
  label: string;
  date: string;
  color:
    | "blue"
    | "amber"
    | "green"
    | "red";
  last?: boolean;
}) {
  const styles = {
    blue:
      "bg-[#285b8f] ring-[#eaf3fb]",
    amber:
      "bg-amber-500 ring-amber-50",
    green:
      "bg-emerald-500 ring-emerald-50",
    red:
      "bg-red-500 ring-red-50",
  };

  return (
    <div className="flex gap-3">
      <div className="relative flex w-4 justify-center">
        <div
          className={`mt-1.5 h-2.5 w-2.5 rounded-full ring-4 ${styles[color]}`}
        />

        {!last && (
          <div className="absolute top-5 h-full w-px bg-[#edf0f3]" />
        )}
      </div>

      <div>
        <p className="text-[10px] font-black text-[#42566c]">
          {label}
        </p>

        <p className="mt-1 text-[8px] text-[#9aa6b2]">
          {formatDate(date)}
        </p>
      </div>
    </div>
  );
}