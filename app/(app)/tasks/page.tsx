"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  claimTask,
  getTasks,
  type Task,
  type TaskMarketplace,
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

  if (normalized.includes("app")) {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-gray-50 text-gray-700";
}

function getTierStyle(tier: string) {
  const normalized = tier.toLowerCase();

  if (normalized.includes("premium")) {
    return "bg-amber-50 text-amber-700";
  }

  if (normalized.includes("pro")) {
    return "bg-purple-50 text-purple-700";
  }

  if (normalized.includes("advanced")) {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-[#f2f4f7] text-[#667085]";
}

function formatCategory(category: string) {
  return category
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatTier(tier: string) {
  return tier
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatMinutes(minutes: number) {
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

function TaskCard({
  task,
  claiming,
  onClaim,
}: {
  task: Task;
  claiming: boolean;
  onClaim: (taskId: number) => void;
}) {
  const completionPercentage =
    task.max_completions &&
    task.max_completions > 0
      ? Math.min(
          (task.completion_count /
            task.max_completions) *
            100,
          100,
        )
      : 0;

  const isFull =
    task.max_completions !== null &&
    task.completion_count >=
      task.max_completions;

  return (
    <article className="group flex h-full flex-col rounded-[26px] border border-[#eaecf0] bg-white p-5 shadow-[0_15px_45px_rgba(16,24,40,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(16,24,40,0.09)] sm:p-6">
      {/* TOP ROW */}

      <div className="flex items-start justify-between gap-3">
        <span
          className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${getCategoryStyle(
            task.category,
          )}`}
        >
          {formatCategory(task.category)}
        </span>

        <span
          className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${getTierStyle(
            task.tier,
          )}`}
        >
          {formatTier(task.tier)}
        </span>
      </div>

      {/* TITLE */}

      <h3 className="mt-5 text-lg font-black tracking-[-0.025em] text-[#101828]">
        {task.title}
      </h3>

      {/* DESCRIPTION */}

      <p className="mt-2 line-clamp-3 text-xs leading-5 text-[#667085]">
        {task.description}
      </p>

      {/* REWARD */}

      <div className="mt-5 rounded-2xl bg-[#f8f9fc] p-4">
        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
          Task reward
        </p>

        <div className="mt-1 flex items-end justify-between gap-3">
          <p className="text-2xl font-black tracking-[-0.04em] text-[#101828]">
            {formatNaira(task.reward)}
          </p>

          <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[9px] font-black text-emerald-700">
            EARN
          </span>
        </div>
      </div>

      {/* META */}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#eaecf0] p-3">
          <p className="text-[9px] font-bold uppercase tracking-wide text-[#98a2b3]">
            Time
          </p>

          <p className="mt-1 text-xs font-black text-[#344054]">
            {formatMinutes(
              task.claim_duration_minutes,
            )}
          </p>
        </div>

        <div className="rounded-xl border border-[#eaecf0] p-3">
          <p className="text-[9px] font-bold uppercase tracking-wide text-[#98a2b3]">
            Verification
          </p>

          <p className="mt-1 truncate text-xs font-black text-[#344054]">
            {formatCategory(
              task.verification_type,
            )}
          </p>
        </div>
      </div>

      {/* COMPLETION LIMIT */}

      {task.max_completions !== null && (
        <div className="mt-5">
          <div className="flex items-center justify-between gap-3 text-[9px]">
            <span className="font-bold text-[#98a2b3]">
              Availability
            </span>

            <span className="font-black text-[#344054]">
              {task.completion_count}/
              {task.max_completions}
            </span>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f2f4f7]">
            <div
              className="h-full rounded-full bg-[#635bff] transition-all"
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* PROOF */}

      {task.proof_required && (
        <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-[#667085]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f2f4f7]">
            ✓
          </span>

          Proof required
        </div>
      )}

      {/* BUTTON */}

      <div className="mt-auto pt-6">
        <button
          type="button"
          disabled={claiming || isFull}
          onClick={() => onClaim(task.id)}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white transition hover:bg-[#171b2b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {claiming
            ? "Claiming..."
            : isFull
              ? "Task full"
              : "Claim task →"}
        </button>
      </div>
    </article>
  );
}

function TaskSkeleton() {
  return (
    <div className="h-[480px] animate-pulse rounded-[26px] bg-white" />
  );
}

export default function TasksPage() {
  const [marketplace, setMarketplace] =
    useState<TaskMarketplace | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [claimingTaskId, setClaimingTaskId] =
    useState<number | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  async function loadTasks() {
    try {
      setError("");

      const data = await getTasks();

      setMarketplace(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load available tasks.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleClaim(taskId: number) {
    setError("");
    setSuccess("");

    try {
      setClaimingTaskId(taskId);

      const claim =
        await claimTask(taskId);

      setSuccess(
        `Task claimed successfully. Claim #${claim.id} is now active.`,
      );

      await loadTasks();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to claim this task.",
      );
    } finally {
      setClaimingTaskId(null);
    }
  }

  const categories = useMemo(() => {
    if (!marketplace) {
      return ["All"];
    }

    const unique = Array.from(
      new Set(
        marketplace.tasks.map(
          (task) => task.category,
        ),
      ),
    );

    return [
      "All",
      ...unique,
    ];
  }, [marketplace]);

  const filteredTasks = useMemo(() => {
    if (!marketplace) {
      return [];
    }

    if (selectedCategory === "All") {
      return marketplace.tasks;
    }

    return marketplace.tasks.filter(
      (task) =>
        task.category ===
        selectedCategory,
    );
  }, [
    marketplace,
    selectedCategory,
  ]);

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              PayNova Task Wallet
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
              Earn by completing tasks
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#667085]">
              Complete available tasks, submit
              your required proof, and earn
              rewards directly through PayNova.
            </p>
          </div>

          <Link
            href="/tasks/history"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white px-5 text-xs font-black text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
          >
            View task history →
          </Link>
        </header>

        {/* ALERTS */}

        {error && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            <span>{error}</span>

            <button
              type="button"
              onClick={loadTasks}
              className="shrink-0 rounded-lg bg-white px-3 py-2 text-[10px] font-black text-red-600"
            >
              Retry
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {success}
          </div>
        )}

        {/* MARKETPLACE SUMMARY */}

        {!loading && marketplace && (
          <section className="mb-8 overflow-hidden rounded-[28px] bg-[#080b16] text-white shadow-[0_25px_70px_rgba(8,11,22,0.16)]">
            <div className="grid gap-0 lg:grid-cols-[1.5fr_1fr]">

              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      marketplace.is_open
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />

                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50">
                    Marketplace
                  </p>
                </div>

                <h2 className="mt-4 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                  {marketplace.is_open
                    ? "Tasks are available"
                    : "Marketplace is currently closed"}
                </h2>

                <p className="mt-2 max-w-lg text-xs leading-5 text-white/55">
                  {marketplace.is_open
                    ? `Complete tasks between ${marketplace.opens_at} and ${marketplace.closes_at} ${marketplace.timezone}.`
                    : `Task marketplace opens at ${marketplace.opens_at} and closes at ${marketplace.closes_at} ${marketplace.timezone}.`}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="rounded-2xl bg-white/10 px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-white/40">
                      Completed today
                    </p>

                    <p className="mt-1 text-lg font-black">
                      {marketplace.completed_today}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-white/40">
                      Daily limit
                    </p>

                    <p className="mt-1 text-lg font-black">
                      {marketplace.daily_limit}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/10 px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-white/40">
                      Current time
                    </p>

                    <p className="mt-1 text-lg font-black">
                      {marketplace.current_time}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center border-t border-white/10 bg-white/[0.03] p-8 lg:border-l lg:border-t-0">
                <div className="text-center">
                  <p className="text-5xl font-black tracking-[-0.06em]">
                    {marketplace.tasks.length}
                  </p>

                  <p className="mt-2 text-xs font-bold text-white/45">
                    tasks currently available
                  </p>

                  <div className="mx-auto mt-5 h-1.5 w-32 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#635bff]"
                      style={{
                        width: `${Math.min(
                          (marketplace.completed_today /
                            Math.max(
                              marketplace.daily_limit,
                              1,
                            )) *
                            100,
                          100,
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

            </div>
          </section>
        )}

        {/* CLOSED STATE */}

        {!loading &&
          marketplace &&
          !marketplace.is_open && (
            <section className="mb-8 rounded-[26px] border border-amber-100 bg-amber-50 p-6">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-lg">
                  ⏱
                </div>

                <div>
                  <h2 className="text-sm font-black text-amber-900">
                    Task marketplace is closed
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-amber-800/70">
                    Come back during the available
                    task hours to complete tasks and
                    earn rewards.
                  </p>
                </div>
              </div>
            </section>
          )}

        {/* FILTERS */}

        {!loading &&
          marketplace &&
          marketplace.tasks.length > 0 && (
            <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
              {categories.map(
                (category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(
                        category,
                      )
                    }
                    className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-[10px] font-black transition ${
                      selectedCategory ===
                      category
                        ? "bg-[#080b16] text-white"
                        : "border border-[#eaecf0] bg-white text-[#667085] hover:text-[#101828]"
                    }`}
                  >
                    {category === "All"
                      ? "All tasks"
                      : formatCategory(
                          category,
                        )}
                  </button>
                ),
              )}
            </div>
          )}

        {/* TASK GRID */}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map(
              (item) => (
                <TaskSkeleton key={item} />
              ),
            )}
          </div>
        ) : !marketplace ||
          filteredTasks.length === 0 ? (
          <section className="rounded-[28px] border border-dashed border-[#d0d5dd] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f2f4f7] text-2xl">
              ✓
            </div>

            <h2 className="mt-5 text-lg font-black">
              No tasks available
            </h2>

            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#98a2b3]">
              There are no tasks matching your
              current selection right now. Check
              back later for new earning
              opportunities.
            </p>

            {selectedCategory !== "All" && (
              <button
                type="button"
                onClick={() =>
                  setSelectedCategory(
                    "All",
                  )
                }
                className="mt-5 rounded-xl bg-[#080b16] px-5 py-3 text-[10px] font-black text-white"
              >
                View all tasks
              </button>
            )}
          </section>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTasks.map(
              (task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  claiming={
                    claimingTaskId ===
                    task.id
                  }
                  onClaim={
                    handleClaim
                  }
                />
              ),
            )}
          </div>
        )}

        {/* FOOTER INFO */}

        {!loading &&
          marketplace &&
          marketplace.is_open &&
          filteredTasks.length > 0 && (
            <div className="mt-8 rounded-2xl border border-[#eaecf0] bg-white px-5 py-4">
              <div className="flex flex-col gap-2 text-[10px] text-[#98a2b3] sm:flex-row sm:items-center sm:justify-between">
                <p>
                  Showing{" "}
                  <span className="font-black text-[#344054]">
                    {filteredTasks.length}
                  </span>{" "}
                  available task
                  {filteredTasks.length ===
                  1
                    ? ""
                    : "s"}
                </p>

                <p>
                  Rewards are credited after
                  successful verification.
                </p>
              </div>
            </div>
          )}
      </div>
    </main>
  );
}