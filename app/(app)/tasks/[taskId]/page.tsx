"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  claimTask,
  getTask,
  type Task,
  type TaskClaim,
} from "@/lib/api";

function formatNaira(value: string | number) {
  const amount =
    typeof value === "number" ? value : Number(value);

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

function formatCategory(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatDuration(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (remaining === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remaining} min`;
}

function getCategoryStyle(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("telegram")) {
    return "border-sky-100 bg-sky-50 text-sky-700";
  }

  if (normalized.includes("whatsapp")) {
    return "border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  if (normalized.includes("social")) {
    return "border-violet-100 bg-violet-50 text-violet-700";
  }

  if (normalized.includes("survey")) {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  if (normalized.includes("app")) {
    return "border-blue-100 bg-blue-50 text-blue-700";
  }

  return "border-gray-200 bg-gray-50 text-gray-600";
}

function getTierStyle(tier: string) {
  const normalized = tier.toLowerCase();

  if (normalized.includes("premium")) {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  if (normalized.includes("advanced")) {
    return "border-violet-100 bg-violet-50 text-violet-700";
  }

  if (normalized.includes("pro")) {
    return "border-emerald-100 bg-emerald-50 text-emerald-700";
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

      <p className="mt-2 break-words text-sm font-black text-[#17372b]">
        {value}
      </p>
    </div>
  );
}

function ErrorState({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-4 py-10">
      <div className="w-full max-w-lg rounded-[30px] border border-gray-200 bg-white p-7 text-center shadow-[0_24px_70px_rgba(15,23,42,0.07)] sm:p-9">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-red-50 text-xl font-black text-red-600">
          !
        </div>

        <p className="mt-5 text-[10px] font-black uppercase tracking-[0.18em] text-red-500">
          Task unavailable
        </p>

        <h1 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#12372a]">
          This task is no longer available
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
          {message ||
            "The task may have been completed, removed, or is no longer available to you."}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          Back to task marketplace
        </button>
      </div>
    </main>
  );
}

function ClaimSuccess({
  claim,
  onHistory,
  onTasks,
}: {
  claim: TaskClaim;
  onHistory: () => void;
  onTasks: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-4 py-10 text-[#12372a]">
      <div className="w-full max-w-2xl rounded-[32px] border border-emerald-100 bg-white p-7 text-center shadow-[0_24px_80px_rgba(15,23,42,0.07)] sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-emerald-50 text-3xl font-black text-emerald-600">
          ✓
        </div>

        <p className="mt-6 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
          Task successfully reserved
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
          Your task is now reserved
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500">
          The task has been reserved for you. Complete the required
          steps within your claim period and submit your proof for
          verification.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <DetailItem
            label="Claim ID"
            value={`#${claim.id}`}
          />

          <DetailItem
            label="Task reward"
            value={formatNaira(claim.reward)}
          />

          <DetailItem
            label="Status"
            value={formatCategory(claim.status)}
          />

          <DetailItem
            label="Claim expires"
            value={
              claim.expires_at
                ? formatDate(claim.expires_at)
                : "No expiry"
            }
          />
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-left">
          <div className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-emerald-600">
              ✓
            </span>

            <div>
              <p className="text-xs font-black text-emerald-800">
                What happens next?
              </p>

              <p className="mt-1 text-[11px] leading-5 text-emerald-700/80">
                Complete the task, submit the required proof, and wait
                for verification. Your reward is credited after the
                submission successfully passes review.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4 text-left">
          <p className="text-[11px] font-semibold leading-5 text-amber-700">
            Remember: your claim has a time limit. Make sure you
            complete the task before the claim expires.
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onTasks}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            Browse more tasks
            <span className="ml-2">→</span>
          </button>

          <button
            type="button"
            onClick={onHistory}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-xs font-black text-gray-700 transition hover:border-emerald-200 hover:text-emerald-700 active:scale-[0.98]"
          >
            View task history
          </button>
        </div>
      </div>
    </main>
  );
}

