"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getTaskHistory,
  type TaskHistoryItem,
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

function getStatusStyle(status: string) {
  const normalized = status.toUpperCase();

  if (
    normalized === "APPROVED" ||
    normalized === "COMPLETED" ||
    normalized === "VERIFIED"
  ) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (
    normalized === "REJECTED" ||
    normalized === "CANCELLED" ||
    normalized === "EXPIRED"
  ) {
    return "bg-red-50 text-red-700";
  }

  if (
    normalized === "SUBMITTED" ||
    normalized === "PENDING"
  ) {
    return "bg-amber-50 text-amber-700";
  }

  if (normalized === "CLAIMED") {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-gray-50 text-gray-700";
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function HistoryRow({
  item,
  onOpen,
}: {
  item: TaskHistoryItem;
  onOpen: (item: TaskHistoryItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group w-full text-left"
    >
      <div className="flex flex-col gap-4 rounded-2xl border border-[#eaecf0] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#635bff]/20 hover:shadow-[0_15px_40px_rgba(16,24,40,0.06)] sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#f2f4f7] px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-[#667085]">
              Task #{item.task_id}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${getStatusStyle(
                item.status,
              )}`}
            >
              {formatStatus(item.status)}
            </span>
          </div>

          <h3 className="mt-3 truncate text-sm font-black text-[#101828]">
            Task #{item.task_id}
          </h3>

          <p className="mt-1 text-[10px] text-[#98a2b3]">
            Claimed {formatDate(item.claimed_at)}
          </p>
        </div>

        <div className="flex items-center justify-between gap-6 sm:justify-end">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#98a2b3]">
              Reward
            </p>

            <p className="mt-1 text-base font-black text-[#101828]">
              {formatNaira(item.reward)}
            </p>
          </div>

          <span className="text-lg font-black text-[#98a2b3] transition group-hover:text-[#635bff]">
            →
          </span>
        </div>
      </div>
    </button>
  );
}

function HistorySkeleton() {
  return (
    <div className="h-[110px] animate-pulse rounded-2xl bg-white" />
  );
}

export default function TaskHistoryPage() {
  const router = useRouter();

  const [items, setItems] = useState<
    TaskHistoryItem[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [selectedStatus, setSelectedStatus] =
    useState("ALL");

  async function loadHistory() {
    try {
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
    loadHistory();
  }, []);

  const statuses = useMemo(() => {
    const unique = Array.from(
      new Set(
        items.map((item) =>
          item.status.toUpperCase(),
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
        item.status.toUpperCase() ===
        selectedStatus,
    );
  }, [items, selectedStatus]);

  const statistics = useMemo(() => {
    const completed = items.filter((item) => {
      const status = item.status.toUpperCase();

      return (
        status === "APPROVED" ||
        status === "COMPLETED" ||
        status === "VERIFIED"
      );
    });

    const pending = items.filter((item) => {
      const status = item.status.toUpperCase();

      return (
        status === "CLAIMED" ||
        status === "SUBMITTED" ||
        status === "PENDING"
      );
    });

    const rejected = items.filter(
      (item) =>
        item.status.toUpperCase() ===
        "REJECTED",
    );

    const earned = completed.reduce(
      (total, item) =>
        total + Number(item.reward),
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

  function handleOpen(
    item: TaskHistoryItem,
  ) {
    router.push(
      `/tasks/${item.task_id}/claims/${item.claim_id}`,
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() =>
                router.push("/tasks")
              }
              className="mb-4 text-xs font-black text-[#667085] transition hover:text-[#635bff]"
            >
              ← Back to marketplace
            </button>

            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              PayNova Task Wallet
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
              Task history
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#667085]">
              Track your claimed tasks, submitted
              proofs, approvals, rejections, and
              earnings.
            </p>
          </div>

          <button
            type="button"
            onClick={loadHistory}
            disabled={loading}
            className="h-11 rounded-xl border border-[#e4e7ec] bg-white px-5 text-xs font-black text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff] disabled:opacity-50"
          >
            {loading
              ? "Refreshing..."
              : "Refresh history"}
          </button>
        </header>

        {/* ERROR */}

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-4 text-sm font-semibold text-red-600 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>

            <button
              type="button"
              onClick={loadHistory}
              className="w-fit rounded-lg bg-white px-4 py-2 text-[10px] font-black text-red-600"
            >
              Retry
            </button>
          </div>
        )}

        {/* STATISTICS */}

        {!loading && (
          <section className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-[22px] bg-[#080b16] p-5 text-white">
              <p className="text-[9px] font-black uppercase tracking-wider text-white/40">
                Total claims
              </p>

              <p className="mt-2 text-2xl font-black">
                {statistics.total}
              </p>
            </div>

            <div className="rounded-[22px] border border-[#eaecf0] bg-white p-5">
              <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                Completed
              </p>

              <p className="mt-2 text-2xl font-black text-emerald-600">
                {statistics.completed}
              </p>
            </div>

            <div className="rounded-[22px] border border-[#eaecf0] bg-white p-5">
              <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                Pending
              </p>

              <p className="mt-2 text-2xl font-black text-amber-600">
                {statistics.pending}
              </p>
            </div>

            <div className="rounded-[22px] border border-[#eaecf0] bg-white p-5">
              <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                Rejected
              </p>

              <p className="mt-2 text-2xl font-black text-red-600">
                {statistics.rejected}
              </p>
            </div>

            <div className="rounded-[22px] border border-[#eaecf0] bg-white p-5">
              <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                Earned
              </p>

              <p className="mt-2 truncate text-xl font-black text-[#101828]">
                {formatNaira(
                  statistics.earned,
                )}
              </p>
            </div>
          </section>
        )}

        {/* FILTERS */}

        {!loading && items.length > 0 && (
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() =>
                  setSelectedStatus(status)
                }
                className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-[10px] font-black transition ${
                  selectedStatus === status
                    ? "bg-[#080b16] text-white"
                    : "border border-[#eaecf0] bg-white text-[#667085] hover:text-[#101828]"
                }`}
              >
                {status === "ALL"
                  ? "All"
                  : formatStatus(status)}
              </button>
            ))}
          </div>
        )}

        {/* HISTORY */}

        {loading ? (
          <div className="grid gap-3">
            {[1, 2, 3, 4, 5].map(
              (item) => (
                <HistorySkeleton
                  key={item}
                />
              ),
            )}
          </div>
        ) : filteredItems.length === 0 ? (
          <section className="rounded-[28px] border border-dashed border-[#d0d5dd] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f2f4f7] text-2xl">
              ✓
            </div>

            <h2 className="mt-5 text-lg font-black">
              No task history
            </h2>

            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#98a2b3]">
              {selectedStatus === "ALL"
                ? "You have not claimed any tasks yet. Start completing tasks to build your earning history."
                : `You do not have any ${formatStatus(
                    selectedStatus,
                  ).toLowerCase()} tasks.`}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push("/tasks")
              }
              className="mt-6 rounded-xl bg-[#080b16] px-5 py-3 text-[10px] font-black text-white transition hover:bg-[#635bff]"
            >
              Browse available tasks →
            </button>
          </section>
        ) : (
          <section className="space-y-3">
            {filteredItems.map((item) => (
              <HistoryRow
                key={item.claim_id}
                item={item}
                onOpen={handleOpen}
              />
            ))}
          </section>
        )}

        {/* FOOTER */}

        {!loading &&
          filteredItems.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[#eaecf0] bg-white px-5 py-4">
              <div className="flex flex-col gap-2 text-[10px] text-[#98a2b3] sm:flex-row sm:items-center sm:justify-between">
                <p>
                  Showing{" "}
                  <span className="font-black text-[#344054]">
                    {filteredItems.length}
                  </span>{" "}
                  task
                  {filteredItems.length === 1
                    ? ""
                    : "s"}
                </p>

                <p>
                  Approved rewards are credited to
                  your Task Balance.
                </p>
              </div>
            </div>
          )}
      </div>
    </main>
  );
}