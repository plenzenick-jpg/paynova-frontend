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
  return new Date(value).toLocaleString();
}

function statusClasses(status: string) {
  switch (status) {
    case "OPEN":
      return "bg-blue-50 text-blue-700 border-blue-100";

    case "IN_PROGRESS":
      return "bg-purple-50 text-purple-700 border-purple-100";

    case "RESOLVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-100";

    case "CLOSED":
      return "bg-gray-100 text-gray-600 border-gray-200";

    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

function priorityClasses(priority: string) {
  switch (priority) {
    case "URGENT":
      return "bg-red-50 text-red-700 border-red-100";

    case "HIGH":
      return "bg-orange-50 text-orange-700 border-orange-100";

    case "NORMAL":
      return "bg-blue-50 text-blue-700 border-blue-100";

    case "LOW":
      return "bg-gray-100 text-gray-600 border-gray-200";

    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
        {label}
      </p>

      <p className="mt-2 text-3xl font-black tracking-tight text-gray-950">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-gray-400">
        {description}
      </p>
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
  const [updatingPriority, setUpdatingPriority] = useState(false);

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
        data?.detail || "Unable to complete this request.",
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
        `/api/admin/support/tickets${query ? `?${query}` : ""}`,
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
    if (!selectedTicket) {
      return;
    }

    try {
      setUpdatingStatus(true);
      setError("");

      const data = await apiRequest(
        `/api/admin/support/tickets/${selectedTicket.id}/status`,
        {
          method: "PUT",
          body: JSON.stringify({
            status,
          }),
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
    if (!selectedTicket) {
      return;
    }

    try {
      setUpdatingPriority(true);
      setError("");

      const data = await apiRequest(
        `/api/admin/support/tickets/${selectedTicket.id}/priority`,
        {
          method: "PUT",
          body: JSON.stringify({
            priority,
          }),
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
    if (!selectedTicket) {
      return;
    }

    const message = reply.trim();

    if (!message) {
      setError("Please enter a reply.");
      return;
    }

    try {
      setReplying(true);
      setError("");

      await apiRequest(
        `/api/admin/support/tickets/${selectedTicket.id}/reply`,
        {
          method: "POST",
          body: JSON.stringify({
            message,
          }),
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

    if (!query) {
      return tickets;
    }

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
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}

      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                    Customer support
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Support Management
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Manage customer support requests, respond to
                  users, and keep unresolved issues moving.
                </p>
              </div>

              <button
                type="button"
                onClick={loadTickets}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-700 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF]"
              >
                Refresh tickets
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* ERROR */}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-black text-red-800">
                Support action failed
              </p>

              <p className="mt-1 text-sm font-medium text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* STATS */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total tickets"
              value={stats.total}
              description="Tickets in current view"
            />

            <StatCard
              label="Open"
              value={stats.open}
              description="Waiting for support"
            />

            <StatCard
              label="In progress"
              value={stats.inProgress}
              description="Currently being handled"
            />

            <StatCard
              label="Urgent"
              value={stats.urgent}
              description="Requires priority attention"
            />
          </div>

          {/* FILTERS */}

          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="grid gap-3 lg:grid-cols-[minmax(250px,1fr)_repeat(3,180px)]">
              <div className="relative">
                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search tickets, users or subjects..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-[#635BFF] focus:bg-white"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status === "ALL"
                      ? "All statuses"
                      : status.replace("_", " ")}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value)
                }
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-[#635BFF] focus:bg-white"
              >
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {category === "ALL"
                      ? "All categories"
                      : category}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value)
                }
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-gray-700 outline-none focus:border-[#635BFF] focus:bg-white"
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority === "ALL"
                      ? "All priorities"
                      : priority}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* CONTENT */}

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_460px]">
            {/* TICKET LIST */}

            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-5 py-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-black text-gray-950">
                      Support tickets
                    </h2>

                    <p className="mt-1 text-xs font-medium text-gray-400">
                      {filteredTickets.length} ticket
                      {filteredTickets.length === 1
                        ? ""
                        : "s"} found
                    </p>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="divide-y divide-gray-100">
                  {Array.from({ length: 6 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-[110px] animate-pulse bg-white"
                      />
                    ),
                  )}
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-xl font-black text-gray-400">
                    ?
                  </div>

                  <h3 className="mt-4 text-sm font-black text-gray-900">
                    No support tickets found
                  </h3>

                  <p className="mx-auto mt-1 max-w-sm text-xs font-medium leading-5 text-gray-400">
                    Try changing your filters or search terms.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredTickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => openTicket(ticket.id)}
                      className={[
                        "group w-full p-5 text-left transition hover:bg-gray-50",
                        selectedTicket?.id === ticket.id
                          ? "bg-[#635BFF]/5"
                          : "",
                      ].join(" ")}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                              #{ticket.id}
                            </span>

                            <span className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[10px] font-black text-gray-500">
                              {ticket.category}
                            </span>

                            <span
                              className={`rounded-full border px-2.5 py-1 text-[10px] font-black ${statusClasses(
                                ticket.status,
                              )}`}
                            >
                              {ticket.status.replace("_", " ")}
                            </span>

                            <span
                              className={`rounded-full border px-2.5 py-1 text-[10px] font-black ${priorityClasses(
                                ticket.priority,
                              )}`}
                            >
                              {ticket.priority}
                            </span>
                          </div>

                          <h3 className="mt-3 truncate text-sm font-black text-gray-950 group-hover:text-[#635BFF]">
                            {ticket.subject}
                          </h3>

                          <p className="mt-1 text-xs font-medium text-gray-400">
                            User #{ticket.user_id}
                          </p>
                        </div>

                        <div className="shrink-0 text-left sm:text-right">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Updated
                          </p>

                          <p className="mt-1 text-xs font-semibold text-gray-600">
                            {formatDate(ticket.updated_at)}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* TICKET DETAIL */}

            <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              {!selectedTicket ? (
                <div className="flex min-h-[500px] items-center justify-center px-6 text-center">
                  <div>
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-xl font-black text-[#635BFF]">
                      ?
                    </div>

                    <h3 className="mt-4 text-sm font-black text-gray-950">
                      Select a ticket
                    </h3>

                    <p className="mt-1 max-w-xs text-xs font-medium leading-5 text-gray-400">
                      Choose a support ticket to view its details
                      and respond to the customer.
                    </p>
                  </div>
                </div>
              ) : detailLoading ? (
                <div className="animate-pulse p-6">
                  <div className="h-6 w-2/3 rounded bg-gray-200" />
                  <div className="mt-3 h-4 w-1/3 rounded bg-gray-100" />
                  <div className="mt-8 h-24 rounded-2xl bg-gray-100" />
                  <div className="mt-4 h-24 rounded-2xl bg-gray-100" />
                </div>
              ) : (
                <>
                  {/* DETAIL HEADER */}

                  <div className="border-b border-gray-100 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                            Ticket #{selectedTicket.id}
                          </span>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-black ${statusClasses(
                              selectedTicket.status,
                            )}`}
                          >
                            {selectedTicket.status.replace(
                              "_",
                              " ",
                            )}
                          </span>
                        </div>

                        <h2 className="mt-3 text-lg font-black leading-6 text-gray-950">
                          {selectedTicket.subject}
                        </h2>

                        <p className="mt-1 text-xs font-medium text-gray-400">
                          User #{selectedTicket.user_id} ·{" "}
                          {selectedTicket.category}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CONTROLS */}

                  <div className="grid gap-3 border-b border-gray-100 bg-gray-50 p-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Status
                      </label>

                      <select
                        value={selectedTicket.status}
                        disabled={updatingStatus}
                        onChange={(event) =>
                          updateStatus(event.target.value)
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-black text-gray-700 outline-none focus:border-[#635BFF]"
                      >
                        {STATUS_OPTIONS.filter(
                          (status) => status !== "ALL",
                        ).map((status) => (
                          <option key={status} value={status}>
                            {status.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Priority
                      </label>

                      <select
                        value={selectedTicket.priority}
                        disabled={updatingPriority}
                        onChange={(event) =>
                          updatePriority(event.target.value)
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-black text-gray-700 outline-none focus:border-[#635BFF]"
                      >
                        {PRIORITY_OPTIONS.filter(
                          (priority) => priority !== "ALL",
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

                  {/* MESSAGES */}

                  <div className="max-h-[520px] space-y-4 overflow-y-auto p-5">
                    {selectedTicket.messages?.map(
                      (message) => {
                        const isAdmin =
                          message.sender_role === "ADMIN";

                        return (
                          <div
                            key={message.id}
                            className={[
                              "flex",
                              isAdmin
                                ? "justify-end"
                                : "justify-start",
                            ].join(" ")}
                          >
                            <div
                              className={[
                                "max-w-[90%] rounded-2xl p-4",
                                isAdmin
                                  ? "rounded-br-md bg-[#635BFF] text-white"
                                  : "rounded-bl-md bg-gray-100 text-gray-900",
                              ].join(" ")}
                            >
                              <div className="flex items-center justify-between gap-4">
                                <p
                                  className={[
                                    "text-[10px] font-black uppercase tracking-wider",
                                    isAdmin
                                      ? "text-white/70"
                                      : "text-gray-400",
                                  ].join(" ")}
                                >
                                  {isAdmin
                                    ? "Support"
                                    : "Customer"}
                                </p>

                                <p
                                  className={[
                                    "text-[9px] font-semibold",
                                    isAdmin
                                      ? "text-white/60"
                                      : "text-gray-400",
                                  ].join(" ")}
                                >
                                  {formatDate(
                                    message.created_at,
                                  )}
                                </p>
                              </div>

                              <p
                                className={[
                                  "mt-2 whitespace-pre-wrap text-xs font-medium leading-5",
                                  isAdmin
                                    ? "text-white"
                                    : "text-gray-700",
                                ].join(" ")}
                              >
                                {message.message}
                              </p>
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>

                  {/* REPLY */}

                  {selectedTicket.status !== "CLOSED" && (
                    <div className="border-t border-gray-100 p-5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Reply to customer
                      </label>

                      <textarea
                        value={reply}
                        onChange={(event) =>
                          setReply(event.target.value)
                        }
                        rows={5}
                        placeholder="Write a helpful response..."
                        className="mt-2 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                      />

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-[10px] font-medium text-gray-400">
                          Replies are added to the support conversation.
                        </p>

                        <button
                          type="button"
                          onClick={sendReply}
                          disabled={
                            replying || !reply.trim()
                          }
                          className="rounded-xl bg-[#635BFF] px-5 py-3 text-xs font-black text-white shadow-sm transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {replying
                            ? "Sending..."
                            : "Send reply"}
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedTicket.status === "CLOSED" && (
                    <div className="border-t border-gray-100 bg-gray-50 p-5">
                      <div className="rounded-xl border border-gray-200 bg-white p-4">
                        <p className="text-sm font-black text-gray-900">
                          Ticket closed
                        </p>

                        <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
                          This ticket is closed and cannot receive
                          additional replies.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}