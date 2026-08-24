"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  claimTask,
  getTasks,
  type Task,
  type TaskMarketplace,
} from "@/lib/api";

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(
  value: string | number,
): string {
  const amount =
    typeof value === "number"
      ? value
      : Number(value);

  return new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(
    Number.isFinite(amount)
      ? amount
      : 0,
  );
}

function formatCategory(
  category: string,
): string {
  return category
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase(),
    );
}

function formatMinutes(
  minutes: number,
): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours =
    Math.floor(minutes / 60);

  const remaining =
    minutes % 60;

  return remaining === 0
    ? `${hours} hr`
    : `${hours} hr ${remaining} min`;
}

function getCategoryIcon(
  category: string,
): string {
  const normalized =
    category.toLowerCase();

  if (
    normalized.includes(
      "telegram",
    )
  ) {
    return "✈";
  }

  if (
    normalized.includes(
      "whatsapp",
    )
  ) {
    return "◉";
  }

  if (
    normalized.includes(
      "social",
    )
  ) {
    return "◎";
  }

  if (
    normalized.includes(
      "survey",
    )
  ) {
    return "☷";
  }

  if (
    normalized.includes("app")
  ) {
    return "▣";
  }

  return "✓";
}

function getCategoryStyle(
  category: string,
): string {
  const normalized =
    category.toLowerCase();

  if (
    normalized.includes(
      "telegram",
    )
  ) {
    return "bg-[#eaf3fb] text-[#3176b5] border-[#d7e8f5]";
  }

  if (
    normalized.includes(
      "whatsapp",
    )
  ) {
    return "bg-[#e9f5ef] text-[#31805a] border-[#d7ebe0]";
  }

  if (
    normalized.includes(
      "social",
    )
  ) {
    return "bg-[#f0edfb] text-[#705fb0] border-[#e1dcf1]";
  }

  if (
    normalized.includes(
      "survey",
    )
  ) {
    return "bg-[#fff4e6] text-[#aa681d] border-[#f4e2ca]";
  }

  return "bg-[#f1f4f7] text-[#718296] border-[#e1e6eb]";
}

function getTierStyle(
  tier: string,
): string {
  const normalized =
    tier.toLowerCase();

  if (
    normalized.includes(
      "premium",
    )
  ) {
    return "bg-[#fff4e6] text-[#aa681d] border-[#f4e2ca]";
  }

  if (
    normalized.includes("pro")
  ) {
    return "bg-[#f0edfb] text-[#705fb0] border-[#e1dcf1]";
  }

  return "bg-[#f1f4f7] text-[#718296] border-[#e1e6eb]";
}

/* ============================================================
   TASK CARD
============================================================ */

