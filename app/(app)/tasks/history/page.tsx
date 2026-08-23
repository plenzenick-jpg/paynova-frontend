"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getTaskHistory,
  type TaskHistoryItem,
  type TaskHistoryResponse,
} from "@/lib/api";

function formatNaira(value: string | number) {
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

function formatDate(value?: string | null) {
  if (!value) return "—";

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

function normalizeStatus(status?: string) {
  return String(status || "").trim().toUpperCase();
}

function formatStatus(status?: string) {
  return String(status || "Unknown")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusStyle(status: string) {
  const normalized = normalizeStatus(status);

  if (
    normalized === "COMPLETED" ||
    normalized === "APPROVED" ||
    normalized === "VERIFIED"
  ) {
    return {
      wrapper:
        "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      dot: "bg-emerald-400",
    };
  }

  if (
    normalized === "REJECTED" ||
    normalized === "EXPIRED" ||
    normalized === "CANCELLED"
  ) {
    return {
      wrapper:
        "border-red-400/20 bg-red-400/10 text-red-300",
      dot: "bg-red-400",
    };
  }

  if (
    normalized === "PENDING" ||
    normalized === "SUBMITTED" ||
    normalized === "UNDER_REVIEW"
  ) {
    return {
      wrapper:
        "border-amber-400/20 bg-amber-400/10 text-amber-300",
      dot: "bg-amber-400",
    };
  }

  return {
    wrapper:
      "border-[#7567ff]/20 bg-[#7567ff]/10 text-[#a78bfa]",
    dot: "bg-[#7567ff]",
  };
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const style = getStatusStyle(status);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${style.wrapper}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {formatStatus(status)}
    </span>
  );
}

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
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "search":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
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
          <circle cx="12" cy="12" r="8.5" />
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
  }
}

function LoadingSkeleton() {
  return (
    <main className="min-h-screen bg-[#070912] px-4 py-6 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-9 w-32 rounded-xl bg-white/[0.05]" />

        <div className="mt-8 h-10 w-72 max-w-full rounded-xl bg-white/[0.05]" />

        <div className="mt-3 h-4 w-full max-w-xl rounded bg-white/[0.04]" />

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 rounded-[24px] border border-white/[0.06] bg-white/[0.025]"
            />
          ))}
        </div>

        <div className="mt-6 rounded-[32px] border border-white/[0.06] bg-[#0c101c] p-5">
          <div className="h-12 rounded-2xl bg-white/[0.04]" />

          <div className="mt-5 space-y-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-36 rounded-[26px] bg-white/[0.03]"
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function EmptyState({
  onBrowse,
}: {
  onBrowse: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/[0.1] bg-white/[0.02] px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#7567ff]/10 text-[#a78bfa]">
        <Icon name="wallet" className="h-7 w-7" />
      </div>

      <p className="mt-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#a78bfa]">
        Task activity
      </p>

      <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
        No task history yet
      </h2>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/35">
        Once you claim tasks, your submissions, verification
        status, completed work, and rewards will appear here.
      </p>

      <button
        type="button"
        onClick={onBrowse}
        className="mt-7 inline-flex h-12 items-center gap-2 rounded-2xl bg-[#7567ff] px-6 text-xs font-black text-white transition hover:-translate-y-0.5 hover:bg-[#8478ff]"
      >
        Browse tasks
        <Icon name="arrow" className="h-4 w-4" />
      </button>
    </div>
  );
}

