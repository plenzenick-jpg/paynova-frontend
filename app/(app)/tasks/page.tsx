"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatCategory(category: string) {
  return category
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatTier(tier: string) {
  return tier
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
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

function getCategoryStyle(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("telegram")) {
    return "bg-sky-50 text-sky-700 border-sky-100";
  }

  if (normalized.includes("whatsapp")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  }

  if (normalized.includes("social")) {
    return "bg-violet-50 text-violet-700 border-violet-100";
  }

  if (normalized.includes("survey")) {
    return "bg-amber-50 text-amber-700 border-amber-100";
  }

  if (normalized.includes("app")) {
    return "bg-blue-50 text-blue-700 border-blue-100";
  }

  return "bg-gray-50 text-gray-600 border-gray-100";
}

function getTierStyle(tier: string) {
  const normalized = tier.toLowerCase();

  if (normalized.includes("premium")) {
    return "bg-amber-50 text-amber-700 border-amber-100";
  }

  if (normalized.includes("pro")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  }

  if (normalized.includes("advanced")) {
    return "bg-green-50 text-green-700 border-green-100";
  }

  return "bg-gray-50 text-gray-500 border-gray-100";
}

function getVerificationLabel(type: string) {
  const normalized = type.toLowerCase();

  if (normalized.includes("telegram")) {
    return "Telegram";
  }

  if (normalized.includes("whatsapp")) {
    return "WhatsApp";
  }

  if (normalized.includes("screenshot")) {
    return "Screenshot";
  }

  if (normalized.includes("manual")) {
    return "Manual review";
  }

  return formatCategory(type);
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
    task.max_completions && task.max_completions > 0
      ? Math.min(
          (task.completion_count / task.max_completions) * 100,
          100,
        )
      : 0;

  const isFull =
    task.max_completions !== null &&
    task.completion_count >= task.max_completions;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[26px] border border-gray-200/80 bg-white shadow-[0_8px_35px_rgba(15,23,42,0.045)] transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_20px_50px_rgba(15,23,42,0.09)]">
      {/* TOP ACCENT */}

      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400" />

      <div className="flex h-full flex-col p-5 sm:p-6">
        {/* CATEGORY + TIER */}

        <div className="flex min-w-0 items-start justify-between gap-2">
          <span
            className={`max-w-[65%] truncate rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.08em] ${getCategoryStyle(
              task.category,
            )}`}
          >
            {formatCategory(task.category)}
          </span>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.08em] ${getTierStyle(
              task.tier,
            )}`}
          >
            {formatTier(task.tier)}
          </span>
        </div>

        {/* TASK ICON */}

        <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-black text-emerald-600 transition duration-300 group-hover:scale-105 group-hover:bg-emerald-100">
          ✓
        </div>

        {/* TITLE */}

        <h3 className="mt-4 break-words text-lg font-black tracking-[-0.025em] text-[#12372a]">
          {task.title}
        </h3>

        {/* DESCRIPTION */}

        <p className="mt-2 line-clamp-3 break-words text-xs leading-5 text-gray-500">
          {task.description}
        </p>

        {/* REWARD */}

        <div className="mt-5 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.14em] text-emerald-700/60">
                You can earn
              </p>

              <p className="mt-1 truncate text-2xl font-black tracking-[-0.04em] text-[#12372a]">
                {formatNaira(task.reward)}
              </p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
              ₦
            </div>
          </div>
        </div>

        {/* META */}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="min-w-0 rounded-xl border border-gray-100 bg-gray-50 p-3">
            <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400">
              Completion time
            </p>

            <p className="mt-1 truncate text-xs font-black text-gray-700">
              {formatMinutes(task.claim_duration_minutes)}
            </p>
          </div>

          <div className="min-w-0 rounded-xl border border-gray-100 bg-gray-50 p-3">
            <p className="text-[9px] font-bold uppercase tracking-wide text-gray-400">
              Verification
            </p>

            <p className="mt-1 truncate text-xs font-black text-gray-700">
              {getVerificationLabel(task.verification_type)}
            </p>
          </div>
        </div>

        {/* AVAILABILITY */}

        {task.max_completions !== null && (
          <div className="mt-5">
            <div className="flex items-center justify-between gap-3 text-[9px]">
              <span className="font-bold text-gray-400">
                Task availability
              </span>

              <span className="font-black text-gray-700">
                {task.completion_count}/{task.max_completions}
              </span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${completionPercentage}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* PROOF */}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {task.proof_required && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[9px] font-black text-emerald-700">
              <span>✓</span>
              Proof required
            </span>
          )}

          {task.allow_repeat && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1.5 text-[9px] font-black text-violet-700">
              Repeatable
            </span>
          )}
        </div>

        {/* CLAIM */}

        <div className="mt-auto pt-6">
          <button
            type="button"
            disabled={claiming || isFull}
            onClick={() => onClaim(task.id)}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
          >
            {claiming ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Claiming task...
              </>
            ) : isFull ? (
              "Task no longer available"
            ) : (
              <>
                Claim task
                <span className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function TaskSkeleton() {
  return (
    <div className="overflow-hidden rounded-[26px] border border-gray-200 bg-white">
      <div className="h-1.5 animate-pulse bg-gray-100" />

      <div className="p-5 sm:p-6">
        <div className="animate-pulse">
          <div className="flex justify-between">
            <div className="h-7 w-24 rounded-full bg-gray-100" />
            <div className="h-7 w-16 rounded-full bg-gray-100" />
          </div>

          <div className="mt-5 h-12 w-12 rounded-2xl bg-gray-100" />

          <div className="mt-4 h-5 w-3/4 rounded bg-gray-100" />

          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-gray-100" />
            <div className="h-3 w-5/6 rounded bg-gray-100" />
            <div className="h-3 w-2/3 rounded bg-gray-100" />
          </div>

          <div className="mt-5 h-20 rounded-2xl bg-gray-100" />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="h-16 rounded-xl bg-gray-100" />
            <div className="h-16 rounded-xl bg-gray-100" />
          </div>

          <div className="mt-6 h-12 rounded-xl bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

function MarketplaceStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-700/60">
        {label}
      </p>

      <p className="mt-1 text-xl font-black tracking-[-0.03em] text-[#12372a]">
        {value}
      </p>
    </div>
  );
}

function ClosedMarketplaceCard({
  marketplace,
}: {
  marketplace: TaskMarketplace;
}) {
  return (
    <section className="mt-5 overflow-hidden rounded-[26px] border border-amber-200 bg-white shadow-[0_10px_35px_rgba(120,80,0,0.05)]">
      <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-amber-100 text-2xl">
            ⏱
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />

              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-700">
                Marketplace closed
              </p>
            </div>

            <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-amber-950 sm:text-2xl">
              Tasks are currently closed
            </h2>

            <p className="mt-2 max-w-2xl text-xs leading-6 text-amber-900/65">
              The PayNova Task Marketplace is available
              every day from{" "}
              <span className="font-black text-amber-900">
                9:00 AM to 6:00 PM
              </span>{" "}
              Nigeria time.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-100 bg-white/80 p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
              Opens
            </p>

            <p className="mt-1 text-lg font-black text-[#12372a]">
              9:00 AM
            </p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-white/80 p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
              Closes
            </p>

            <p className="mt-1 text-lg font-black text-[#12372a]">
              6:00 PM
            </p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-white/80 p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
              Nigeria time
            </p>

            <p className="mt-1 text-lg font-black text-[#12372a]">
              {marketplace.current_time}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-amber-100 bg-amber-50/80 p-4">
          <p className="text-xs font-black text-amber-900">
            Come back tomorrow by 9:00 AM.
          </p>

          <p className="mt-1 text-[10px] leading-5 text-amber-900/60">
            New task opportunities will become available
            when the marketplace opens again.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function TasksPage() {
  const [marketplace, setMarketplace] =
    useState<TaskMarketplace | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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

      const claim = await claimTask(taskId);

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

    return ["All", ...unique];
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
        task.category === selectedCategory,
    );
  }, [marketplace, selectedCategory]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f7faf8] text-[#102a20]">
      <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-5 sm:py-8 lg:px-8 lg:py-10">
        {/* HEADER */}

        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-700">
                PayNova Task Wallet
              </p>
            </div>

            <h1 className="mt-2 break-words text-3xl font-black tracking-[-0.05em] text-[#12372a] sm:text-4xl lg:text-5xl">
              Earn by completing tasks
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
              Discover available tasks, complete them,
              submit the required proof and earn rewards
              directly through your PayNova wallet.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-[10px] font-black text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Task hours: 9:00 AM – 6:00 PM Nigeria time
            </div>
          </div>

          <Link
            href="/tasks/history"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-xs font-black text-gray-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 active:scale-[0.98] sm:w-auto"
          >
            View task history
            <span className="ml-2">→</span>
          </Link>
        </header>

        {/* ALERTS */}

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="break-words">
              {error}
            </span>

            <button
              type="button"
              onClick={loadTasks}
              className="min-h-10 shrink-0 rounded-xl bg-white px-4 py-2 text-xs font-black text-red-700 shadow-sm transition hover:bg-red-50"
            >
              Retry
            </button>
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

        {/* LOADING MARKETPLACE */}

        {loading && (
          <section className="mt-7 overflow-hidden rounded-[28px] border border-gray-200 bg-white">
            <div className="animate-pulse p-6 sm:p-8">
              <div className="h-3 w-32 rounded bg-gray-100" />

              <div className="mt-5 h-8 w-72 max-w-full rounded bg-gray-100" />

              <div className="mt-3 h-4 w-full max-w-xl rounded bg-gray-100" />

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="h-20 rounded-2xl bg-gray-100" />
                <div className="h-20 rounded-2xl bg-gray-100" />
                <div className="h-20 rounded-2xl bg-gray-100" />
              </div>
            </div>
          </section>
        )}

        {/* MARKETPLACE STATUS */}

        {!loading && marketplace && marketplace.is_open && (
          <section className="mt-7 overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-[0_12px_40px_rgba(16,24,40,0.05)]">
            <div className="grid lg:grid-cols-[1.4fr_0.6fr]">
              <div className="min-w-0 p-6 sm:p-8">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_5px_rgba(16,185,129,0.08)]" />

                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-700">
                    Marketplace open
                  </p>
                </div>

                <h2 className="mt-4 break-words text-2xl font-black tracking-[-0.04em] text-[#12372a] sm:text-3xl">
                  Tasks are available
                </h2>

                <p className="mt-2 max-w-xl break-words text-xs leading-5 text-gray-500">
                  Complete available tasks between{" "}
                  <span className="font-black text-gray-700">
                    9:00 AM and 6:00 PM
                  </span>{" "}
                  Nigeria time. Rewards are credited after
                  successful verification.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <MarketplaceStat
                    label="Completed today"
                    value={marketplace.completed_today}
                  />

                  <MarketplaceStat
                    label="Daily limit"
                    value={marketplace.daily_limit}
                  />

                  <MarketplaceStat
                    label="Available tasks"
                    value={marketplace.tasks.length}
                  />
                </div>
              </div>

              <div className="flex items-center justify-center border-t border-gray-100 bg-[#f5fbf7] p-7 lg:border-l lg:border-t-0">
                <div className="w-full text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-emerald-100 text-3xl font-black text-emerald-600">
                    ✓
                  </div>

                  <p className="mt-5 text-4xl font-black tracking-[-0.05em] text-[#12372a]">
                    {marketplace.tasks.length}
                  </p>

                  <p className="mt-1 text-xs font-bold text-gray-400">
                    tasks available right now
                  </p>

                  <div className="mx-auto mt-5 h-2 max-w-[180px] overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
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

                  <p className="mt-3 text-[10px] font-bold text-gray-400">
                    Nigeria time:{" "}
                    <span className="text-gray-600">
                      {marketplace.current_time}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CLOSED MARKETPLACE */}

        {!loading &&
          marketplace &&
          !marketplace.is_open && (
            <ClosedMarketplaceCard
              marketplace={marketplace}
            />
          )}

        {/* FILTERS */}

        {!loading &&
          marketplace &&
          marketplace.is_open &&
          marketplace.tasks.length > 0 && (
            <section className="mt-7">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                    Browse tasks
                  </p>

                  <h2 className="mt-1 text-lg font-black text-[#12372a]">
                    Find an opportunity
                  </h2>
                </div>

                <span className="shrink-0 text-xs font-bold text-gray-400">
                  {filteredTasks.length}{" "}
                  {filteredTasks.length === 1
                    ? "task"
                    : "tasks"}
                </span>
              </div>

              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(category)
                    }
                    className={`min-h-10 shrink-0 whitespace-nowrap rounded-xl px-4 py-2.5 text-[10px] font-black transition active:scale-[0.97] ${
                      selectedCategory === category
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/15"
                        : "border border-gray-200 bg-white text-gray-500 hover:border-emerald-200 hover:text-emerald-700"
                    }`}
                  >
                    {category === "All"
                      ? "All tasks"
                      : formatCategory(category)}
                  </button>
                ))}
              </div>
            </section>
          )}

        {/* TASK GRID */}

        <section className="mt-5">
          {loading ? (
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <TaskSkeleton key={item} />
              ))}
            </div>
          ) : !marketplace ? (
            <div className="rounded-[26px] border border-dashed border-gray-300 bg-white px-5 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl font-black text-red-500">
                !
              </div>

              <h2 className="mt-5 text-lg font-black text-[#12372a]">
                Unable to load tasks
              </h2>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-gray-400">
                We couldn't load the Task Marketplace.
                Please try again.
              </p>

              <button
                type="button"
                onClick={loadTasks}
                className="mt-5 min-h-11 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-md shadow-emerald-600/15 transition hover:bg-emerald-700"
              >
                Try again
              </button>
            </div>
          ) : !marketplace.is_open ? (
            <div className="rounded-[26px] border border-dashed border-amber-200 bg-white px-5 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                ⏱
              </div>

              <h2 className="mt-5 text-lg font-black text-[#12372a]">
                No tasks are available right now
              </h2>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-gray-400">
                The Task Marketplace is closed for now.
                Come back tomorrow by{" "}
                <span className="font-black text-gray-600">
                  9:00 AM
                </span>{" "}
                to find new earning opportunities.
              </p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-gray-300 bg-white px-5 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-2xl font-black text-emerald-500">
                ✓
              </div>

              <h2 className="mt-5 text-lg font-black text-[#12372a]">
                No tasks in this category
              </h2>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-gray-400">
                There are currently no available tasks
                matching your selected category.
              </p>

              {selectedCategory !== "All" && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCategory("All")
                  }
                  className="mt-5 min-h-11 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-md shadow-emerald-600/15 transition hover:bg-emerald-700"
                >
                  View all tasks
                </button>
              )}
            </div>
          ) : (
            <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  claiming={
                    claimingTaskId === task.id
                  }
                  onClaim={handleClaim}
                />
              ))}
            </div>
          )}
        </section>

        {/* FOOTER INFORMATION */}

        {!loading &&
          marketplace &&
          marketplace.is_open &&
          filteredTasks.length > 0 && (
            <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-2 text-[10px] text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                <p>
                  Showing{" "}
                  <span className="font-black text-gray-700">
                    {filteredTasks.length}
                  </span>{" "}
                  available{" "}
                  {filteredTasks.length === 1
                    ? "task"
                    : "tasks"}
                </p>

                <p className="leading-5">
                  Task marketplace hours:{" "}
                  <span className="font-black text-gray-600">
                    9:00 AM – 6:00 PM
                  </span>{" "}
                  Nigeria time.
                </p>
              </div>
            </section>
          )}
      </div>
    </main>
  );
}