export default function TaskDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const taskId = Number(params.taskId);

  const [task, setTask] = useState<Task | null>(null);

  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  const [error, setError] = useState("");
  const [claimError, setClaimError] = useState("");

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [claim, setClaim] = useState<TaskClaim | null>(null);

  useEffect(() => {
    if (!Number.isInteger(taskId) || taskId <= 0) {
      setError("The task link is invalid.");
      setLoading(false);
      return;
    }

    let mounted = true;

    async function loadTask() {
      try {
        setLoading(true);
        setError("");

        const data = await getTask(taskId);

        if (mounted) {
          setTask(data);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this task.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadTask();

    return () => {
      mounted = false;
    };
  }, [taskId]);

  async function handleClaim() {
    if (!task || claiming) {
      return;
    }

    try {
      setClaimError("");
      setClaiming(true);

      const result = await claimTask(task.id);

      setClaim(result);
      setShowConfirmation(false);
    } catch (err) {
      setClaimError(
        err instanceof Error
          ? err.message
          : "Unable to reserve this task.",
      );
    } finally {
      setClaiming(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7faf8] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="h-4 w-32 animate-pulse rounded-lg bg-white" />

          <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="h-[720px] animate-pulse rounded-[30px] bg-white" />
            <div className="h-[500px] animate-pulse rounded-[30px] bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !task) {
    return (
      <ErrorState
        message={error || "This task could not be found."}
        onBack={() => router.push("/tasks")}
      />
    );
  }

  if (claim) {
    return (
      <ClaimSuccess
        claim={claim}
        onTasks={() => router.push("/tasks")}
        onHistory={() => router.push("/tasks/history")}
      />
    );
  }

  const taskIsAvailable = task.is_active;

  return (
    <main className="min-h-screen bg-[#f7faf8] px-4 py-6 text-[#12372a] sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        {/* BACK */}

        <button
          type="button"
          onClick={() => router.push("/tasks")}
          className="mb-6 inline-flex min-h-10 items-center gap-2 text-xs font-black text-gray-500 transition hover:text-emerald-700"
        >
          <span aria-hidden="true">←</span>
          Back to task marketplace
        </button>

        {/* MARKETPLACE HOURS NOTICE */}

        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-emerald-600">
              ◷
            </span>

            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-emerald-700">
                Task marketplace hours
              </p>

              <p className="mt-0.5 text-xs font-semibold text-emerald-800/70">
                Tasks are available daily from{" "}
                <span className="font-black">
                  9:00 AM – 6:00 PM
                </span>{" "}
                Nigeria time.
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-emerald-700">
            Africa/Lagos
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* MAIN TASK */}

          <section className="min-w-0 overflow-hidden rounded-[30px] border border-gray-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.05)]">
            <div className="p-6 sm:p-8 lg:p-10">
              {/* BADGES */}

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${getCategoryStyle(
                    task.category,
                  )}`}
                >
                  {formatCategory(task.category)}
                </span>

                <span
                  className={`rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${getTierStyle(
                    task.tier,
                  )}`}
                >
                  {formatCategory(task.tier)}
                </span>

                {taskIsAvailable ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Available
                  </span>
                ) : (
                  <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-gray-500">
                    Unavailable
                  </span>
                )}
              </div>

              {/* TITLE */}

              <h1 className="mt-5 max-w-4xl break-words text-3xl font-black tracking-[-0.055em] text-[#12372a] sm:text-4xl lg:text-[44px] lg:leading-[1.05]">
                {task.title}
              </h1>

              {/* DESCRIPTION */}

              <p className="mt-4 max-w-3xl break-words text-sm leading-7 text-gray-500">
                {task.description}
              </p>

              {/* REWARD CARD */}

              <div className="relative mt-8 overflow-hidden rounded-[26px] bg-[#12372a] p-6 text-white sm:p-7">
                <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl" />

                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/45">
                      Task reward
                    </p>

                    <p className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                      {formatNaira(task.reward)}
                    </p>

                    <p className="mt-2 text-xs font-medium text-white/50">
                      Paid after successful verification.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4">
                    <p className="text-[9px] font-black uppercase tracking-wider text-white/40">
                      Time to complete
                    </p>

                    <p className="mt-1 text-sm font-black">
                      {formatDuration(
                        task.claim_duration_minutes,
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* INSTRUCTIONS */}

              <div className="mt-9">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                  Task instructions
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.025em]">
                  What you need to do
                </h2>

                <div className="mt-5 rounded-2xl border border-gray-200 bg-[#f8faf9] p-5 sm:p-6">
                  <p className="whitespace-pre-line break-words text-sm leading-7 text-gray-600">
                    {task.instructions ||
                      "Follow the task instructions carefully and complete all required steps."}
                  </p>
                </div>
              </div>

              {/* TASK DESTINATION */}

              {task.task_url && (
                <div className="mt-8">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                    Task destination
                  </p>

                  <p className="mt-2 text-xs leading-5 text-gray-400">
                    Open the destination below and complete the required
                    task steps.
                  </p>

                  <a
                    href={task.task_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex min-h-12 min-w-0 items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-bold text-gray-700 transition hover:border-emerald-200 hover:text-emerald-700"
                  >
                    <span className="min-w-0 truncate">
                      {task.task_url}
                    </span>

                    <span className="shrink-0 font-black">
                      Open ↗
                    </span>
                  </a>
                </div>
              )}

              {/* VERIFICATION */}

              <div className="mt-9">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                  Verification
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.025em]">
                  How your task is reviewed
                </h2>

                <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-black text-gray-800">
                        {formatCategory(
                          task.verification_type,
                        )}
                      </p>

                      <p className="mt-1 text-[11px] leading-5 text-gray-400">
                        {task.proof_required
                          ? "You must submit proof before this task can be reviewed."
                          : "This task does not require proof submission."}
                      </p>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-wider ${
                        task.proof_required
                          ? "border-amber-100 bg-amber-50 text-amber-700"
                          : "border-emerald-100 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {task.proof_required
                        ? "Proof required"
                        : "No proof"}
                    </span>
                  </div>

                  {task.proof_instructions && (
                    <div className="mt-5 border-t border-gray-100 pt-5">
                      <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">
                        Proof requirements
                      </p>

                      <p className="mt-2 whitespace-pre-line break-words text-xs leading-6 text-gray-500">
                        {task.proof_instructions}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* IMPORTANT */}

              <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-blue-600">
                    i
                  </span>

                  <div>
                    <p className="text-xs font-black text-blue-800">
                      Before you claim
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-blue-700/75">
                      Only claim this task when you are ready to complete
                      it. Once claimed, the task is reserved for you and
                      the countdown begins immediately.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SIDEBAR */}

          <aside className="h-fit rounded-[30px] border border-gray-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)] lg:sticky lg:top-6">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
              Task summary
            </p>

            <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#12372a]">
              Ready to earn?
            </h2>

            <p className="mt-2 text-xs leading-5 text-gray-400">
              Review the task carefully before reserving your spot.
            </p>

            <div className="mt-6 grid gap-3">
              <DetailItem
                label="Reward"
                value={formatNaira(task.reward)}
              />

              <DetailItem
                label="Claim duration"
                value={formatDuration(
                  task.claim_duration_minutes,
                )}
              />

              <DetailItem
                label="Verification"
                value={formatCategory(
                  task.verification_type,
                )}
              />

              <DetailItem
                label="Completed"
                value={
                  task.max_completions !== null
                    ? `${task.completion_count} / ${task.max_completions}`
                    : `${task.completion_count}`
                }
              />
            </div>

            {/* AVAILABILITY */}

            {task.max_completions !== null && (
              <div className="mt-5 rounded-2xl border border-gray-100 bg-[#f8faf9] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">
                    Availability
                  </p>

                  <p className="text-[10px] font-black text-gray-600">
                    {task.completion_count}/
                    {task.max_completions}
                  </p>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${Math.min(
                        (task.completion_count /
                          Math.max(
                            task.max_completions,
                            1,
                          )) *
                          100,
                        100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* CLAIM ERROR */}

            {claimError && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-4"
              >
                <p className="text-[10px] font-black uppercase tracking-wider text-red-500">
                  Unable to reserve task
                </p>

                <p className="mt-1 text-xs font-semibold leading-5 text-red-700">
                  {claimError}
                </p>
              </div>
            )}

            {/* CLAIM BUTTON */}

            <button
              type="button"
              onClick={() => {
                setClaimError("");
                setShowConfirmation(true);
              }}
              disabled={!taskIsAvailable || claiming}
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-emerald-600/15 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
            >
              {taskIsAvailable
                ? "Reserve this task →"
                : "Task unavailable"}
            </button>

            <div className="mt-4 rounded-xl bg-[#f8faf9] p-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 text-xs text-emerald-600">
                  ◷
                </span>

                <p className="text-[10px] leading-5 text-gray-500">
                  Tasks are available between{" "}
                  <span className="font-black text-gray-700">
                    9:00 AM and 6:00 PM
                  </span>{" "}
                  Nigeria time. Your claim has its own completion
                  deadline.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* CONFIRMATION MODAL */}

      {showConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07130e]/55 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-dialog-title"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[30px] bg-white shadow-[0_30px_100px_rgba(0,0,0,0.22)]">
            <div className="p-6 sm:p-7">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-black text-emerald-600">
                ✓
              </div>

              <h2
                id="claim-dialog-title"
                className="mt-5 text-xl font-black tracking-[-0.03em] text-[#12372a]"
              >
                Reserve this task?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                You are about to reserve{" "}
                <span className="font-black text-gray-800">
                  {task.title}
                </span>
                .
              </p>

              <div className="mt-5 rounded-2xl bg-[#f7faf8] p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-gray-400">
                    Reward
                  </span>

                  <span className="text-sm font-black text-emerald-600">
                    +{formatNaira(task.reward)}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-gray-400">
                    Completion time
                  </span>

                  <span className="text-sm font-black text-gray-800">
                    {formatDuration(
                      task.claim_duration_minutes,
                    )}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-gray-400">
                    Verification
                  </span>

                  <span className="max-w-[55%] truncate text-right text-sm font-black text-gray-800">
                    {formatCategory(
                      task.verification_type,
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs text-amber-600">
                    !
                  </span>

                  <p className="text-[11px] font-semibold leading-5 text-amber-700">
                    Only confirm if you are ready to start. Once
                    reserved, the claim timer begins and the task is
                    held for you until the claim expires.
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-[11px] font-semibold leading-5 text-emerald-700">
                  Rewards are not paid immediately after claiming.
                  Complete the task and submit the required proof for
                  verification first.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={claiming}
                  onClick={() =>
                    setShowConfirmation(false)
                  }
                  className="min-h-12 flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-black text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Not yet
                </button>

                <button
                  type="button"
                  disabled={claiming}
                  onClick={handleClaim}
                  className="min-h-12 flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-50"
                >
                  {claiming
                    ? "Reserving..."
                    : "Yes, reserve task"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}