function TaskCard({
  task,
  claiming,
  onClaim,
}: {
  task: Task;
  claiming: boolean;
  onClaim: (
    id: number,
  ) => void;
}) {
  const isFull =
    task.max_completions !==
      null &&
    task.completion_count >=
      task.max_completions;

  const progress =
    task.max_completions &&
    task.max_completions > 0
      ? Math.min(
          (task.completion_count /
            task.max_completions) *
            100,
          100,
        )
      : 0;

  return (
    <article className="group overflow-hidden rounded-[22px] border border-[#dfe5eb] bg-white shadow-[0_6px_24px_rgba(15,35,58,.045)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="h-1 bg-[#285b8f]" />

      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <span
            className={`rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.11em] ${getCategoryStyle(
              task.category,
            )}`}
          >
            {formatCategory(
              task.category,
            )}
          </span>

          <span
            className={`rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${getTierStyle(
              task.tier,
            )}`}
          >
            {formatCategory(
              task.tier,
            )}
          </span>
        </div>

        <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf3fb] text-base font-black text-[#285b8f]">
          {getCategoryIcon(
            task.category,
          )}
        </div>

        <h3 className="mt-4 line-clamp-2 min-h-[42px] text-[16px] font-black tracking-[-0.03em] text-[#0b1f3a]">
          {task.title}
        </h3>

        <p className="mt-2 line-clamp-3 min-h-[55px] text-[10px] leading-5 text-[#8795a4]">
          {task.description}
        </p>

        <div className="mt-4 rounded-[18px] border border-[#dfe8f1] bg-[#f5f9fc] p-3.5">
          <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#7890aa]">
            Reward
          </p>

          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-[21px] font-black tracking-[-0.04em] text-[#0b1f3a]">
              {formatNaira(
                task.reward,
              )}
            </p>

            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[11px] font-black text-[#285b8f] shadow-sm">
              ₦
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-[15px] border border-[#edf0f3] bg-[#f8fafc] p-3">
            <p className="text-[7px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
              Time
            </p>

            <p className="mt-1 text-[10px] font-black text-[#42566c]">
              {formatMinutes(
                task.claim_duration_minutes,
              )}
            </p>
          </div>

          <div className="rounded-[15px] border border-[#edf0f3] bg-[#f8fafc] p-3">
            <p className="text-[7px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
              Verification
            </p>

            <p className="mt-1 truncate text-[10px] font-black text-[#42566c]">
              {formatCategory(
                task.verification_type,
              )}
            </p>
          </div>
        </div>

        {task.max_completions !==
          null && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-[8px]">
              <span className="font-bold text-[#9aa6b2]">
                Availability
              </span>

              <span className="font-black text-[#667789]">
                {task.completion_count}/
                {task.max_completions}
              </span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#edf1f5]">
              <div
                className="h-full rounded-full bg-[#285b8f] transition-all duration-500"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {task.proof_required && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1.5 text-[8px] font-black text-emerald-700">
              ✓ Proof required
            </span>
          )}

          {task.allow_repeat && (
            <span className="rounded-full bg-[#f0edfb] px-2.5 py-1.5 text-[8px] font-black text-[#705fb0]">
              Repeatable
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={
            claiming || isFull
          }
          onClick={() =>
            onClaim(task.id)
          }
          className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-[16px] bg-[#0b1f3a] px-4 py-3 text-[10px] font-black text-white shadow-[0_8px_20px_rgba(11,31,58,.12)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#eef1f4] disabled:text-[#a1abb5] disabled:shadow-none"
        >
          {claiming ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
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

/* ============================================================
   TASK SKELETON
============================================================ */

function TaskSkeleton() {
  return (
    <div className="rounded-[22px] border border-[#dfe5eb] bg-white p-5 shadow-sm">
      <div className="animate-pulse">
        <div className="flex justify-between">
          <div className="h-6 w-24 rounded-full bg-[#edf1f5]" />

          <div className="h-6 w-16 rounded-full bg-[#edf1f5]" />
        </div>

        <div className="mt-5 h-11 w-11 rounded-xl bg-[#edf1f5]" />

        <div className="mt-4 h-4 w-3/4 rounded bg-[#edf1f5]" />

        <div className="mt-3 space-y-2">
          <div className="h-2.5 rounded bg-[#f1f3f6]" />
          <div className="h-2.5 w-5/6 rounded bg-[#f1f3f6]" />
          <div className="h-2.5 w-2/3 rounded bg-[#f1f3f6]" />
        </div>

        <div className="mt-5 h-20 rounded-[18px] bg-[#edf1f5]" />

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="h-16 rounded-[15px] bg-[#edf1f5]" />
          <div className="h-16 rounded-[15px] bg-[#edf1f5]" />
        </div>

        <div className="mt-5 h-11 rounded-[16px] bg-[#edf1f5]" />
      </div>
    </div>
  );
}

/* ============================================================
   NOTICE
============================================================ */

function TaskNotice({
  type,
  message,
  onRetry,
}: {
  type: "error" | "success";
  message: string;
  onRetry?: () => void;
}) {
  const error =
    type === "error";

  return (
    <div
      role={
        error
          ? "alert"
          : "status"
      }
      className={`rounded-[20px] border p-4 ${
        error
          ? "border-red-200 bg-red-50"
          : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
            error
              ? "bg-red-100 text-red-600"
              : "bg-emerald-100 text-emerald-600"
          }`}
        >
          {error
            ? "!"
            : "✓"}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={`text-xs font-black ${
              error
                ? "text-red-800"
                : "text-emerald-800"
            }`}
          >
            {error
              ? "Task marketplace unavailable"
              : "Task claimed successfully"}
          </p>

          <p
            className={`mt-1 break-words text-[10px] leading-5 ${
              error
                ? "text-red-600"
                : "text-emerald-700"
            }`}
          >
            {message}
          </p>
        </div>

        {error &&
          onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl border border-red-200 bg-white px-3 py-2 text-[9px] font-black text-red-700"
            >
              Retry
            </button>
          )}
      </div>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function TasksPage() {
  const [marketplace, setMarketplace] =
    useState<TaskMarketplace | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [
    claimingTaskId,
    setClaimingTaskId,
  ] = useState<number | null>(
    null,
  );

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("All");

  /* ==========================================================
     LOAD TASKS
  ========================================================== */

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const data =
        await getTasks();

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

  /* ==========================================================
     CLAIM
  ========================================================== */

  async function handleClaim(
    taskId: number,
  ) {
    setError("");
    setSuccess("");

    try {
      setClaimingTaskId(
        taskId,
      );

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
      setClaimingTaskId(
        null,
      );
    }
  }

  /* ==========================================================
     CATEGORIES
  ========================================================== */

  const categories =
    useMemo(() => {
      if (!marketplace) {
        return ["All"];
      }

      return [
        "All",
        ...Array.from(
          new Set(
            marketplace.tasks.map(
              (task) =>
                task.category,
            ),
          ),
        ),
      ];
    }, [marketplace]);

  const filteredTasks =
    useMemo(() => {
      if (!marketplace) {
        return [];
      }

      if (
        selectedCategory ===
        "All"
      ) {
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

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px]">
        <div className="px-4 pb-8 pt-5 sm:px-5">
          {/* ==================================================
              INTRO
          ================================================== */}

          <header className="mb-6">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#285b8f]" />

              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
                PayNova Task Wallet
              </p>
            </div>

            <h1 className="mt-2 text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a]">
              Turn your time into earnings.
            </h1>

            <p className="mt-1.5 max-w-[500px] text-[11px] leading-5 text-[#8795a4]">
              Complete verified tasks, submit proof when
              required and receive your rewards through your
              PayNova wallet.
            </p>

            <Link
              href="/tasks/history"
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-white px-4 text-[9px] font-black text-[#285b8f] shadow-sm"
            >
              Task history
              <span className="ml-2">
                →
              </span>
            </Link>
          </header>

          {/* ==================================================
              ALERTS
          ================================================== */}

          {error && (
            <div className="mb-4">
              <TaskNotice
                type="error"
                message={error}
                onRetry={() =>
                  void loadTasks()
                }
              />
            </div>
          )}

          {success && (
            <div className="mb-4">
              <TaskNotice
                type="success"
                message={
                  success
                }
              />
            </div>
          )}

          {/* ==================================================
              MARKETPLACE
          ================================================== */}

          {loading ? (
            <section className="rounded-[28px] border border-[#dfe5eb] bg-white p-5 shadow-sm sm:p-6">
              <div className="animate-pulse">
                <div className="h-3 w-32 rounded bg-[#edf1f5]" />

                <div className="mt-4 h-7 w-72 max-w-full rounded bg-[#edf1f5]" />

                <div className="mt-3 h-3 w-full max-w-xl rounded bg-[#f1f3f6]" />

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="h-20 rounded-[18px] bg-[#f1f4f7]" />
                  <div className="h-20 rounded-[18px] bg-[#f1f4f7]" />
                  <div className="h-20 rounded-[18px] bg-[#f1f4f7]" />
                </div>
              </div>
            </section>
          ) : marketplace ? (
            <>
              {/* =================================================
                  MARKETPLACE SUMMARY
              ================================================= */}

              <section className="rounded-[28px] border border-[#dfe5eb] bg-white p-5 shadow-[0_8px_28px_rgba(15,35,58,.045)] sm:p-6">
                <div className="flex flex-col gap-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          marketplace.is_open
                            ? "bg-emerald-500"
                            : "bg-amber-500"
                        }`}
                      />

                      <p
                        className={`text-[9px] font-black uppercase tracking-[0.15em] ${
                          marketplace.is_open
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        {marketplace.is_open
                          ? "Marketplace open"
                          : "Marketplace closed"}
                      </p>
                    </div>

                    <h2 className="mt-2 text-[20px] font-black tracking-[-0.04em] text-[#0b1f3a]">
                      {marketplace.is_open
                        ? "Your next earning opportunity is here."
                        : "Task marketplace is closed."}
                    </h2>

                    <p className="mt-1.5 max-w-[500px] text-[10px] leading-5 text-[#8795a4]">
                      {marketplace.is_open
                        ? "Browse verified opportunities and choose a task that matches your available time."
                        : "Come back when the marketplace opens to access new earning opportunities."}
                    </p>
                  </div>

                  <div className="rounded-[20px] bg-[#f8fafc] p-4">
                    <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9aa6b2]">
                      Nigeria time
                    </p>

                    <p className="mt-1 text-2xl font-black tracking-[-0.04em] text-[#0b1f3a]">
                      {
                        marketplace.current_time
                      }
                    </p>

                    <p className="mt-1 text-[9px] text-[#9aa6b2]">
                      9:00 AM — 6:00 PM
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-[18px] border border-[#edf0f3] bg-[#f8fafc] p-3">
                    <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#9aa6b2]">
                      Available tasks
                    </p>

                    <p className="mt-2 text-xl font-black text-[#0b1f3a]">
                      {
                        marketplace.tasks
                          .length
                      }
                    </p>
                  </div>

                  <div className="rounded-[18px] border border-[#edf0f3] bg-[#f8fafc] p-3">
                    <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#9aa6b2]">
                      Completed today
                    </p>

                    <p className="mt-2 text-xl font-black text-[#0b1f3a]">
                      {
                        marketplace.completed_today
                      }
                    </p>
                  </div>

                  <div className="rounded-[18px] border border-[#edf0f3] bg-[#f8fafc] p-3">
                    <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#9aa6b2]">
                      Daily limit
                    </p>

                    <p className="mt-2 text-xl font-black text-[#0b1f3a]">
                      {
                        marketplace.daily_limit
                      }
                    </p>
                  </div>
                </div>
              </section>

              {/* =================================================
                  OPEN MARKETPLACE
              ================================================= */}

              {marketplace.is_open &&
                marketplace.tasks
                  .length > 0 && (
                  <>
                    <section className="mt-7">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
                            Discover tasks
                          </p>

                          <h2 className="mt-1 text-[19px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                            Available opportunities
                          </h2>
                        </div>

                        <span className="text-[9px] font-bold text-[#9aa6b2]">
                          {
                            filteredTasks.length
                          }{" "}
                          {filteredTasks.length ===
                          1
                            ? "opportunity"
                            : "opportunities"}
                        </span>
                      </div>

                      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
                        {categories.map(
                          (
                            category,
                          ) => (
                            <button
                              key={
                                category
                              }
                              type="button"
                              onClick={() =>
                                setSelectedCategory(
                                  category,
                                )
                              }
                              className={`min-h-10 shrink-0 rounded-xl px-4 py-2.5 text-[9px] font-black transition ${
                                selectedCategory ===
                                category
                                  ? "bg-[#0b1f3a] text-white shadow-sm"
                                  : "border border-[#dfe5eb] bg-white text-[#718296]"
                              }`}
                            >
                              {category ===
                              "All"
                                ? "All tasks"
                                : formatCategory(
                                    category,
                                  )}
                            </button>
                          ),
                        )}
                      </div>
                    </section>

                    <section className="mt-4">
                      {filteredTasks.length ===
                      0 ? (
                        <div className="rounded-[24px] border border-dashed border-[#dfe5eb] bg-white px-5 py-14 text-center shadow-sm">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#eaf3fb] text-lg text-[#285b8f]">
                            ✓
                          </div>

                          <h3 className="mt-4 text-[15px] font-black text-[#243a50]">
                            No tasks in this category
                          </h3>

                          <p className="mt-2 text-[10px] leading-5 text-[#9aa6b2]">
                            Try another category to discover more
                            opportunities.
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCategory(
                                "All",
                              )
                            }
                            className="mt-5 rounded-xl bg-[#0b1f3a] px-5 py-3 text-[9px] font-black text-white"
                          >
                            View all tasks
                          </button>
                        </div>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {filteredTasks.map(
                            (task) => (
                              <TaskCard
                                key={
                                  task.id
                                }
                                task={
                                  task
                                }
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
                    </section>
                  </>
                )}

              {/* =================================================
                  CLOSED
              ================================================= */}

              {!marketplace.is_open && (
                <section className="mt-5 rounded-[24px] border border-amber-200 bg-amber-50 p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-amber-100 text-xl text-amber-700">
                      ◷
                    </div>

                    <h3 className="mt-4 text-[16px] font-black text-amber-900">
                      Come back during task hours
                    </h3>

                    <p className="mt-2 max-w-md text-[10px] leading-5 text-amber-800/65">
                      The Task Marketplace opens every day from
                      9:00 AM to 6:00 PM Nigeria time.
                    </p>

                    <div className="mt-5 rounded-xl border border-amber-200 bg-white px-5 py-3 text-[9px] font-black text-amber-800">
                      Next opening:{" "}
                      <span className="text-amber-700">
                        9:00 AM
                      </span>
                    </div>
                  </div>
                </section>
              )}
            </>
          ) : (
            <div className="rounded-[24px] border border-dashed border-[#dfe5eb] bg-white px-5 py-14 text-center shadow-sm">
              <h2 className="text-[16px] font-black text-[#243a50]">
                Unable to load Task Wallet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-[10px] leading-5 text-[#9aa6b2]">
                We couldn't retrieve the marketplace right now.
                Please try again.
              </p>

              <button
                type="button"
                onClick={() =>
                  void loadTasks()
                }
                className="mt-5 rounded-xl bg-[#0b1f3a] px-5 py-3 text-[9px] font-black text-white"
              >
                Try again
              </button>
            </div>
          )}

          <div className="h-2" />
        </div>
      </div>
    </main>
  );
}