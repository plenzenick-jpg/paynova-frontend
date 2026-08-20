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

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function getCategoryStyle(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("telegram")) {
    return "bg-sky-50 text-sky-700";
  }

  if (normalized.includes("whatsapp")) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (normalized.includes("social")) {
    return "bg-purple-50 text-purple-700";
  }

  if (normalized.includes("survey")) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-[#f2f4f7] text-[#475467]";
}

function getTierStyle(tier: string) {
  const normalized = tier.toLowerCase();

  if (normalized.includes("premium")) {
    return "bg-amber-50 text-amber-700";
  }

  if (normalized.includes("advanced")) {
    return "bg-purple-50 text-purple-700";
  }

  return "bg-blue-50 text-blue-700";
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-[#fbfcfe] p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.13em] text-[#98a2b3]">
        {label}
      </p>

      <p className="mt-2 text-sm font-black text-[#344054]">
        {value}
      </p>
    </div>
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
    <div className="mx-auto max-w-2xl rounded-[30px] border border-emerald-100 bg-white p-7 text-center shadow-[0_20px_60px_rgba(16,24,40,0.06)] sm:p-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
        ✓
      </div>

      <p className="mt-6 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
        Task claimed
      </p>

      <h1 className="mt-2 text-3xl font-black tracking-[-0.05em]">
        Your task is ready
      </h1>

      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#667085]">
        The task has been reserved for you. Complete the
        instructions before your claim expires, then submit
        the required proof for review.
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <DetailItem
          label="Claim ID"
          value={`#${claim.id}`}
        />

        <DetailItem
          label="Reward"
          value={formatNaira(claim.reward)}
        />

        <DetailItem
          label="Status"
          value={claim.status}
        />

        <DetailItem
          label="Expires"
          value={
            claim.expires_at
              ? formatDate(claim.expires_at)
              : "No expiry"
          }
        />
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onTasks}
          className="flex h-12 flex-1 items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white transition hover:bg-[#635bff]"
        >
          Back to tasks
        </button>

        <button
          type="button"
          onClick={onHistory}
          className="flex h-12 flex-1 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white text-xs font-black text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
        >
          View task history
        </button>
      </div>
    </div>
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

  const [claim, setClaim] = useState<TaskClaim | null>(
    null,
  );

  useEffect(() => {
    if (!Number.isInteger(taskId) || taskId <= 0) {
      setError("Invalid task.");

      setLoading(false);

      return;
    }

    async function loadTask() {
      try {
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
    }

    loadTask();
  }, [taskId]);

  async function handleClaim() {
    if (!task) {
      return;
    }

    try {
      setClaimError("");
      setClaiming(true);

      const result = await claimTask(task.id);

      setClaim(result);
      setShowConfirmation(false);
      router.push(
      `/tasks/${task.id}/claim/${result.id}`
      );
    } catch (err) {
      setClaimError(
        err instanceof Error
          ? err.message
          : "Unable to claim this task.",
      );
    } finally {
      setClaiming(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-white" />

          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="h-[620px] animate-pulse rounded-[30px] bg-white" />

            <div className="h-[430px] animate-pulse rounded-[30px] bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !task) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-4">
        <div className="w-full max-w-lg rounded-[28px] bg-white p-8 text-center shadow-[0_20px_60px_rgba(16,24,40,0.06)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
            !
          </div>

          <h1 className="mt-5 text-xl font-black">
            Unable to load task
          </h1>

          <p className="mt-2 text-sm text-[#667085]">
            {error || "This task could not be found."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="mt-6 h-11 rounded-xl bg-[#080b16] px-6 text-xs font-black text-white"
          >
            Back to tasks
          </button>
        </div>
      </main>
    );
  }

  if (claim) {
    return (
      <main className="min-h-screen bg-[#f6f7fb] px-4 py-10 text-[#101828] sm:px-6 lg:px-10">
        <ClaimSuccess
          claim={claim}
          onTasks={() => router.push("/tasks")}
          onHistory={() =>
            router.push("/tasks/history")
          }
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* BACK */}

        <button
          type="button"
          onClick={() => router.push("/tasks")}
          className="mb-6 text-xs font-black text-[#667085] transition hover:text-[#635bff]"
        >
          ← Back to marketplace
        </button>

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          {/* MAIN TASK */}

          <section className="rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.05)] sm:p-8 lg:p-10">
            {/* LABELS */}

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase ${getCategoryStyle(
                  task.category,
                )}`}
              >
                {task.category}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase ${getTierStyle(
                  task.tier,
                )}`}
              >
                {task.tier}
              </span>
            </div>

            {/* TITLE */}

            <h1 className="mt-5 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
              {task.title}
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#667085]">
              {task.description}
            </p>

            {/* REWARD */}

            <div className="mt-7 rounded-[24px] bg-[#080b16] p-6 text-white sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/40">
                    You can earn
                  </p>

                  <p className="mt-2 text-3xl font-black tracking-[-0.04em]">
                    {formatNaira(task.reward)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-[9px] font-black uppercase tracking-wider text-white/40">
                    Claim duration
                  </p>

                  <p className="mt-1 text-sm font-black">
                    {task.claim_duration_minutes} minutes
                  </p>
                </div>
              </div>
            </div>

            {/* INSTRUCTIONS */}

            <div className="mt-8">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                Instructions
              </p>

              <h2 className="mt-2 text-xl font-black">
                Complete this task
              </h2>

              <div className="mt-5 rounded-2xl border border-[#eaecf0] bg-[#fbfcfe] p-5">
                <p className="whitespace-pre-line text-sm leading-7 text-[#475467]">
                  {task.instructions ||
                    "Follow the task instructions carefully and complete all required steps."}
                </p>
              </div>
            </div>

            {/* TASK URL */}

            {task.task_url && (
              <div className="mt-6">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                  Task destination
                </p>

                <a
                  href={task.task_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex min-h-12 items-center justify-between gap-4 rounded-xl border border-[#eaecf0] bg-white px-4 py-3 text-xs font-bold text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
                >
                  <span className="truncate">
                    {task.task_url}
                  </span>

                  <span className="shrink-0">
                    Open ↗
                  </span>
                </a>
              </div>
            )}

            {/* PROOF */}

            <div className="mt-8">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                Verification
              </p>

              <div className="mt-4 rounded-2xl border border-[#eaecf0] p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-black text-[#344054]">
                      {task.verification_type}
                    </p>

                    <p className="mt-1 text-[11px] text-[#98a2b3]">
                      {task.proof_required
                        ? "Proof is required before this task can be reviewed."
                        : "No proof is required for this task."}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${
                      task.proof_required
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {task.proof_required
                      ? "Proof required"
                      : "No proof"}
                  </span>
                </div>

                {task.proof_instructions && (
                  <div className="mt-4 border-t border-[#f2f4f7] pt-4">
                    <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                      Proof instructions
                    </p>

                    <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#667085]">
                      {task.proof_instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* SIDEBAR */}

          <aside className="h-fit rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.05)] lg:sticky lg:top-6">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              Task summary
            </p>

            <h2 className="mt-2 text-xl font-black">
              Ready to earn?
            </h2>

            <div className="mt-6 grid gap-3">
              <DetailItem
                label="Reward"
                value={formatNaira(task.reward)}
              />

              <DetailItem
                label="Claim duration"
                value={`${task.claim_duration_minutes} minutes`}
              />

              <DetailItem
                label="Verification"
                value={task.verification_type}
              />

              <DetailItem
                label="Completions"
                value={
                  task.max_completions !== null
                    ? `${task.completion_count} / ${task.max_completions}`
                    : `${task.completion_count}`
                }
              />
            </div>

            {claimError && (
              <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-4">
                <p className="text-xs font-semibold leading-5 text-red-600">
                  {claimError}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setClaimError("");
                setShowConfirmation(true);
              }}
              disabled={!task.is_active}
              className="mt-6 flex h-13 w-full items-center justify-center rounded-xl bg-[#080b16] px-5 py-3 text-xs font-black text-white transition hover:bg-[#635bff] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {task.is_active
                ? "Claim this task →"
                : "Task unavailable"}
            </button>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#98a2b3]">
              Claiming reserves this task for you. Make
              sure you understand the instructions before
              proceeding.
            </p>
          </aside>
        </div>
      </div>

      {/* CONFIRMATION MODAL */}

      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b16]/50 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-[0_30px_100px_rgba(0,0,0,0.2)] sm:p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5f3ff] text-lg text-[#635bff]">
              ◆
            </div>

            <h2 className="mt-5 text-xl font-black tracking-[-0.03em]">
              Claim this task?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#667085]">
              You are about to claim{" "}
              <span className="font-black text-[#344054]">
                {task.title}
              </span>
              .
            </p>

            <div className="mt-5 rounded-2xl bg-[#f8f9fc] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#98a2b3]">
                  Reward
                </span>

                <span className="text-sm font-black text-emerald-600">
                  +{formatNaira(task.reward)}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-[#98a2b3]">
                  Time limit
                </span>

                <span className="text-sm font-black text-[#344054]">
                  {task.claim_duration_minutes} minutes
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-[11px] font-semibold leading-5 text-amber-700">
                Only claim this task if you are ready to
                complete it. Your claim will expire after
                the stated time limit.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={claiming}
                onClick={() => setShowConfirmation(false)}
                className="h-12 flex-1 rounded-xl border border-[#e4e7ec] bg-white text-xs font-black text-[#344054] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={claiming}
                onClick={handleClaim}
                className="h-12 flex-1 rounded-xl bg-[#080b16] text-xs font-black text-white transition hover:bg-[#635bff] disabled:cursor-wait disabled:opacity-50"
              >
                {claiming
                  ? "Claiming..."
                  : "Confirm claim"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}