function HistoryCard({
  item,
  onOpen,
}: {
  item: TaskHistoryItem;
  onOpen: () => void;
}) {
  const normalized = normalizeStatus(item.status);

  const completed =
    normalized === "COMPLETED" ||
    normalized === "APPROVED" ||
    normalized === "VERIFIED";

  const rejected =
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED";

  return (
    <article className="group overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.025] transition duration-200 hover:-translate-y-0.5 hover:border-[#7567ff]/20 hover:bg-white/[0.035]">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#7567ff]/15 bg-[#7567ff]/10 px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-[#a78bfa]">
                {item.category || "Task"}
              </span>

              <StatusBadge status={item.status} />
            </div>

            <h3 className="mt-3 line-clamp-2 text-base font-black tracking-tight text-white sm:text-lg">
              {item.task_title}
            </h3>

            <p className="mt-2 text-[10px] font-bold text-white/25">
              Claim #{item.claim_id}
            </p>
          </div>

          <div className="shrink-0 sm:text-right">
            <p className="text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
              Reward
            </p>

            <p className="mt-1 text-xl font-black tracking-tight text-white">
              {formatNaira(item.reward)}
            </p>

            <p
              className={`mt-1 text-[9px] font-black ${
                item.reward_paid
                  ? "text-emerald-400"
                  : "text-white/25"
              }`}
            >
              {item.reward_paid
                ? "Reward paid"
                : "Awaiting payment"}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2 border-t border-white/[0.06] pt-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/[0.025] p-3">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
              Claimed
            </p>

            <p className="mt-1 text-[10px] font-black text-white/55">
              {formatDate(item.claimed_at)}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.025] p-3">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
              Proof
            </p>

            <p className="mt-1 text-[10px] font-black text-white/55">
              {item.proof_submitted_at
                ? "Submitted"
                : "Not submitted"}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.025] p-3">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
              Completed
            </p>

            <p className="mt-1 text-[10px] font-black text-white/55">
              {item.completed_at
                ? formatDate(item.completed_at)
                : "—"}
            </p>
          </div>
        </div>

        {rejected &&
          item.rejection_reason && (
            <div className="mt-4 rounded-2xl border border-red-400/10 bg-red-500/[0.06] px-4 py-3">
              <p className="text-[8px] font-black uppercase tracking-[0.12em] text-red-400">
                Rejection reason
              </p>

              <p className="mt-1 text-[11px] leading-5 text-red-300/70">
                {item.rejection_reason}
              </p>
            </div>
          )}

        {completed && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.05] px-4 py-3">
            <Icon
              name="check"
              className="h-3.5 w-3.5 text-emerald-400"
            />

            <span className="text-[10px] font-bold text-emerald-300/70">
              Task successfully verified.
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onOpen}
          className="group mt-4 flex w-full items-center justify-between rounded-2xl bg-white/[0.035] px-4 py-3.5 text-[10px] font-black text-white/50 transition hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
        >
          <span>View claim details</span>

          <Icon
            name="arrow"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          />
        </button>
      </div>
    </article>
  );
}

