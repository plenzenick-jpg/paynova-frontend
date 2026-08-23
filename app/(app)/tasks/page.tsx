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
  const amount = typeof value === "number" ? value : Number(value);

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

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return remaining === 0
    ? `${hours} hr`
    : `${hours} hr ${remaining} min`;
}

function getCategoryIcon(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("telegram")) return "✈";
  if (normalized.includes("whatsapp")) return "◉";
  if (normalized.includes("social")) return "◎";
  if (normalized.includes("survey")) return "☷";
  if (normalized.includes("app")) return "▣";

  return "✓";
}

function getCategoryStyle(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("telegram")) {
    return "bg-sky-500/10 text-sky-300 border-sky-400/15";
  }

  if (normalized.includes("whatsapp")) {
    return "bg-emerald-500/10 text-emerald-300 border-emerald-400/15";
  }

  if (normalized.includes("social")) {
    return "bg-violet-500/10 text-violet-300 border-violet-400/15";
  }

  if (normalized.includes("survey")) {
    return "bg-amber-500/10 text-amber-300 border-amber-400/15";
  }

  return "bg-white/[0.05] text-white/60 border-white/[0.08]";
}

function getTierStyle(tier: string) {
  const normalized = tier.toLowerCase();

  if (normalized.includes("premium")) {
    return "bg-amber-500/10 text-amber-300 border-amber-400/15";
  }

  if (normalized.includes("pro")) {
    return "bg-violet-500/10 text-violet-300 border-violet-400/15";
  }

  return "bg-white/[0.05] text-white/50 border-white/[0.08]";
}

