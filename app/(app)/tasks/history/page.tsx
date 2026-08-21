"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getTaskHistory,
  type TaskHistoryItem,
} from "@/lib/api";

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(value: string | number) {
  const amount = typeof value === "number" ? value : Number(value);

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

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatStatus(status: string) {
  return String(status || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeStatus(status: string) {
  return String(status || "").trim().toUpperCase();
}

function isCompletedStatus(status: string) {
  const normalized = normalizeStatus(status);

  return (
    normalized === "APPROVED" ||
    normalized === "COMPLETED" ||
    normalized === "VERIFIED"
  );
}

function isPendingStatus(status: string) {
  const normalized = normalizeStatus(status);

  return (
    normalized === "CLAIMED" ||
    normalized === "SUBMITTED" ||
    normalized === "PENDING" ||
    normalized === "IN_REVIEW" ||
    normalized === "UNDER_REVIEW"
  );
}

function isRejectedStatus(status: string) {
  const normalized = normalizeStatus(status);

  return (
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED" ||
    normalized === "FAILED"
  );
}

function getStatusConfig(status: string) {
  const normalized = normalizeStatus(status);

  if (isCompletedStatus(normalized)) {
    return {
      label: formatStatus(status),
      dot: "bg-emerald-500",
      badge: "border-emerald-100 bg-emerald-50 text-emerald-700",
      icon: "✓",
      iconContainer: "bg-emerald-50 text-emerald-600",
    };
  }

  if (isRejectedStatus(normalized)) {
    return {
      label: formatStatus(status),
      dot: "bg-red-500",
      badge: "border-red-100 bg-red-50 text-red-700",
      icon: "×",
      iconContainer: "bg-red-50 text-red-600",
    };
  }

  if (isPendingStatus(normalized)) {
    return {
      label: formatStatus(status),
      dot: "bg-amber-500",
      badge: "border-amber-100 bg-amber-50 text-amber-700",
      icon: "•",
      iconContainer: "bg-amber-50 text-amber-600",
    };
  }

  return {
    label: formatStatus(status),
    dot: "bg-[#635bff]",
    badge: "border-indigo-100 bg-indigo-50 text-[#635bff]",
    icon: "₦",
    iconContainer: "bg-indigo-50 text-[#635bff]",
  };
}

/* ============================================================
   STATUS ICON
============================================================ */

function StatusIcon({ status }: { status: string }) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-base font-black ${config.iconContainer}`}
      aria-hidden="true"
    >
      {config.icon}
    </span>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({ status }: { status: string }) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.08em] ${config.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />

      {config.label}
    </span>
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
  onOpen: (item: TaskHistoryItem) => void;
}) {
  const completed = isCompletedStatus(item.status);
  const rejected = isRejectedStatus(item.status);

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group w-full text-left"
      aria-label={`Open task claim ${item.claim_id}`}
    >
      <article className="relative overflow-hidden rounded-[26px] border border-[#eaecf0] bg-white p-4 shadow-[0_8px_30px_rgba(16,24,40,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#635bff]/20 hover:shadow-[0_18px_45px_rgba(16,24,40,0.075)] active:scale-[0.995] sm:p-5">
        {/* Accent */}
        <div
          className={`absolute inset-y-0 left-0 w-1 ${
            completed
              ? "bg-emerald-500"
              : rejected
                ? "bg-red-500"
                : "bg-amber-400"
          }`}
        />

        <div className="flex min-w-0 items-start gap-3 pl-1">
          <StatusIcon status={item.status} />

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* LEFT */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#f5f3ff] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.08em] text-[#635bff]">
                    Task #{item.task_id}
                  </span>

                  <StatusBadge status={item.status} />
                </div>

                <h3 className="mt-3 truncate text-[14px] font-black text-[#101828] sm:text-[15px]">
                  Task #{item.task_id}
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-[#98a2b3]">
                  Claimed {formatDate(item.claimed_at)}
                </p>
              </div>

              {/* RIGHT */}
              <div className="flex items-center justify-between gap-5 border-t border-[#f2f4f7] pt-3 lg:border-0 lg:pt-0">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                    Reward
                  </p>

                  <p
                    className={`mt-1 text-base font-black tracking-[-0.025em] ${
                      completed
                        ? "text-emerald-600"
                        : "text-[#101828]"
                    }`}
                  >
                    {formatNaira(item.reward)}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f9fc] text-sm font-black text-[#98a2b3] transition-all group-hover:bg-[#635bff] group-hover:text-white">
                  →
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </button>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function HistorySkeleton() {
  return (
    <div className="rounded-[26px] border border-[#eaecf0] bg-white p-5">
      <div className="flex gap-3">
        <div className="h-11 w-11 shrink-0 animate-pulse rounded-[14px] bg-[#f2f4f7]" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="h-6 w-24 animate-pulse rounded-full bg-[#f2f4f7]" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-[#f2f4f7]" />
              </div>

              <div className="h-4 w-32 animate-pulse rounded-lg bg-[#f2f4f7]" />

              <div className="h-3 w-44 animate-pulse rounded-lg bg-[#f2f4f7]" />
            </div>

            <div className="h-10 w-28 animate-pulse rounded-xl bg-[#f2f4f7]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  tone?: "dark" | "green" | "amber" | "red" | "neutral";
}) {
  const styles = {
    dark: "border-[#080b16] bg-[#080b16] text-white",
    green:
      "border-emerald-100 bg-emerald-50 text-emerald-800",
    amber:
      "border-amber-100 bg-amber-50 text-amber-800",
    red:
      "border-red-100 bg-red-50 text-red-800",
    neutral:
      "border-[#eaecf0] bg-white text-[#101828]",
  };

  const labelStyles =
    tone === "dark"
      ? "text-white/40"
      : "text-[#98a2b3]";

  return (
    <div
      className={`min-w-0 rounded-[22px] border p-4 shadow-[0_6px_25px_rgba(16,24,40,0.025)] sm:p-5 ${styles[tone]}`}
    >
      <p
        className={`truncate text-[9px] font-black uppercase tracking-[0.14em] ${labelStyles}`}
      >
        {label}
      </p>

      <p className="mt-2 truncate text-xl font-black tracking-[-0.045em] sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  selectedStatus,
  onBrowse,
}: {
  selectedStatus: string;
  onBrowse: () => void;
}) {
  const filtered = selectedStatus !== "ALL";

  return (
    <section className="rounded-[30px] border border-dashed border-[#d0d5dd] bg-white px-6 py-20 text-center shadow-[0_10px_40px_rgba(16,24,40,0.025)]">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#f5f3ff] text-xl font-black text-[#635bff]">
        {filtered ? "⌕" : "✓"}
      </div>

      <p className="mt-5 text-[9px] font-black uppercase tracking-[0.18em] text-[#635bff]">
        Task Wallet
      </p>

      <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#101828]">
        {filtered
          ? "Nothing matches this filter"
          : "Your task activity starts here"}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#98a2b3]">
        {filtered
          ? `You do not have any ${formatStatus(
              selectedStatus,
            ).toLowerCase()} tasks yet.`
          : "Once you claim a task, your claims, proofs, reviews, rewards and outcomes will appear here."}
      </p>

      <button
        type="button"
        onClick={onBrowse}
        className="mt-7 inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#080b16] px-6 text-xs font-black text-white shadow-lg shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-[#635bff] active:scale-[0.98]"
      >
        Browse available tasks
        <span className="ml-2 text-base">→</span>
      </button>
    </section>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function TaskHistoryPage() {
  const router = useRouter();

  const [items, setItems] = useState<TaskHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");

      const data = await getTaskHistory();

      setItems(data.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load task history.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadHistory();
  }, []);

  const statuses = useMemo(() => {
    const unique = Array.from(
      new Set(
        items.map((item) =>
          normalizeStatus(item.status),
        ),
      ),
    );

    return ["ALL", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedStatus === "ALL") {
      return items;
    }

    return items.filter(
      (item) =>
        normalizeStatus(item.status) ===
        selectedStatus,
    );
  }, [items, selectedStatus]);

  const statistics = useMemo(() => {
    const completed = items.filter((item) =>
      isCompletedStatus(item.status),
    );

    const pending = items.filter((item) =>
      isPendingStatus(item.status),
    );

    const rejected = items.filter((item) =>
      isRejectedStatus(item.status),
    );

    const earned = completed.reduce(
      (total, item) => {
        const reward = Number(item.reward);

        return Number.isFinite(reward)
          ? total + reward
          : total;
      },
      0,
    );

    return {
      total: items.length,
      completed: completed.length,
      pending: pending.length,
      rejected: rejected.length,
      earned,
    };
  }, [items]);

  function handleOpen(item: TaskHistoryItem) {
    router.push(
      `/tasks/${item.task_id}/claims/${item.claim_id}`,
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-[#101828]">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

        {/* ==================================================
            HEADER
        ================================================== */}

        <header className="relative overflow-hidden rounded-[30px] border border-[#eaecf0] bg-white p-6 shadow-[0_12px_45px_rgba(16,24,40,0.04)] sm:p-8 lg:p-9">
          <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[#635bff]/[0.06] blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => router.push("/tasks")}
                className="mb-5 inline-flex min-h-9 items-center gap-2 rounded-xl px-2 text-xs font-black text-[#667085] transition hover:bg-[#f8f9fc] hover:text-[#635bff]"
              >
                <span>←</span>
                Back to marketplace
              </button>

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#635bff]" />

                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                  PayNova Task Wallet
                </p>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-[-0.055em] text-[#101828] sm:text-4xl">
                Task history
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#667085]">
                Keep track of your claims, proof submissions,
                reviews and task earnings.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadHistory()}
              disabled={loading}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-5 text-xs font-black text-[#344054] shadow-sm transition hover:border-[#635bff]/30 hover:text-[#635bff] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={loading ? "animate-spin" : ""}>
                ↻
              </span>

              {loading ? "Refreshing..." : "Refresh history"}
            </button>
          </div>
        </header>

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-5 flex flex-col gap-3 rounded-[22px] border border-red-100 bg-red-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-xs font-black text-red-700">
                Unable to load history
              </p>

              <p className="mt-1 text-[11px] leading-5 text-red-600">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadHistory()}
              className="min-h-10 shrink-0 rounded-xl bg-white px-4 text-[10px] font-black text-red-700 shadow-sm transition hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {/* ==================================================
            SUMMARY
        ================================================== */}

        {!loading && (
          <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
            <StatCard
              label="Total claims"
              value={statistics.total}
              tone="dark"
            />

            <StatCard
              label="Completed"
              value={statistics.completed}
              tone="green"
            />

            <StatCard
              label="Pending"
              value={statistics.pending}
              tone="amber"
            />

            <StatCard
              label="Rejected"
              value={statistics.rejected}
              tone="red"
            />

            <div className="col-span-2 lg:col-span-1">
              <StatCard
                label="Total earned"
                value={formatNaira(statistics.earned)}
                tone="neutral"
              />
            </div>
          </section>
        )}

        {/* ==================================================
            FILTER BAR
        ================================================== */}

        {!loading && items.length > 0 && (
          <section className="mt-6">
            <div className="rounded-[22px] border border-[#eaecf0] bg-white p-2 shadow-sm">
              <div className="flex gap-1.5 overflow-x-auto">
                {statuses.map((status) => {
                  const active = selectedStatus === status;

                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setSelectedStatus(status)
                      }
                      className={`min-h-10 shrink-0 rounded-xl px-4 text-[10px] font-black transition ${
                        active
                          ? "bg-[#080b16] text-white shadow-sm"
                          : "text-[#667085] hover:bg-[#f5f3ff] hover:text-[#635bff]"
                      }`}
                    >
                      {status === "ALL"
                        ? "All activity"
                        : formatStatus(status)}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ==================================================
            RESULT HEADER
        ================================================== */}

        {!loading && filteredItems.length > 0 && (
          <div className="mt-7 mb-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#98a2b3]">
                Activity
              </p>

              <h2 className="mt-1 text-lg font-black tracking-[-0.025em] text-[#101828]">
                {selectedStatus === "ALL"
                  ? "All task activity"
                  : `${formatStatus(selectedStatus)} tasks`}
              </h2>
            </div>

            <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-black text-[#667085] shadow-sm ring-1 ring-[#eaecf0]">
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "task" : "tasks"}
            </span>
          </div>
        )}

        {/* ==================================================
            CONTENT
        ================================================== */}

        <section className="mt-5">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((item) => (
                <HistorySkeleton key={item} />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <EmptyState
              selectedStatus={selectedStatus}
              onBrowse={() => router.push("/tasks")}
            />
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <HistoryCard
                  key={item.claim_id}
                  item={item}
                  onOpen={handleOpen}
                />
              ))}
            </div>
          )}
        </section>

        {/* ==================================================
            FOOTER INFO
        ================================================== */}

        {!loading && filteredItems.length > 0 && (
          <section className="mt-6 rounded-[22px] border border-[#e8e5ff] bg-[#f8f7ff] px-5 py-4">
            <div className="flex flex-col gap-2 text-[10px] text-[#667085] sm:flex-row sm:items-center sm:justify-between">
              <p>
                Showing{" "}
                <span className="font-black text-[#635bff]">
                  {filteredItems.length}
                </span>{" "}
                {filteredItems.length === 1
                  ? "task"
                  : "tasks"}
              </p>

              <p>
                Approved rewards are credited to your{" "}
                <span className="font-black text-[#344054]">
                  Task Balance
                </span>
                .
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}