export default function TaskHistoryPage() {
  const router = useRouter();

  const [history, setHistory] =
    useState<TaskHistoryResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadHistory() {
      try {
        setLoading(true);
        setError("");

        const response = await getTaskHistory();

        setHistory({
          items: Array.isArray(response.items)
            ? response.items
            : [],
          total: Number(response.total) || 0,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your task history.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadHistory();
  }, []);

  const items = history?.items ?? [];

  const stats = useMemo(() => {
    const completed = items.filter((item) => {
      const status = normalizeStatus(item.status);

      return (
        status === "COMPLETED" ||
        status === "APPROVED" ||
        status === "VERIFIED"
      );
    }).length;

    const pending = items.filter((item) => {
      const status = normalizeStatus(item.status);

      return (
        status === "PENDING" ||
        status === "SUBMITTED" ||
        status === "UNDER_REVIEW"
      );
    }).length;

    const rejected = items.filter(
      (item) =>
        normalizeStatus(item.status) === "REJECTED",
    ).length;

    const paidRewards = items.reduce(
      (total, item) => {
        if (!item.reward_paid) return total;

        const amount = Number(item.reward);

        return Number.isFinite(amount)
          ? total + amount
          : total;
      },
      0,
    );

    return {
      total: history?.total ?? items.length,
      completed,
      pending,
      rejected,
      paidRewards,
    };
  }, [history, items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const status = normalizeStatus(item.status);

      let matchesFilter = true;

      if (filter === "COMPLETED") {
        matchesFilter = [
          "COMPLETED",
          "APPROVED",
          "VERIFIED",
        ].includes(status);
      }

      if (filter === "PENDING") {
        matchesFilter = [
          "PENDING",
          "SUBMITTED",
          "UNDER_REVIEW",
        ].includes(status);
      }

      if (filter === "REJECTED") {
        matchesFilter =
          status === "REJECTED" ||
          status === "CANCELLED" ||
          status === "EXPIRED";
      }

      if (!matchesFilter) return false;

      if (!query) return true;

      return (
        item.task_title?.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query) ||
        String(item.claim_id).includes(query)
      );
    });
  }, [items, filter, search]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#070912] text-white">
      {/* V2 AMBIENT BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-260px] h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[#7567ff]/[0.06] blur-[130px]" />
        <div className="absolute bottom-[-250px] right-[-150px] h-[500px] w-[500px] rounded-full bg-blue-500/[0.035] blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* HEADER */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="group mb-5 inline-flex items-center gap-2 text-[10px] font-black text-white/35 transition hover:text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] transition group-hover:-translate-x-0.5">
                ←
              </span>

              Back to Task Wallet
            </button>

            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a78bfa]">
              Task Wallet
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-[46px] lg:leading-[1.05]">
              Task history
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
              Track your claimed tasks, submissions, verification
              progress, and rewards from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/tasks")}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-5 text-xs font-black text-white/55 transition hover:-translate-y-0.5 hover:border-[#7567ff]/30 hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
          >
            Browse tasks
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mt-6 rounded-[22px] border border-red-400/15 bg-red-500/[0.06] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-400">
                !
              </div>

              <div>
                <p className="text-xs font-black text-red-300">
                  Unable to load task history
                </p>

                <p className="mt-1 text-[11px] leading-5 text-red-300/55">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY */}
        <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] text-white/45">
              <Icon name="wallet" className="h-4 w-4" />
            </div>

            <p className="mt-4 text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
              Total claims
            </p>

            <p className="mt-2 text-2xl font-black tracking-tight text-white">
              {stats.total}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              All task activity
            </p>
          </div>

          <div className="rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <Icon name="check" className="h-4 w-4" />
            </div>

            <p className="mt-4 text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
              Completed
            </p>

            <p className="mt-2 text-2xl font-black tracking-tight text-emerald-400">
              {stats.completed}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              Successfully verified
            </p>
          </div>

          <div className="rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
              <Icon name="clock" className="h-4 w-4" />
            </div>

            <p className="mt-4 text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
              Under review
            </p>

            <p className="mt-2 text-2xl font-black tracking-tight text-amber-300">
              {stats.pending}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              Awaiting verification
            </p>
          </div>

          <div className="rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7567ff]/10 text-[#a78bfa]">
              <span className="text-sm font-black">
                ₦
              </span>
            </div>

            <p className="mt-4 text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
              Rewards paid
            </p>

            <p className="mt-2 break-words text-2xl font-black tracking-tight text-[#a78bfa]">
              {formatNaira(stats.paidRewards)}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              Successfully credited
            </p>
          </div>
        </section>

        {/* HISTORY */}
        <section className="mt-6 rounded-[32px] border border-white/[0.07] bg-[#0c101c] p-4 shadow-[0_30px_100px_rgba(0,0,0,0.18)] sm:p-6">
          {/* TOOLBAR */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                Activity
              </p>

              <p className="mt-1 text-sm font-black text-white/70">
                {filteredItems.length}{" "}
                {filteredItems.length === 1
                  ? "claim"
                  : "claims"}{" "}
                shown
              </p>
            </div>

            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/20"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search tasks..."
                className="h-11 w-full rounded-2xl border border-white/[0.07] bg-white/[0.025] pl-10 pr-4 text-xs font-bold text-white outline-none transition placeholder:text-white/20 focus:border-[#7567ff]/40 focus:bg-white/[0.04] focus:ring-4 focus:ring-[#7567ff]/10 sm:w-64"
              />
            </div>
          </div>

          {/* FILTERS */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {[
              ["ALL", "All"],
              ["COMPLETED", "Completed"],
              ["PENDING", "Pending"],
              ["REJECTED", "Rejected"],
            ].map(([value, label]) => {
              const active = filter === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-[10px] font-black transition ${
                    active
                      ? "bg-[#7567ff] text-white shadow-[0_8px_22px_rgba(117,103,255,0.18)]"
                      : "border border-white/[0.06] bg-white/[0.025] text-white/35 hover:bg-white/[0.05] hover:text-white/60"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* LIST */}
          <div className="mt-5">
            {filteredItems.length === 0 ? (
              <EmptyState
                onBrowse={() => router.push("/tasks")}
              />
            ) : (
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <HistoryCard
                    key={item.claim_id}
                    item={item}
                    onOpen={() =>
                      router.push(
                        `/tasks/${item.task_id}/claim/${item.claim_id}`,
                      )
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECURITY FOOTER */}
        <div className="flex items-center justify-center gap-2 px-4 py-7 text-center text-[10px] font-bold leading-5 text-white/20">
          <Icon
            name="shield"
            className="h-3.5 w-3.5 shrink-0"
          />

          <span>
            Your PayNova task activity and reward records are
            securely maintained.
          </span>
        </div>
      </div>
    </main>
  );
}