"use client";

import { useEffect, useMemo, useState } from "react";

import { getToken } from "@/lib/auth";

type SupportTicket = {
  id: number;
  user_id: number;
  category: string;
  subject: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
};

type SupportMessage = {
  id: number;
  ticket_id: number;
  sender_id: number;
  sender_role: string;
  message: string;
  created_at: string;
};

type SupportTicketDetail = SupportTicket & {
  assigned_to: number | null;
  message: string;
  resolved_at: string | null;
  closed_at: string | null;
  messages: SupportMessage[];
};

const STATUS_OPTIONS = [
  "ALL",
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

const CATEGORY_OPTIONS = [
  "ALL",
  "General",
  "Deposit",
  "Withdrawal",
  "Investment",
  "Task",
  "Account",
  "Technical",
];

const PRIORITY_OPTIONS = [
  "ALL",
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatShortDate(value: string) {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

function statusClasses(status: string) {
  switch (status) {
    case "OPEN":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "IN_PROGRESS":
      return "border-violet-200 bg-violet-50 text-violet-700";

    case "RESOLVED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "CLOSED":
      return "border-gray-200 bg-gray-100 text-gray-600";

    default:
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function priorityClasses(priority: string) {
  switch (priority) {
    case "URGENT":
      return "border-red-200 bg-red-50 text-red-700";

    case "HIGH":
      return "border-orange-200 bg-orange-50 text-orange-700";

    case "NORMAL":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "LOW":
      return "border-gray-200 bg-gray-100 text-gray-600";

    default:
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
}

function StatusIcon({ status }: { status: string }) {
  if (status === "OPEN") {
    return (
      <span className="h-2 w-2 rounded-full bg-blue-500" />
    );
  }

  if (status === "IN_PROGRESS") {
    return (
      <span className="h-2 w-2 rounded-full bg-violet-500" />
    );
  }

  if (status === "RESOLVED") {
    return (
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
    );
  }

  return (
    <span className="h-2 w-2 rounded-full bg-gray-400" />
  );
}

function PriorityIcon({ priority }: { priority: string }) {
  if (priority === "URGENT") {
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-red-100 text-[10px] font-black text-red-600">
        !
      </span>
    );
  }

  if (priority === "HIGH") {
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-100 text-[10px] font-black text-orange-600">
        ↑
      </span>
    );
  }

  if (priority === "NORMAL") {
    return (
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-[10px] font-black text-blue-600">
        •
      </span>
    );
  }

  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gray-100 text-[10px] font-black text-gray-500">
      ↓
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
  accent,
  icon,
}: {
  label: string;
  value: number;
  description: string;
  accent: string;
  icon: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`absolute right-0 top-0 h-20 w-20 translate-x-8 -translate-y-8 rounded-full blur-2xl ${accent}`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black tracking-[-0.04em] text-gray-950">
            {value}
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {description}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-sm font-black text-gray-500 transition group-hover:bg-[#635BFF]/10 group-hover:text-[#635BFF]">
          {icon}
        </div>
      </div>
    </div>
  );
}

function SelectField({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-xs font-black text-gray-700 outline-none transition hover:border-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
    >
      {children}
    </select>
  );
}

function LoadingTickets() {
  return (
    <div className="divide-y divide-gray-100">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="p-5">
          <div className="animate-pulse">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-xl bg-gray-100" />

              <div className="flex-1">
                <div className="h-3 w-20 rounded bg-gray-100" />
                <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-2 h-3 w-28 rounded bg-gray-50" />
              </div>

              <div className="hidden h-3 w-20 rounded bg-gray-100 sm:block" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicketDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [reply, setReply] = useState("");
  const [replying, setReplying] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPriority, setUpdatingPriority] =
    useState(false);

  const [mobileDetailOpen, setMobileDetailOpen] =
    useState(false);

  async function apiRequest(
    url: string,
    options: RequestInit = {},
  ) {
    const token = getToken();

    if (!token) {
      throw new Error("Authentication session not found.");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.detail ||
          data?.message ||
          "Unable to complete this request.",
      );
    }

    return data;
  }

  async function loadTickets() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (statusFilter !== "ALL") {
        params.set("status", statusFilter);
      }

      if (categoryFilter !== "ALL") {
        params.set("category", categoryFilter);
      }

      if (priorityFilter !== "ALL") {
        params.set("priority", priorityFilter);
      }

      const query = params.toString();

      const data = await apiRequest(
        `/api/admin/support/tickets${
          query ? `?${query}` : ""
        }`,
      );

      setTickets(data as SupportTicket[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load support tickets.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function openTicket(ticketId: number) {
    try {
      setDetailLoading(true);
      setError("");
      setMobileDetailOpen(true);

      const data = await apiRequest(
        `/api/admin/support/tickets/${ticketId}`,
      );

      setSelectedTicket(data as SupportTicketDetail);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load ticket details.",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function updateStatus(status: string) {
    if (!selectedTicket) return;

    try {
      setUpdatingStatus(true);
      setError("");

      const data = await apiRequest(
        `/api/admin/support/tickets/${selectedTicket.id}/status`,
        {
          method: "PUT",
          body: JSON.stringify({ status }),
        },
      );

      setSelectedTicket((previous) =>
        previous
          ? {
              ...previous,
              ...(data as SupportTicketDetail),
            }
          : previous,
      );

      await loadTickets();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update ticket status.",
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function updatePriority(priority: string) {
    if (!selectedTicket) return;

    try {
      setUpdatingPriority(true);
      setError("");

      const data = await apiRequest(
        `/api/admin/support/tickets/${selectedTicket.id}/priority`,
        {
          method: "PUT",
          body: JSON.stringify({ priority }),
        },
      );

      setSelectedTicket((previous) =>
        previous
          ? {
              ...previous,
              ...(data as SupportTicketDetail),
            }
          : previous,
      );

      await loadTickets();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update ticket priority.",
      );
    } finally {
      setUpdatingPriority(false);
    }
  }

  async function sendReply() {
    if (!selectedTicket) return;

    const message = reply.trim();

    if (!message) {
      setError("Please enter a reply before sending.");
      return;
    }

    try {
      setReplying(true);
      setError("");

      await apiRequest(
        `/api/admin/support/tickets/${selectedTicket.id}/reply`,
        {
          method: "POST",
          body: JSON.stringify({ message }),
        },
      );

      setReply("");

      await openTicket(selectedTicket.id);
      await loadTickets();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your reply.",
      );
    } finally {
      setReplying(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, [statusFilter, categoryFilter, priorityFilter]);

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return tickets;

    return tickets.filter((ticket) => {
      return (
        ticket.subject.toLowerCase().includes(query) ||
        ticket.category.toLowerCase().includes(query) ||
        ticket.status.toLowerCase().includes(query) ||
        ticket.priority.toLowerCase().includes(query) ||
        String(ticket.id).includes(query) ||
        String(ticket.user_id).includes(query)
      );
    });
  }, [tickets, search]);

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      open: tickets.filter(
        (ticket) => ticket.status === "OPEN",
      ).length,
      inProgress: tickets.filter(
        (ticket) => ticket.status === "IN_PROGRESS",
      ).length,
      urgent: tickets.filter(
        (ticket) => ticket.priority === "URGENT",
      ).length,
    };
  }, [tickets]);

  return (
    <div className="min-h-screen bg-[#f7f7fa]">
      {/* PAGE HEADER */}

      <header className="border-b border-gray-200/80 bg-white">
        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#635BFF]/10">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#635BFF]" />
                </span>

                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                  Customer support
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.045em] text-gray-950 sm:text-4xl">
                Support Management
              </h1>

              <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                Resolve customer issues, manage conversations,
                and keep every support request moving.
              </p>
            </div>

            <button
              type="button"
              onClick={loadTickets}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-black text-gray-700 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-sm">↻</span>
              {loading ? "Refreshing..." : "Refresh tickets"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* ERROR */}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
              !
            </div>

            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-wider text-red-800">
                Action failed
              </p>

              <p className="mt-1 text-sm font-medium leading-5 text-red-600">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="ml-auto shrink-0 text-xs font-black text-red-400 hover:text-red-700"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* STATS */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total tickets"
            value={stats.total}
            description="Tickets in current view"
            accent="bg-[#635BFF]/10"
            icon="▣"
          />

          <StatCard
            label="Open"
            value={stats.open}
            description="Waiting for support"
            accent="bg-blue-500/10"
            icon="○"
          />

          <StatCard
            label="In progress"
            value={stats.inProgress}
            description="Currently being handled"
            accent="bg-violet-500/10"
            icon="◌"
          />

          <StatCard
            label="Urgent"
            value={stats.urgent}
            description="Needs immediate attention"
            accent="bg-red-500/10"
            icon="!"
          />
        </div>

        {/* FILTER BAR */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-4">
          <div className="grid gap-3 xl:grid-cols-[minmax(300px,1fr)_180px_180px_180px]">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                ⌕
              </span>

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search tickets, users or subjects..."
                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-xs font-semibold text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
              />
            </div>

            <SelectField
              value={statusFilter}
              onChange={setStatusFilter}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL"
                    ? "All statuses"
                    : statusLabel(status)}
                </option>
              ))}
            </SelectField>

            <SelectField
              value={categoryFilter}
              onChange={setCategoryFilter}
            >
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category}>
                  {category === "ALL"
                    ? "All categories"
                    : category}
                </option>
              ))}
            </SelectField>

            <SelectField
              value={priorityFilter}
              onChange={setPriorityFilter}
            >
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  {priority === "ALL"
                    ? "All priorities"
                    : priority}
                </option>
              ))}
            </SelectField>
          </div>

          {(statusFilter !== "ALL" ||
            categoryFilter !== "ALL" ||
            priorityFilter !== "ALL" ||
            search) && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                Active filters
              </span>

              {search && (
                <span className="rounded-lg bg-[#635BFF]/10 px-2.5 py-1.5 text-[10px] font-black text-[#635BFF]">
                  Search: {search}
                </span>
              )}

              {statusFilter !== "ALL" && (
                <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-[10px] font-black text-gray-600">
                  {statusLabel(statusFilter)}
                </span>
              )}

              {categoryFilter !== "ALL" && (
                <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-[10px] font-black text-gray-600">
                  {categoryFilter}
                </span>
              )}

              {priorityFilter !== "ALL" && (
                <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-[10px] font-black text-gray-600">
                  {priorityFilter}
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setCategoryFilter("ALL");
                  setPriorityFilter("ALL");
                }}
                className="ml-auto text-[10px] font-black text-gray-400 transition hover:text-[#635BFF]"
              >
                Clear all
              </button>
            </div>
          )}
        </section>

        {/* SUPPORT WORKSPACE */}

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_480px]">
          {/* TICKETS */}

          <section
            className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
              mobileDetailOpen ? "hidden xl:block" : "block"
            }`}
          >
            <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#635BFF]">
                    Inbox
                  </p>

                  <h2 className="mt-1 text-lg font-black tracking-tight text-gray-950">
                    Support tickets
                  </h2>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    {filteredTickets.length}{" "}
                    {filteredTickets.length === 1
                      ? "ticket"
                      : "tickets"}{" "}
                    in this view
                  </p>
                </div>

                <div className="hidden rounded-xl bg-gray-50 px-3 py-2 sm:block">
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Queue
                  </p>

                  <p className="mt-0.5 text-xs font-black text-gray-700">
                    {stats.open + stats.inProgress} active
                  </p>
                </div>
              </div>
            </div>

            {loading ? (
              <LoadingTickets />
            ) : filteredTickets.length === 0 ? (
              <div className="flex min-h-[480px] items-center justify-center px-6 py-16 text-center">
                <div>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-2xl font-black text-gray-400">
                    ⌕
                  </div>

                  <h3 className="mt-5 text-sm font-black text-gray-950">
                    No tickets found
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-xs font-medium leading-5 text-gray-400">
                    There are no tickets matching your current
                    search and filters.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("ALL");
                      setCategoryFilter("ALL");
                      setPriorityFilter("ALL");
                    }}
                    className="mt-5 rounded-xl bg-[#635BFF] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#5148e8]"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredTickets.map((ticket) => {
                  const selected =
                    selectedTicket?.id === ticket.id;

                  return (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() =>
                        openTicket(ticket.id)
                      }
                      className={`group relative w-full p-5 text-left transition sm:px-6 ${
                        selected
                          ? "bg-[#635BFF]/[0.045]"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      {selected && (
                        <span className="absolute bottom-0 left-0 top-0 w-1 bg-[#635BFF]" />
                      )}

                      <div className="flex gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                            selected
                              ? "bg-[#635BFF] text-white"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          #{ticket.id}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-gray-500">
                              {ticket.category}
                            </span>

                            <span
                              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${statusClasses(
                                ticket.status,
                              )}`}
                            >
                              <StatusIcon
                                status={ticket.status}
                              />
                              {statusLabel(
                                ticket.status,
                              )}
                            </span>

                            {ticket.priority ===
                              "URGENT" && (
                              <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-red-700">
                                Urgent
                              </span>
                            )}
                          </div>

                          <h3
                            className={`mt-3 truncate text-sm font-black transition ${
                              selected
                                ? "text-[#635BFF]"
                                : "text-gray-950 group-hover:text-[#635BFF]"
                            }`}
                          >
                            {ticket.subject}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-[10px] font-bold text-gray-400">
                              User #{ticket.user_id}
                            </span>

                            <span className="h-1 w-1 rounded-full bg-gray-300" />

                            <span className="text-[10px] font-semibold text-gray-400">
                              Updated{" "}
                              {formatShortDate(
                                ticket.updated_at,
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="hidden shrink-0 sm:block">
                          <PriorityIcon
                            priority={ticket.priority}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* DETAIL */}

          <section
            className={`min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
              mobileDetailOpen
                ? "block"
                : "hidden xl:block"
            }`}
          >
            {!selectedTicket ? (
              <div className="flex min-h-[600px] items-center justify-center px-6 text-center">
                <div>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-2xl font-black text-[#635BFF]">
                    ◎
                  </div>

                  <p className="mt-5 text-[10px] font-black uppercase tracking-[0.16em] text-[#635BFF]">
                    Ticket workspace
                  </p>

                  <h3 className="mt-2 text-lg font-black text-gray-950">
                    Select a conversation
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-xs font-medium leading-5 text-gray-400">
                    Select a ticket from the support inbox to
                    view the conversation and manage it.
                  </p>
                </div>
              </div>
            ) : detailLoading ? (
              <div className="animate-pulse p-6">
                <div className="h-4 w-24 rounded bg-gray-100" />
                <div className="mt-3 h-6 w-3/4 rounded bg-gray-200" />
                <div className="mt-3 h-3 w-40 rounded bg-gray-100" />

                <div className="mt-8 h-20 rounded-2xl bg-gray-100" />
                <div className="mt-4 ml-auto h-24 max-w-[85%] rounded-2xl bg-gray-100" />
                <div className="mt-4 h-20 rounded-2xl bg-gray-100" />
              </div>
            ) : (
              <div className="flex min-h-[600px] flex-col">
                {/* DETAIL HEADER */}

                <div className="border-b border-gray-100 bg-white p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileDetailOpen(false)
                    }
                    className="mb-5 flex items-center gap-2 text-xs font-black text-gray-400 hover:text-[#635BFF] xl:hidden"
                  >
                    ← Back to tickets
                  </button>

                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#635BFF] text-xs font-black text-white">
                      #{selectedTicket.id}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${statusClasses(
                            selectedTicket.status,
                          )}`}
                        >
                          {statusLabel(
                            selectedTicket.status,
                          )}
                        </span>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${priorityClasses(
                            selectedTicket.priority,
                          )}`}
                        >
                          {selectedTicket.priority}
                        </span>
                      </div>

                      <h2 className="mt-3 text-lg font-black leading-6 tracking-tight text-gray-950">
                        {selectedTicket.subject}
                      </h2>

                      <p className="mt-1.5 text-xs font-medium text-gray-400">
                        User #{selectedTicket.user_id} ·{" "}
                        {selectedTicket.category}
                      </p>
                    </div>
                  </div>
                </div>

                {/* CONTROLS */}

                <div className="border-b border-gray-100 bg-gray-50/80 p-4 sm:p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Ticket status
                      </label>

                      <select
                        value={selectedTicket.status}
                        disabled={updatingStatus}
                        onChange={(event) =>
                          updateStatus(
                            event.target.value,
                          )
                        }
                        className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs font-black text-gray-700 outline-none transition focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
                      >
                        {STATUS_OPTIONS.filter(
                          (status) => status !== "ALL",
                        ).map((status) => (
                          <option
                            key={status}
                            value={status}
                          >
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Priority
                      </label>

                      <select
                        value={selectedTicket.priority}
                        disabled={updatingPriority}
                        onChange={(event) =>
                          updatePriority(
                            event.target.value,
                          )
                        }
                        className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs font-black text-gray-700 outline-none transition focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
                      >
                        {PRIORITY_OPTIONS.filter(
                          (priority) =>
                            priority !== "ALL",
                        ).map((priority) => (
                          <option
                            key={priority}
                            value={priority}
                          >
                            {priority}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* META */}

                <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Created
                      </p>

                      <p className="mt-1 text-xs font-bold text-gray-700">
                        {formatDate(
                          selectedTicket.created_at,
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Last updated
                      </p>

                      <p className="mt-1 text-xs font-bold text-gray-700">
                        {formatDate(
                          selectedTicket.updated_at,
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* MESSAGES */}

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#fafafd] p-5 sm:p-6">
                  {selectedTicket.messages?.length ? (
                    selectedTicket.messages.map(
                      (message) => {
                        const isAdmin =
                          message.sender_role === "ADMIN";

                        return (
                          <div
                            key={message.id}
                            className={`flex ${
                              isAdmin
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[88%] sm:max-w-[82%] ${
                                isAdmin
                                  ? "items-end"
                                  : "items-start"
                              }`}
                            >
                              <div
                                className={`mb-1.5 flex items-center gap-2 ${
                                  isAdmin
                                    ? "justify-end"
                                    : ""
                                }`}
                              >
                                <span className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
                                  {isAdmin
                                    ? "PayNova Support"
                                    : "Customer"}
                                </span>

                                <span className="text-[9px] font-medium text-gray-300">
                                  {formatDate(
                                    message.created_at,
                                  )}
                                </span>
                              </div>

                              <div
                                className={`rounded-2xl px-4 py-3.5 shadow-sm ${
                                  isAdmin
                                    ? "rounded-br-md bg-[#635BFF] text-white"
                                    : "rounded-bl-md border border-gray-200 bg-white text-gray-800"
                                }`}
                              >
                                <p
                                  className={`whitespace-pre-wrap text-xs font-medium leading-5 ${
                                    isAdmin
                                      ? "text-white"
                                      : "text-gray-700"
                                  }`}
                                >
                                  {message.message}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      },
                    )
                  ) : (
                    <div className="flex min-h-[260px] items-center justify-center text-center">
                      <div>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                          ○
                        </div>

                        <p className="mt-3 text-xs font-black text-gray-700">
                          No messages yet
                        </p>

                        <p className="mt-1 text-[10px] font-medium text-gray-400">
                          Start the conversation below.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* REPLY */}

                {selectedTicket.status !== "CLOSED" ? (
                  <div className="border-t border-gray-200 bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <label className="text-[9px] font-black uppercase tracking-[0.14em] text-gray-400">
                        Reply to customer
                      </label>

                      <span className="text-[9px] font-bold text-gray-300">
                        {reply.length}/2000
                      </span>
                    </div>

                    <textarea
                      value={reply}
                      maxLength={2000}
                      onChange={(event) =>
                        setReply(event.target.value)
                      }
                      rows={4}
                      placeholder="Write a clear and helpful response..."
                      className="mt-2 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs font-medium leading-5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                    />

                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[9px] font-medium leading-4 text-gray-400">
                        Keep responses clear, professional and
                        focused on resolving the customer&apos;s
                        issue.
                      </p>

                      <button
                        type="button"
                        onClick={sendReply}
                        disabled={
                          replying || !reply.trim()
                        }
                        className="h-10 shrink-0 rounded-xl bg-[#635BFF] px-5 text-xs font-black text-white shadow-sm transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {replying
                          ? "Sending..."
                          : "Send reply"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-gray-200 bg-gray-50 p-5">
                    <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-black text-gray-500">
                        ✓
                      </div>

                      <div>
                        <p className="text-xs font-black text-gray-900">
                          Ticket closed
                        </p>

                        <p className="mt-1 text-[10px] font-medium leading-4 text-gray-400">
                          This conversation is closed and can no
                          longer receive additional replies.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}