"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getTaskHistory,
  type TaskHistoryItem,
  type TaskHistoryResponse,
} from "@/lib/api";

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
    return "—";
  }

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
  return String(status || "Unknown")
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase(),
    );
}

function getStatusStyle(
  status: string,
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
    normalized === "PENDING" ||
    normalized === "SUBMITTED" ||
    normalized === "UNDER_REVIEW"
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

/* ============================================================
   ICON
============================================================ */

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "search"
    | "arrow"
    | "check"
    | "clock"
    | "shield"
    | "wallet";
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
    case "search":
      return (
        <svg {...props}>
          <circle
            cx="11"
            cy="11"
            r="7"
          />
          <path d="m20 20-4-4" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );

    case "check":
      return (
        <svg {...props}>
          <path d="m5 12 4.5 4.5L19 7" />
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

    case "shield":
      return (
        <svg {...props}>
          <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "wallet":
      return (
        <svg {...props}>
          <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
          <path d="M4 8h14a2 2 0 0 1 2 2v3H16a2 2 0 1 0 0 4h4" />
        </svg>
      );

    default:
      return null;
  }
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
   LOADING
============================================================ */

function LoadingSkeleton() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px] px-4 pb-8 pt-5 sm:px-5">
        <div className="animate-pulse">
          <div className="h-2 w-28 rounded-full bg-[#dfe5eb]" />

          <div className="mt-3 h-8 w-52 rounded-xl bg-[#e7ebef]" />

          <div className="mt-3 h-3 w-full max-w-md rounded bg-[#edf0f3]" />

          <div className="mt-5 grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map(
              (item) => (
                <div
                  key={item}
                  className="h-28 rounded-[21px] border border-[#e6eaee] bg-white"
                />
              ),
            )}
          </div>

          <div className="mt-5 rounded-[28px] border border-[#e2e7eb] bg-white p-4 sm:p-5">
            <div className="h-11 rounded-2xl bg-[#f1f4f7]" />

            <div className="mt-4 flex gap-2">
              <div className="h-10 w-16 rounded-xl bg-[#f1f4f7]" />
              <div className="h-10 w-16 rounded-xl bg-[#f1f4f7]" />
            </div>

            <div className="mt-4 space-y-3">
              {[1, 2, 3].map(
                (item) => (
                  <div
                    key={item}
                    className="h-36 rounded-[21px] bg-[#f1f4f7]"
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  onBrowse,
}: {
  onBrowse: () => void;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-[#dfe5eb] bg-[#f8fafc] px-5 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#eaf3fb] text-[#285b8f]">
        <Icon
          name="wallet"
          className="h-6 w-6"
        />
      </div>

      <p className="mt-5 text-[8px] font-black uppercase tracking-[0.18em] text-[#7890aa]">
        Task activity
      </p>

      <h2 className="mt-2 text-[19px] font-black tracking-[-0.04em] text-[#243a50]">
        No task history yet
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-[#9aa6b2]">
        Once you claim tasks, your submissions, verification
        status, completed work, and rewards will appear here.
      </p>

      <button
        type="button"
        onClick={onBrowse}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-[16px] bg-[#0b1f3a] px-5 text-[10px] font-black text-white transition active:scale-[0.99]"
      >
        Browse tasks
        <Icon
          name="arrow"
          className="h-3.5 w-3.5"
        />
      </button>
    </div>
  );
}

/* ============================================================
   HISTORY CARD
============================================================ */

function HistoryCard({
  item,
  onOpen,
}: {
  item: TaskHistoryItem;
  onOpen: () => void;
}) {
  const normalized =
    normalizeStatus(item.status);

  const completed =
    normalized === "COMPLETED" ||
    normalized === "APPROVED" ||
    normalized === "VERIFIED";

  const rejected =
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED";

  return (
    <article className="rounded-[21px] border border-[#dfe5eb] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#f0edfb] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-[#705fb0]">
              {item.category ||
                "Task"}
            </span>

            <StatusBadge
              status={
                item.status
              }
            />
          </div>

          <h3 className="mt-3 line-clamp-2 text-[14px] font-black tracking-tight text-[#243a50] sm:text-[15px]">
            {item.task_title}
          </h3>

          <p className="mt-1 text-[9px] font-bold text-[#9aa6b2]">
            Claim #{item.claim_id}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[7px] font-black uppercase tracking-[0.13em] text-[#9aa6b2]">
            Reward
          </p>

          <p className="mt-1 text-[16px] font-black tracking-tight text-[#0b1f3a]">
            {formatNaira(
              item.reward,
            )}
          </p>

          <p
            className={`mt-1 text-[8px] font-black ${
              item.reward_paid
                ? "text-emerald-700"
                : "text-[#9aa6b2]"
            }`}
          >
            {item.reward_paid
              ? "Reward paid"
              : "Awaiting payment"}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-[16px] bg-[#f8fafc] p-3">
          <p className="text-[7px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
            Claimed
          </p>

          <p className="mt-1 text-[9px] font-black text-[#667789]">
            {formatDate(
              item.claimed_at,
            )}
          </p>
        </div>

        <div className="rounded-[16px] bg-[#f8fafc] p-3">
          <p className="text-[7px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
            Proof
          </p>

          <p className="mt-1 text-[9px] font-black text-[#667789]">
            {item.proof_submitted_at
              ? "Submitted"
              : "Not submitted"}
          </p>
        </div>

        <div className="rounded-[16px] bg-[#f8fafc] p-3">
          <p className="text-[7px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
            Completed
          </p>

          <p className="mt-1 text-[9px] font-black text-[#667789]">
            {item.completed_at
              ? formatDate(
                  item.completed_at,
                )
              : "—"}
          </p>
        </div>
      </div>

      {rejected &&
        item.rejection_reason && (
          <div className="mt-3 rounded-[17px] border border-red-200 bg-red-50 px-3.5 py-3">
            <p className="text-[7px] font-black uppercase tracking-[0.11em] text-red-600">
              Rejection reason
            </p>

            <p className="mt-1 text-[10px] leading-5 text-red-700/70">
              {
                item.rejection_reason
              }
            </p>
          </div>
        )}

      {completed && (
        <div className="mt-3 flex items-center gap-2 rounded-[17px] bg-emerald-50 px-3.5 py-3">
          <Icon
            name="check"
            className="h-3.5 w-3.5 shrink-0 text-emerald-600"
          />

          <span className="text-[9px] font-bold text-emerald-700">
            Task successfully verified.
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={onOpen}
        className="group mt-3 flex min-h-11 w-full items-center justify-between rounded-[16px] bg-[#f1f4f7] px-4 py-3 text-[9px] font-black text-[#667789] transition hover:bg-[#eaf3fb] hover:text-[#285b8f]"
      >
        <span>
          View claim details
        </span>

        <Icon
          name="arrow"
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
        />
      </button>
    </article>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  label,
  value,
  description,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  description: string;
  tone?:
    | "neutral"
    | "green"
    | "amber"
    | "purple";
  icon:
    | "wallet"
    | "check"
    | "clock"
    | "shield";
}) {
  const styles = {
    neutral: {
      icon:
        "bg-[#edf2f8] text-[#285b8f]",
      value:
        "text-[#0b1f3a]",
    },
    green: {
      icon:
        "bg-emerald-50 text-emerald-700",
      value:
        "text-emerald-700",
    },
    amber: {
      icon:
        "bg-amber-50 text-amber-700",
      value:
        "text-amber-700",
    },
    purple: {
      icon:
        "bg-[#f0edfb] text-[#705fb0]",
      value:
        "text-[#705fb0]",
    },
  }[tone];

  return (
    <div className="rounded-[21px] border border-[#dfe5eb] bg-white p-4 shadow-sm sm:p-5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${styles.icon}`}
      >
        <Icon
          name={icon}
          className="h-4 w-4"
        />
      </div>

      <p className="mt-4 text-[8px] font-black uppercase tracking-[0.14em] text-[#9aa6b2]">
        {label}
      </p>

      <p
        className={`mt-2 break-words text-[20px] font-black tracking-tight ${styles.value}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[9px] font-bold text-[#9aa6b2]">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function TaskHistoryPage() {
  const router = useRouter();

  const [history, setHistory] =
    useState<TaskHistoryResponse | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [filter, setFilter] =
    useState("ALL");

  const [search, setSearch] =
    useState("");

  /* ==========================================================
     LOAD
  ========================================================== */

  useEffect(() => {
    let mounted = true;

    async function loadHistory() {
      try {
        setLoading(true);
        setError("");

        const response =
          await getTaskHistory();

        if (!mounted) {
          return;
        }

        setHistory({
          items: Array.isArray(
            response.items,
          )
            ? response.items
            : [],
          total:
            Number(response.total) ||
            0,
        });
      } catch (err) {
        if (!mounted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your task history.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadHistory();

    return () => {
      mounted = false;
    };
  }, []);

  const items =
    history?.items ?? [];

  /* ==========================================================
     STATS
  ========================================================== */

  const stats =
    useMemo(() => {
      const completed =
        items.filter(
          (item) => {
            const status =
              normalizeStatus(
                item.status,
              );

            return (
              status ===
                "COMPLETED" ||
              status ===
                "APPROVED" ||
              status ===
                "VERIFIED"
            );
          },
        ).length;

      const pending =
        items.filter(
          (item) => {
            const status =
              normalizeStatus(
                item.status,
              );

            return [
              "PENDING",
              "SUBMITTED",
              "UNDER_REVIEW",
            ].includes(status);
          },
        ).length;

      const rejected =
        items.filter(
          (item) => {
            const status =
              normalizeStatus(
                item.status,
              );

            return (
              status ===
              "REJECTED"
            );
          },
        ).length;

      const paidRewards =
        items.reduce(
          (total, item) => {
            if (
              !item.reward_paid
            ) {
              return total;
            }

            const amount =
              Number(
                item.reward,
              );

            return Number.isFinite(
              amount,
            )
              ? total + amount
              : total;
          },
          0,
        );

      return {
        total:
          history?.total ??
          items.length,
        completed,
        pending,
        rejected,
        paidRewards,
      };
    }, [history, items]);

  /* ==========================================================
     FILTER
  ========================================================== */

  const filteredItems =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return items.filter(
        (item) => {
          const status =
            normalizeStatus(
              item.status,
            );

          let matchesFilter =
            true;

          if (
            filter ===
            "COMPLETED"
          ) {
            matchesFilter = [
              "COMPLETED",
              "APPROVED",
              "VERIFIED",
            ].includes(
              status,
            );
          }

          if (
            filter ===
            "PENDING"
          ) {
            matchesFilter = [
              "PENDING",
              "SUBMITTED",
              "UNDER_REVIEW",
            ].includes(
              status,
            );
          }

          if (
            filter ===
            "REJECTED"
          ) {
            matchesFilter =
              status ===
                "REJECTED" ||
              status ===
                "CANCELLED" ||
              status ===
                "EXPIRED";
          }

          if (
            !matchesFilter
          ) {
            return false;
          }

          if (!query) {
            return true;
          }

          return (
            item.task_title
              ?.toLowerCase()
              .includes(
                query,
              ) ||
            item.category
              ?.toLowerCase()
              .includes(
                query,
              ) ||
            String(
              item.claim_id,
            ).includes(query)
          );
        },
      );
    }, [
      items,
      filter,
      search,
    ]);

  /* ==========================================================
     RENDER
  ========================================================== */

  if (loading) {
    return (
      <LoadingSkeleton />
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px]">
        <div className="px-4 pb-8 pt-5 sm:px-5">
          {/* ==================================================
              HEADER
          ================================================== */}

          <header className="mb-6">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#285b8f]" />

              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
                Task Wallet
              </p>
            </div>

            <h1 className="mt-2 text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a]">
              Task history
            </h1>

            <p className="mt-1.5 max-w-[500px] text-[11px] leading-5 text-[#8795a4]">
              Track your claimed tasks, submissions, verification
              progress, and rewards from one place.
            </p>

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/tasks",
                )
              }
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-[9px] font-black text-[#285b8f] shadow-sm"
            >
              Browse tasks
              <Icon
                name="arrow"
                className="h-3.5 w-3.5"
              />
            </button>
          </header>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div className="mb-4 rounded-[20px] border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                  !
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-black text-red-800">
                    Unable to load task history
                  </p>

                  <p className="mt-1 break-words text-[10px] leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================
              SUMMARY
          ================================================== */}

          <section className="grid grid-cols-2 gap-3">
            <StatCard
              label="Total claims"
              value={String(
                stats.total,
              )}
              description="All task activity"
              tone="neutral"
              icon="wallet"
            />

            <StatCard
              label="Completed"
              value={String(
                stats.completed,
              )}
              description="Successfully verified"
              tone="green"
              icon="check"
            />

            <StatCard
              label="Under review"
              value={String(
                stats.pending,
              )}
              description="Awaiting verification"
              tone="amber"
              icon="clock"
            />

            <StatCard
              label="Rewards paid"
              value={formatNaira(
                stats.paidRewards,
              )}
              description="Successfully credited"
              tone="purple"
              icon="shield"
            />
          </section>

          {/* ==================================================
              HISTORY
          ================================================== */}

          <section className="mt-5 overflow-hidden rounded-[28px] border border-[#dfe5eb] bg-white shadow-[0_8px_28px_rgba(15,35,58,.045)]">
            <div className="p-4 sm:p-5">
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7890aa]">
                    Activity
                  </p>

                  <p className="mt-1 text-[14px] font-black text-[#243a50]">
                    {filteredItems.length}{" "}
                    {filteredItems.length ===
                    1
                      ? "claim"
                      : "claims"}{" "}
                    shown
                  </p>
                </div>

                <div className="relative">
                  <Icon
                    name="search"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9aa6b2]"
                  />

                  <input
                    value={search}
                    onChange={(
                      event,
                    ) =>
                      setSearch(
                        event.target
                          .value,
                      )
                    }
                    placeholder="Search tasks..."
                    className="h-11 w-full rounded-xl border border-[#dfe5eb] bg-[#f8fafc] pl-10 pr-4 text-[10px] font-bold text-[#243a50] outline-none transition placeholder:text-[#a7b0ba] focus:border-[#285b8f]/40 focus:bg-white focus:ring-4 focus:ring-[#285b8f]/10"
                  />
                </div>
              </div>

              {/* FILTERS */}

              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {[
                  [
                    "ALL",
                    "All",
                  ],
                  [
                    "COMPLETED",
                    "Completed",
                  ],
                  [
                    "PENDING",
                    "Pending",
                  ],
                  [
                    "REJECTED",
                    "Rejected",
                  ],
                ].map(
                  ([
                    value,
                    label,
                  ]) => {
                    const active =
                      filter ===
                      value;

                    return (
                      <button
                        key={
                          value
                        }
                        type="button"
                        onClick={() =>
                          setFilter(
                            value,
                          )
                        }
                        className={`shrink-0 rounded-xl px-4 py-2.5 text-[9px] font-black transition ${
                          active
                            ? "bg-[#0b1f3a] text-white shadow-sm"
                            : "border border-[#dfe5eb] bg-white text-[#718296] hover:bg-[#f8fafc]"
                        }`}
                      >
                        {
                          label
                        }
                      </button>
                    );
                  },
                )}
              </div>

              {/* LIST */}

              <div className="mt-4">
                {filteredItems.length ===
                0 ? (
                  <EmptyState
                    onBrowse={() =>
                      router.push(
                        "/tasks",
                      )
                    }
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredItems.map(
                      (
                        item,
                      ) => (
                        <HistoryCard
                          key={
                            item.claim_id
                          }
                          item={
                            item
                          }
                          onOpen={() =>
                            router.push(
                              `/tasks/${item.task_id}/claim/${item.claim_id}`,
                            )
                          }
                        />
                      ),
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ==================================================
              SECURITY
          ================================================== */}

          <div className="mt-5 rounded-[22px] border border-[#dfe5eb] bg-white p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
                <Icon
                  name="shield"
                  className="h-4 w-4"
                />
              </div>

              <div>
                <p className="text-[10px] font-black text-[#243a50]">
                  Your task records are protected
                </p>

                <p className="mt-1 text-[9px] leading-5 text-[#9aa6b2]">
                  Your PayNova task activity and reward records
                  are securely maintained.
                </p>
              </div>
            </div>
          </div>

          <div className="h-2" />
        </div>
      </div>
    </main>
  );
}