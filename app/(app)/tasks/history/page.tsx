"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getTaskHistory,
  type TaskHistoryItem,
} from "@/lib/api";

/* ============================================================
   CONSTANTS
============================================================ */

const STATUS_FILTER_ALL = "ALL";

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

function formatDate(value?: string | null) {
  if (!value) {
    return "Unknown date";
  }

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

function formatShortDate(value?: string | null) {
  if (!value) {
    return "Unknown";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatStatus(status: string) {
  return String(status || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeStatus(status: string) {
  return String(status || "")
    .trim()
    .toUpperCase();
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
      shortLabel: "Completed",
      dot: "bg-emerald-500",
      badge:
        "border-emerald-100 bg-emerald-50 text-emerald-700",
      icon:
        "border-emerald-100 bg-emerald-50 text-emerald-600",
      iconSymbol: "✓",
      accent: "bg-emerald-500",
      reward: "text-emerald-600",
    };
  }

  if (isRejectedStatus(normalized)) {
    return {
      label: formatStatus(status),
      shortLabel: "Rejected",
      dot: "bg-red-500",
      badge: "border-red-100 bg-red-50 text-red-700",
      icon: "border-red-100 bg-red-50 text-red-600",
      iconSymbol: "×",
      accent: "bg-red-500",
      reward: "text-[#101828]",
    };
  }

  if (isPendingStatus(normalized)) {
    return {
      label: formatStatus(status),
      shortLabel: "In progress",
      dot: "bg-amber-500",
      badge:
        "border-amber-100 bg-amber-50 text-amber-700",
      icon:
        "border-amber-100 bg-amber-50 text-amber-600",
      iconSymbol: "•",
      accent: "bg-amber-400",
      reward: "text-[#101828]",
    };
  }

  return {
    label: formatStatus(status),
    shortLabel: formatStatus(status),
    dot: "bg-[#635bff]",
    badge:
      "border-indigo-100 bg-indigo-50 text-[#635bff]",
    icon:
      "border-indigo-100 bg-indigo-50 text-[#635bff]",
    iconSymbol: "₦",
    accent: "bg-[#635bff]",
    reward: "text-[#101828]",
  };
}

/* ============================================================
   ICONS
============================================================ */

function ArrowLeftIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        d="M15.5 10H4.5M4.5 10L9 5.5M4.5 10L9 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        d="M4.5 10H15.5M15.5 10L11 5.5M15.5 10L11 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RefreshIcon({ spinning = false }: { spinning?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M16.2 8.2A6.4 6.4 0 1 0 16 12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      <path
        d="M16.2 4.7V8.2H12.7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        d="M4.5 10.2L8.2 14L15.5 6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle
        cx="10"
        cy="10"
        r="6.75"
        stroke="currentColor"
        strokeWidth="1.7"
      />

      <path
        d="M10 6.5V10.2L12.5 11.7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        d="M6 6L14 14M14 6L6 14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        d="M3.5 6.2A1.7 1.7 0 0 1 5.2 4.5h9.1a2.2 2.2 0 0 1 2.2 2.2v6.6a2.2 2.2 0 0 1-2.2 2.2H5.2a1.7 1.7 0 0 1-1.7-1.7V6.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      <path
        d="M3.5 7h13"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      <path
        d="M13 10.5h3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ActivityIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        d="M3.5 10h3l1.7-5 3.1 10 1.7-5h3.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle
        cx="8.7"
        cy="8.7"
        r="4.8"
        stroke="currentColor"
        strokeWidth="1.6"
      />

      <path
        d="M12.3 12.3L16 16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path
        d="M5 8.5A7.5 7.5 0 1 1 4.8 16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <path
        d="M5 4.5V8.5H9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M12 8V12L14.7 13.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============================================================
   STATUS ICON
============================================================ */

function StatusIcon({ status }: { status: string }) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border text-sm font-black ${config.icon}`}
      aria-hidden="true"
    >
      {config.iconSymbol}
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
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  label,
  value,
  icon,
  tone = "neutral",
  subtext,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  tone?: "dark" | "green" | "amber" | "red" | "neutral";
  subtext?: string;
}) {
  const styles = {
    dark: {
      card: "border-[#080b16] bg-[#080b16] text-white",
      label: "text-white/40",
      icon: "bg-white/10 text-white",
      subtext: "text-white/35",
    },
    green: {
      card:
        "border-emerald-100 bg-emerald-50 text-emerald-900",
      label: "text-emerald-700/55",
      icon: "bg-emerald-100 text-emerald-600",
      subtext: "text-emerald-700/50",
    },
    amber: {
      card:
        "border-amber-100 bg-amber-50 text-amber-900",
      label: "text-amber-700/55",
      icon: "bg-amber-100 text-amber-600",
      subtext: "text-amber-700/50",
    },
    red: {
      card: "border-red-100 bg-red-50 text-red-900",
      label: "text-red-700/55",
      icon: "bg-red-100 text-red-600",
      subtext: "text-red-700/50",
    },
    neutral: {
      card:
        "border-[#eaecf0] bg-white text-[#101828]",
      label: "text-[#98a2b3]",
      icon: "bg-[#f7f8fc] text-[#635bff]",
      subtext: "text-[#98a2b3]",
    },
  };

  const style = styles[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-[24px] border p-5 shadow-[0_8px_30px_rgba(16,24,40,0.035)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_35px_rgba(16,24,40,0.06)] ${style.card}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`truncate text-[9px] font-black uppercase tracking-[0.15em] ${style.label}`}
          >
            {label}
          </p>

          <p className="mt-2 truncate text-2xl font-black tracking-[-0.055em] sm:text-[26px]">
            {value}
          </p>

          {subtext && (
            <p
              className={`mt-1 truncate text-[9px] font-bold ${style.subtext}`}
            >
              {subtext}
            </p>
          )}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] ${style.icon}`}
        >
          {icon}
        </div>
      </div>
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
  onOpen: (item: TaskHistoryItem) => void;
}) {
  const config = getStatusConfig(item.status);

  const completed = isCompletedStatus(item.status);
  const rejected = isRejectedStatus(item.status);
  const pending = isPendingStatus(item.status);

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group block w-full text-left"
      aria-label={`Open task claim ${item.claim_id}`}
    >
      <article className="relative overflow-hidden rounded-[26px] border border-[#eaecf0] bg-white p-4 shadow-[0_8px_30px_rgba(16,24,40,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#635bff]/20 hover:shadow-[0_18px_45px_rgba(16,24,40,0.075)] active:scale-[0.995] sm:p-5">
        {/* Status accent */}
        <div
          className={`absolute inset-y-0 left-0 w-[3px] ${config.accent}`}
        />

        <div className="flex min-w-0 items-start gap-3 pl-1">
          <StatusIcon status={item.status} />

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {/* Main information */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#f5f3ff] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.08em] text-[#635bff]">
                    Task #{item.task_id}
                  </span>

                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <h3 className="truncate text-[14px] font-black tracking-[-0.01em] text-[#101828] sm:text-[15px]">
                    Task #{item.task_id}
                  </h3>

                  <span className="hidden h-1 w-1 rounded-full bg-[#d0d5dd] sm:block" />

                  <span className="hidden text-[10px] font-medium text-[#98a2b3] sm:block">
                    Claim #{item.claim_id}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#98a2b3]">
                  <span>
                    Claimed {formatShortDate(item.claimed_at)}
                  </span>

                  {item.reward_paid && (
                    <>
                      <span className="h-1 w-1 rounded-full bg-[#d0d5dd]" />

                      <span className="font-bold text-emerald-600">
                        Reward paid
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Reward */}
              <div className="flex items-center justify-between gap-5 border-t border-[#f2f4f7] pt-4 lg:min-w-[190px] lg:border-0 lg:pt-0">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                    Reward
                  </p>

                  <p
                    className={`mt-1 text-lg font-black tracking-[-0.035em] ${
                      completed
                        ? "text-emerald-600"
                        : config.reward
                    }`}
                  >
                    {formatNaira(item.reward)}
                  </p>

                  <p className="mt-0.5 text-[9px] font-bold text-[#98a2b3]">
                    {completed
                      ? "Successfully earned"
                      : rejected
                        ? "Not earned"
                        : pending
                          ? "Awaiting completion"
                          : "Task reward"}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7f8fc] text-[#98a2b3] transition-all duration-200 group-hover:bg-[#635bff] group-hover:text-white">
                  <ArrowRightIcon />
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
    <div className="overflow-hidden rounded-[26px] border border-[#eaecf0] bg-white p-5">
      <div className="flex gap-3">
        <div className="h-12 w-12 shrink-0 animate-pulse rounded-[16px] bg-[#f2f4f7]" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="h-6 w-24 animate-pulse rounded-full bg-[#f2f4f7]" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-[#f2f4f7]" />
              </div>

              <div className="h-4 w-32 animate-pulse rounded-lg bg-[#f2f4f7]" />

              <div className="h-3 w-44 animate-pulse rounded-lg bg-[#f2f4f7]" />
            </div>

            <div className="flex items-center gap-4 border-t border-[#f2f4f7] pt-4 lg:border-0 lg:pt-0">
              <div className="h-12 w-28 animate-pulse rounded-xl bg-[#f2f4f7]" />
              <div className="h-10 w-10 animate-pulse rounded-xl bg-[#f2f4f7]" />
            </div>
          </div>
        </div>
      </div>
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
  const filtered = selectedStatus !== STATUS_FILTER_ALL;

  return (
    <section className="relative overflow-hidden rounded-[30px] border border-dashed border-[#d0d5dd] bg-white px-6 py-20 text-center shadow-[0_10px_40px_rgba(16,24,40,0.025)]">
      <div className="pointer-events-none absolute left-1/2 top-0 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#635bff]/10 blur-3xl" />

      <div className="relative">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#f5f3ff] text-[#635bff]">
          {filtered ? (
            <SearchIcon />
          ) : (
            <HistoryIcon />
          )}
        </div>

        <p className="mt-5 text-[9px] font-black uppercase tracking-[0.18em] text-[#635bff]">
          {filtered ? "No matching activity" : "Task Wallet"}
        </p>

        <h2 className="mt-2 text-xl font-black tracking-[-0.035em] text-[#101828]">
          {filtered
            ? "Nothing matches this filter"
            : "Your task activity starts here"}
        </h2>

        <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#98a2b3]">
          {filtered
            ? `You do not have any ${formatStatus(
                selectedStatus,
              ).toLowerCase()} tasks yet.`
            : "Claim a task from the marketplace and your claims, proof submissions, reviews and rewards will appear here."}
        </p>

        <button
          type="button"
          onClick={onBrowse}
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#080b16] px-6 text-xs font-black text-white shadow-[0_12px_30px_rgba(8,11,22,0.12)] transition hover:-translate-y-0.5 hover:bg-[#635bff] hover:shadow-[0_15px_35px_rgba(99,91,255,0.2)] active:scale-[0.98]"
        >
          Browse available tasks
          <span className="ml-2">
            <ArrowRightIcon />
          </span>
        </button>
      </div>
    </section>
  );
}

/* ============================================================
   ERROR STATE
============================================================ */

function ErrorBanner({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mt-5 overflow-hidden rounded-[24px] border border-red-100 bg-red-50"
    >
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
            <XIcon />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-black text-red-800">
              Unable to load task history
            </p>

            <p className="mt-1 text-[11px] leading-5 text-red-600">
              {error}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="min-h-10 shrink-0 rounded-xl bg-white px-4 text-[10px] font-black text-red-700 shadow-sm transition hover:bg-red-100"
        >
          Try again
        </button>
      </div>
    </div>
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
  const [selectedStatus, setSelectedStatus] =
    useState(STATUS_FILTER_ALL);

  async function loadHistory() {
    try {
      setLoading(true);
      setError("");

      const data = await getTaskHistory();

      setItems(Array.isArray(data.items) ? data.items : []);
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
        items
          .map((item) => normalizeStatus(item.status))
          .filter(Boolean),
      ),
    );

    return [STATUS_FILTER_ALL, ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedStatus === STATUS_FILTER_ALL) {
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

    const earned = completed.reduce((total, item) => {
      const reward = Number(item.reward);

      return Number.isFinite(reward)
        ? total + reward
        : total;
    }, 0);

    return {
      total: items.length,
      completed: completed.length,
      pending: pending.length,
      rejected: rejected.length,
      earned,
    };
  }, [items]);

  const completionRate = useMemo(() => {
    if (statistics.total === 0) {
      return 0;
    }

    return Math.round(
      (statistics.completed / statistics.total) * 100,
    );
  }, [statistics.completed, statistics.total]);

  function handleOpen(item: TaskHistoryItem) {
    router.push(
      `/tasks/${item.task_id}/claims/${item.claim_id}`,
    );
  }

  function handleBrowse() {
    router.push("/tasks");
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-[#101828]">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* ==================================================
            HERO HEADER
        ================================================== */}

        <header className="relative overflow-hidden rounded-[30px] border border-[#eaecf0] bg-white shadow-[0_12px_45px_rgba(16,24,40,0.04)]">
          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#635bff]/[0.07] blur-3xl" />

          <div className="pointer-events-none absolute bottom-[-100px] left-[30%] h-48 w-48 rounded-full bg-[#635bff]/[0.035] blur-3xl" />

          <div className="relative p-6 sm:p-8 lg:p-9">
            {/* Navigation */}
            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="group mb-7 inline-flex min-h-9 items-center gap-2 rounded-xl px-1 text-xs font-black text-[#667085] transition hover:text-[#635bff]"
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
                <ArrowLeftIcon />
              </span>

              Back to marketplace
            </button>

            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                {/* Eyebrow */}
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#635bff]/40" />

                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#635bff]" />
                  </span>

                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#635bff]">
                    PayNova Task Wallet
                  </p>
                </div>

                {/* Heading */}
                <h1 className="mt-3 text-[34px] font-black tracking-[-0.06em] text-[#101828] sm:text-5xl lg:text-[52px] lg:leading-[1.02]">
                  Task history
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#667085]">
                  Everything you have claimed, submitted,
                  completed or reviewed — all in one place.
                </p>

                {/* Mini trust row */}
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-bold text-[#98a2b3]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <CheckIcon />
                    </span>
                    Verified activity
                  </span>

                  <span className="hidden h-1 w-1 rounded-full bg-[#d0d5dd] sm:block" />

                  <span className="inline-flex items-center gap-1.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#f5f3ff] text-[#635bff]">
                      <ActivityIcon />
                    </span>
                    Live task records
                  </span>
                </div>
              </div>

              {/* Refresh */}
              <button
                type="button"
                onClick={() => void loadHistory()}
                disabled={loading}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-5 text-xs font-black text-[#344054] shadow-sm transition hover:-translate-y-0.5 hover:border-[#635bff]/30 hover:text-[#635bff] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <RefreshIcon spinning={loading} />

                {loading
                  ? "Refreshing..."
                  : "Refresh history"}
              </button>
            </div>
          </div>
        </header>

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <ErrorBanner
            error={error}
            onRetry={() => void loadHistory()}
          />
        )}

        {/* ==================================================
            SUMMARY
        ================================================== */}

        {!loading && (
          <section className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
            <StatCard
              label="Total claims"
              value={statistics.total}
              tone="dark"
              icon={<ActivityIcon />}
              subtext="All activity"
            />

            <StatCard
              label="Completed"
              value={statistics.completed}
              tone="green"
              icon={<CheckIcon />}
              subtext={`${completionRate}% completion rate`}
            />

            <StatCard
              label="In progress"
              value={statistics.pending}
              tone="amber"
              icon={<ClockIcon />}
              subtext="Awaiting outcome"
            />

            <StatCard
              label="Not completed"
              value={statistics.rejected}
              tone="red"
              icon={<XIcon />}
              subtext="Rejected or expired"
            />

            <div className="col-span-2 lg:col-span-1">
              <StatCard
                label="Total earned"
                value={formatNaira(statistics.earned)}
                tone="neutral"
                icon={<WalletIcon />}
                subtext="Completed rewards"
              />
            </div>
          </section>
        )}

        {/* ==================================================
            FILTERS
        ================================================== */}

        {!loading && items.length > 0 && (
          <section className="mt-5 sm:mt-6">
            <div className="rounded-[24px] border border-[#eaecf0] bg-white p-2 shadow-[0_6px_25px_rgba(16,24,40,0.025)]">
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
                {statuses.map((status) => {
                  const active =
                    selectedStatus === status;

                  const count =
                    status === STATUS_FILTER_ALL
                      ? items.length
                      : items.filter(
                          (item) =>
                            normalizeStatus(
                              item.status,
                            ) === status,
                        ).length;

                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setSelectedStatus(status)
                      }
                      className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-[10px] font-black transition-all ${
                        active
                          ? "bg-[#080b16] text-white shadow-sm"
                          : "text-[#667085] hover:bg-[#f5f3ff] hover:text-[#635bff]"
                      }`}
                    >
                      {status === STATUS_FILTER_ALL
                        ? "All activity"
                        : formatStatus(status)}

                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[8px] ${
                          active
                            ? "bg-white/10 text-white/70"
                            : "bg-[#f2f4f7] text-[#98a2b3]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ==================================================
            ACTIVITY HEADER
        ================================================== */}

        {!loading && filteredItems.length > 0 && (
          <div className="mb-4 mt-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.17em] text-[#98a2b3]">
                Your activity
              </p>

              <h2 className="mt-1 text-xl font-black tracking-[-0.035em] text-[#101828]">
                {selectedStatus === STATUS_FILTER_ALL
                  ? "All task activity"
                  : `${formatStatus(selectedStatus)} tasks`}
              </h2>
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#635bff]" />

              <span className="text-[10px] font-bold text-[#98a2b3]">
                {filteredItems.length}{" "}
                {filteredItems.length === 1
                  ? "record"
                  : "records"}
              </span>
            </div>
          </div>
        )}

        {/* ==================================================
            CONTENT
        ================================================== */}

        <section>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((item) => (
                <HistorySkeleton key={item} />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <EmptyState
              selectedStatus={selectedStatus}
              onBrowse={handleBrowse}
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
            FOOTER INFORMATION
        ================================================== */}

        {!loading && filteredItems.length > 0 && (
          <section className="mt-5 overflow-hidden rounded-[24px] border border-[#e8e5ff] bg-[#f8f7ff]">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#635bff]/10 text-[#635bff]">
                  <ActivityIcon />
                </div>

                <div>
                  <p className="text-[10px] font-black text-[#344054]">
                    Your activity is up to date
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-[#98a2b3]">
                    Showing{" "}
                    <span className="font-black text-[#635bff]">
                      {filteredItems.length}
                    </span>{" "}
                    {filteredItems.length === 1
                      ? "task record"
                      : "task records"}
                    .
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[10px] font-bold text-[#667085]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckIcon />
                </span>

                Approved rewards go to your{" "}
                <span className="font-black text-[#344054]">
                  Task Balance
                </span>
              </div>
            </div>
          </section>
        )}

        {/* ==================================================
            BOTTOM CTA
        ================================================== */}

        {!loading &&
          items.length > 0 &&
          filteredItems.length > 0 && (
            <section className="mt-5 overflow-hidden rounded-[28px] bg-[#080b16] shadow-[0_18px_50px_rgba(8,11,22,0.12)]">
              <div className="relative px-6 py-6 sm:px-8">
                <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-[#635bff]/20 blur-3xl" />

                <div className="pointer-events-none absolute -bottom-20 left-[35%] h-36 w-36 rounded-full bg-[#635bff]/10 blur-3xl" />

                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/35">
                      Keep earning
                    </p>

                    <h3 className="mt-2 text-lg font-black tracking-[-0.03em] text-white">
                      Ready for your next task?
                    </h3>

                    <p className="mt-1 max-w-lg text-[10px] leading-5 text-white/40">
                      Explore available tasks and find another
                      opportunity to grow your Task Balance.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleBrowse}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 text-xs font-black text-[#080b16] transition hover:-translate-y-0.5 hover:bg-[#635bff] hover:text-white active:scale-[0.98]"
                  >
                    Browse tasks
                    <ArrowRightIcon />
                  </button>
                </div>
              </div>
            </section>
          )}
      </div>
    </main>
  );
}