function TaskCard({
  task,
  claiming,
  onClaim,
}: {
  task: Task;
  claiming: boolean;
  onClaim: (id: number) => void;
}) {
  const isFull =
    task.max_completions !== null &&
    task.completion_count >= task.max_completions;

  const progress =
    task.max_completions && task.max_completions > 0
      ? Math.min(
          (task.completion_count / task.max_completions) * 100,
          100,
        )
      : 0;

  return (
    <article className="group relative overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#11151d] shadow-[0_20px_70px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:border-violet-400/20 hover:bg-[#131821]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent opacity-70" />

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span
            className={`rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] ${getCategoryStyle(
              task.category,
            )}`}
          >
            {formatCategory(task.category)}
          </span>

          <span
            className={`rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${getTierStyle(
              task.tier,
            )}`}
          >
            {formatCategory(task.tier)}
          </span>
        </div>

        <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/10 bg-violet-500/10 text-lg text-violet-300">
          {getCategoryIcon(task.category)}
        </div>

        <h3 className="mt-5 line-clamp-2 min-h-[48px] text-lg font-black tracking-[-0.03em] text-white">
          {task.title}
        </h3>

        <p className="mt-2 line-clamp-3 min-h-[60px] text-xs leading-5 text-white/40">
          {task.description}
        </p>

        <div className="mt-5 rounded-2xl border border-violet-400/10 bg-gradient-to-br from-violet-500/[0.09] to-blue-500/[0.04] p-4">
          <p className="text-[9px] font-black uppercase tracking-[0.15em] text-violet-300/60">
            Reward
          </p>

          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-2xl font-black tracking-[-0.04em] text-white">
              {formatNaira(task.reward)}
            </p>

            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-sm font-black text-violet-300">
              ₦
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
              Time
            </p>

            <p className="mt-1 truncate text-xs font-black text-white/70">
              {formatMinutes(task.claim_duration_minutes)}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
              Verification
            </p>

            <p className="mt-1 truncate text-xs font-black text-white/70">
              {formatCategory(task.verification_type)}
            </p>
          </div>
        </div>

        {task.max_completions !== null && (
          <div className="mt-5">
            <div className="flex items-center justify-between text-[9px]">
              <span className="font-bold text-white/25">
                Availability
              </span>

              <span className="font-black text-white/55">
                {task.completion_count}/{task.max_completions}
              </span>
            </div>

            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-violet-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {task.proof_required && (
            <span className="rounded-full border border-emerald-400/10 bg-emerald-500/[0.07] px-2.5 py-1.5 text-[9px] font-black text-emerald-300">
              ✓ Proof required
            </span>
          )}

          {task.allow_repeat && (
            <span className="rounded-full border border-violet-400/10 bg-violet-500/[0.07] px-2.5 py-1.5 text-[9px] font-black text-violet-300">
              Repeatable
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={claiming || isFull}
          onClick={() => onClaim(task.id)}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-black text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/[0.07] disabled:text-white/25 disabled:shadow-none"
        >
          {claiming ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              Claiming...
            </>
          ) : isFull ? (
            "Task unavailable"
          ) : (
            <>
              Claim task
              <span>→</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

function TaskSkeleton() {
  return (
    <div className="rounded-[26px] border border-white/[0.06] bg-[#11151d] p-5 sm:p-6">
      <div className="animate-pulse">
        <div className="flex justify-between">
          <div className="h-7 w-24 rounded-full bg-white/[0.05]" />
          <div className="h-7 w-16 rounded-full bg-white/[0.05]" />
        </div>

        <div className="mt-6 h-12 w-12 rounded-2xl bg-white/[0.05]" />

        <div className="mt-5 h-5 w-3/4 rounded bg-white/[0.05]" />

        <div className="mt-3 space-y-2">
          <div className="h-3 rounded bg-white/[0.04]" />
          <div className="h-3 w-5/6 rounded bg-white/[0.04]" />
          <div className="h-3 w-2/3 rounded bg-white/[0.04]" />
        </div>

        <div className="mt-5 h-20 rounded-2xl bg-white/[0.05]" />

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="h-16 rounded-xl bg-white/[0.04]" />
          <div className="h-16 rounded-xl bg-white/[0.04]" />
        </div>

        <div className="mt-6 h-12 rounded-xl bg-white/[0.05]" />
      </div>
    </div>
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
          : "Unable to load the task marketplace.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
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
    if (!marketplace) return ["All"];

    return [
      "All",
      ...Array.from(
        new Set(
          marketplace.tasks.map(
            (task) => task.category,
          ),
        ),
      ),
    ];
  }, [marketplace]);

  const filteredTasks = useMemo(() => {
    if (!marketplace) return [];

    if (selectedCategory === "All") {
      return marketplace.tasks;
    }

    return marketplace.tasks.filter(
      (task) =>
        task.category === selectedCategory,
    );
  }, [marketplace, selectedCategory]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b10] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[10%] top-[-10%] h-[420px] w-[420px] rounded-full bg-violet-600/[0.07] blur-[120px]" />
        <div className="absolute right-[-10%] top-[25%] h-[360px] w-[360px] rounded-full bg-blue-500/[0.05] blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.8)]" />

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300/70">
                PayNova Task Wallet
              </p>
            </div>

            <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-5xl">
              Turn your time into
              <span className="bg-gradient-to-r from-violet-300 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                {" "}
                earnings.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/40">
              Complete verified tasks, submit proof when
              required and receive your rewards through
              your PayNova wallet.
            </p>
          </div>

          <Link
            href="/tasks/history"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] px-5 py-3 text-xs font-black text-white/70 transition hover:border-violet-400/20 hover:bg-white/[0.06] hover:text-white"
          >
            Task history
            <span className="ml-2 text-violet-300">→</span>
          </Link>
        </header>

        {error && (
          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-red-400/10 bg-red-500/[0.06] p-4 text-xs font-semibold text-red-300 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void loadTasks()}
              className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-xs font-black text-white transition hover:bg-white/[0.1]"
            >
              Retry
            </button>
          </div>
        )}

        {success && (
          <div className="mt-7 rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-4 text-xs font-semibold text-emerald-300">
            <span className="mr-2">✓</span>
            {success}
          </div>
        )}

        {loading ? (
          <section className="mt-8 rounded-[28px] border border-white/[0.07] bg-[#11151d] p-6 sm:p-8">
            <div className="animate-pulse">
              <div className="h-3 w-32 rounded bg-white/[0.05]" />
              <div className="mt-5 h-8 w-72 max-w-full rounded bg-white/[0.05]" />

              <div className="mt-3 h-4 w-full max-w-xl rounded bg-white/[0.04]" />

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <div className="h-20 rounded-2xl bg-white/[0.04]" />
                <div className="h-20 rounded-2xl bg-white/[0.04]" />
                <div className="h-20 rounded-2xl bg-white/[0.04]" />
              </div>
            </div>
          </section>
        ) : marketplace ? (
          <>
            <section className="mt-8 overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#11151d] shadow-[0_30px_100px_rgba(0,0,0,0.25)]">
              <div className="relative p-6 sm:p-8">
                <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-violet-500/[0.07] blur-[70px]" />

                <div className="relative">
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            marketplace.is_open
                              ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
                              : "bg-amber-400"
                          }`}
                        />

                        <p
                          className={`text-[10px] font-black uppercase tracking-[0.18em] ${
                            marketplace.is_open
                              ? "text-emerald-300"
                              : "text-amber-300"
                          }`}
                        >
                          {marketplace.is_open
                            ? "Marketplace open"
                            : "Marketplace closed"}
                        </p>
                      </div>

                      <h2 className="mt-3 text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl">
                        {marketplace.is_open
                          ? "Your next earning opportunity is here."
                          : "Task marketplace is closed."}
                      </h2>

                      <p className="mt-2 max-w-xl text-xs leading-6 text-white/35">
                        {marketplace.is_open
                          ? "Browse verified opportunities and choose a task that matches your available time."
                          : "Come back when the marketplace opens to access new earning opportunities."}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5 lg:min-w-[230px]">
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                        Nigeria time
                      </p>

                      <p className="mt-1 text-2xl font-black tracking-[-0.04em] text-white">
                        {marketplace.current_time}
                      </p>

                      <p className="mt-1 text-[10px] text-white/30">
                        9:00 AM — 6:00 PM
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                        Available tasks
                      </p>

                      <p className="mt-2 text-2xl font-black text-white">
                        {marketplace.tasks.length}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                        Completed today
                      </p>

                      <p className="mt-2 text-2xl font-black text-white">
                        {marketplace.completed_today}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                        Daily limit
                      </p>

                      <p className="mt-2 text-2xl font-black text-white">
                        {marketplace.daily_limit}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {marketplace.is_open &&
              marketplace.tasks.length > 0 && (
                <>
                  <section className="mt-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/25">
                          Discover tasks
                        </p>

                        <h2 className="mt-1 text-xl font-black tracking-[-0.03em] text-white">
                          Available opportunities
                        </h2>
                      </div>

                      <span className="text-xs font-bold text-white/30">
                        {filteredTasks.length}{" "}
                        {filteredTasks.length === 1
                          ? "opportunity"
                          : "opportunities"}
                      </span>
                    </div>

                    <div className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2">
                      {categories.map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() =>
                            setSelectedCategory(category)
                          }
                          className={`min-h-10 shrink-0 rounded-xl px-4 py-2.5 text-[10px] font-black transition ${
                            selectedCategory === category
                              ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                              : "border border-white/[0.07] bg-white/[0.025] text-white/40 hover:bg-white/[0.05] hover:text-white"
                          }`}
                        >
                          {category === "All"
                            ? "All tasks"
                            : formatCategory(category)}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="mt-5">
                    {filteredTasks.length === 0 ? (
                      <div className="rounded-[26px] border border-dashed border-white/[0.09] bg-[#11151d] px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-xl text-violet-300">
                          ✓
                        </div>

                        <h3 className="mt-5 text-lg font-black text-white">
                          No tasks in this category
                        </h3>

                        <p className="mt-2 text-xs text-white/30">
                          Try another category to discover
                          more opportunities.
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCategory("All")
                          }
                          className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-xs font-black text-white"
                        >
                          View all tasks
                        </button>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                </>
              )}

            {!marketplace.is_open && (
              <section className="mt-8 rounded-[26px] border border-amber-400/10 bg-[#11151d] p-6 sm:p-8">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-2xl text-amber-300">
                    ◷
                  </div>

                  <h3 className="mt-5 text-xl font-black text-white">
                    Come back during task hours
                  </h3>

                  <p className="mt-2 max-w-md text-xs leading-6 text-white/35">
                    The Task Marketplace opens every day
                    from 9:00 AM to 6:00 PM Nigeria time.
                  </p>

                  <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.025] px-5 py-3 text-xs font-black text-white/50">
                    Next opening:{" "}
                    <span className="text-amber-300">
                      9:00 AM
                    </span>
                  </div>
                </div>
              </section>
            )}
          </>
        ) : (
          <div className="mt-8 rounded-[26px] border border-dashed border-white/[0.09] bg-[#11151d] px-5 py-16 text-center">
            <h2 className="text-lg font-black text-white">
              Unable to load Task Wallet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-white/30">
              We couldn't retrieve the marketplace right
              now. Please try again.
            </p>

            <button
              type="button"
              onClick={() => void loadTasks()}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-violet-600/20"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}