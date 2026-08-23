"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  getAdminSupportTicket,
  getAdminSupportTickets,
  replyToAdminSupportTicket,
  updateAdminSupportTicketPriority,
  updateAdminSupportTicketStatus,
  type SupportMessage,
  type SupportTicket,
  type SupportTicketDetail,
} from "@/lib/api";

/* ============================================================
   TYPES
============================================================ */

type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

type TicketPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "URGENT";

/* ============================================================
   CONSTANTS
============================================================ */

const STATUS_OPTIONS: TicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

const CATEGORY_OPTIONS = [
  "General",
  "Deposit",
  "Withdrawal",
  "Investment",
  "Task",
  "Account",
  "Technical",
];

const PRIORITY_OPTIONS: TicketPriority[] = [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
];

/* ============================================================
   HELPERS
============================================================ */

function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatShortDate(value?: string | null) {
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
  }).format(date);
}

function labelize(value: string) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function getStatusClasses(status: string) {
  switch (String(status).toUpperCase()) {
    case "OPEN":
      return "border-blue-400/20 bg-blue-400/10 text-blue-300";

    case "IN_PROGRESS":
      return "border-violet-400/20 bg-violet-400/10 text-violet-300";

    case "RESOLVED":
      return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";

    case "CLOSED":
      return "border-white/10 bg-white/[0.04] text-white/35";

    default:
      return "border-white/10 bg-white/[0.04] text-white/35";
  }
}

function getPriorityClasses(priority: string) {
  switch (String(priority).toUpperCase()) {
    case "URGENT":
      return "border-red-400/20 bg-red-400/10 text-red-300";

    case "HIGH":
      return "border-orange-400/20 bg-orange-400/10 text-orange-300";

    case "NORMAL":
      return "border-blue-400/20 bg-blue-400/10 text-blue-300";

    case "LOW":
      return "border-white/10 bg-white/[0.04] text-white/35";

    default:
      return "border-white/10 bg-white/[0.04] text-white/35";
  }
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicketDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [categoryFilter, setCategoryFilter] =
    useState("ALL");

  const [priorityFilter, setPriorityFilter] =
    useState("ALL");

  const [search, setSearch] = useState("");

  const [reply, setReply] = useState("");

  const [replying, setReplying] =
    useState(false);

  const [updatingStatus, setUpdatingStatus] =
    useState(false);

  const [updatingPriority, setUpdatingPriority] =
    useState(false);

  const [mobileDetailOpen, setMobileDetailOpen] =
    useState(false);

  /* ==========================================================
     LOAD TICKETS
  ========================================================== */

  async function loadTickets(
    options: {
      showLoading?: boolean;
    } = {},
  ) {
    const showLoading =
      options.showLoading ?? true;

    try {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      const data =
        await getAdminSupportTickets({
          status:
            statusFilter !== "ALL"
              ? statusFilter
              : undefined,

          category:
            categoryFilter !== "ALL"
              ? categoryFilter
              : undefined,

          priority:
            priorityFilter !== "ALL"
              ? priorityFilter
              : undefined,
        });

      setTickets(
        Array.isArray(data)
          ? data
          : [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load support tickets.",
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadTickets();
  }, [
    statusFilter,
    categoryFilter,
    priorityFilter,
  ]);

  /* ==========================================================
     OPEN TICKET
  ========================================================== */

  async function openTicket(
    ticketId: number,
  ) {
    try {
      setDetailLoading(true);
      setError("");
      setSuccess("");
      setMobileDetailOpen(true);

      const data =
        await getAdminSupportTicket(
          ticketId,
        );

      setSelectedTicket(data);
      setReply("");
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

  /* ==========================================================
     STATUS
  ========================================================== */

  async function updateStatus(
    status: TicketStatus,
  ) {
    if (!selectedTicket) {
      return;
    }

    try {
      setUpdatingStatus(true);
      setError("");
      setSuccess("");

      const updated =
        await updateAdminSupportTicketStatus(
          selectedTicket.id,
          status,
        );

      setSelectedTicket(
        (previous) =>
          previous
            ? {
                ...previous,
                ...updated,
              }
            : previous,
      );

      setSuccess(
        `Ticket status changed to ${labelize(status)}.`,
      );

      await loadTickets({
        showLoading: false,
      });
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

  /* ==========================================================
     PRIORITY
  ========================================================== */

  async function updatePriority(
    priority: TicketPriority,
  ) {
    if (!selectedTicket) {
      return;
    }

    try {
      setUpdatingPriority(true);
      setError("");
      setSuccess("");

      const updated =
        await updateAdminSupportTicketPriority(
          selectedTicket.id,
          priority,
        );

      setSelectedTicket(
        (previous) =>
          previous
            ? {
                ...previous,
                ...updated,
              }
            : previous,
      );

      setSuccess(
        `Ticket priority changed to ${labelize(priority)}.`,
      );

      await loadTickets({
        showLoading: false,
      });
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

  /* ==========================================================
     REPLY
  ========================================================== */

  async function sendReply() {
    if (!selectedTicket) {
      return;
    }

    const message = reply.trim();

    if (!message) {
      setError(
        "Please enter a reply before sending.",
      );
      return;
    }

    if (selectedTicket.status === "CLOSED") {
      setError(
        "Closed support tickets cannot receive replies.",
      );
      return;
    }

    try {
      setReplying(true);
      setError("");
      setSuccess("");

      await replyToAdminSupportTicket(
        selectedTicket.id,
        message,
      );

      setReply("");

      setSuccess(
        "Reply sent successfully.",
      );

      await openTicket(
        selectedTicket.id,
      );

      await loadTickets({
        showLoading: false,
      });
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

  /* ==========================================================
     FILTERED TICKETS
  ========================================================== */

  const filteredTickets =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      if (!query) {
        return tickets;
      }

      return tickets.filter(
        (ticket) =>
          ticket.subject
            .toLowerCase()
            .includes(query) ||
          ticket.category
            .toLowerCase()
            .includes(query) ||
          ticket.status
            .toLowerCase()
            .includes(query) ||
          ticket.priority
            .toLowerCase()
            .includes(query) ||
          String(ticket.id).includes(
            query,
          ) ||
          String(ticket.user_id).includes(
            query,
          ),
      );
    }, [tickets, search]);

  /* ==========================================================
     STATS
  ========================================================== */

  const stats = useMemo(
    () => ({
      total: tickets.length,

      open: tickets.filter(
        (ticket) =>
          ticket.status === "OPEN",
      ).length,

      inProgress: tickets.filter(
        (ticket) =>
          ticket.status === "IN_PROGRESS",
      ).length,

      urgent: tickets.filter(
        (ticket) =>
          ticket.priority === "URGENT",
      ).length,

      resolved: tickets.filter(
        (ticket) =>
          ticket.status === "RESOLVED",
      ).length,
    }),
    [tickets],
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ========================================================
          BACKGROUND
      ======================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[430px] w-[430px] rounded-full bg-violet-600/10 blur-[130px]" />

        <div className="absolute right-[-100px] top-[28%] h-[380px] w-[380px] rounded-full bg-blue-500/5 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[42%] h-[360px] w-[360px] rounded-full bg-emerald-500/5 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.028]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                  ?
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="text-[10px] font-bold text-white/25">
                    Customer support
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    Support center
                  </span>

                  <span className="rounded-full border border-blue-400/15 bg-blue-400/5 px-2.5 py-1.5 text-[9px] font-black text-blue-300">
                    Live ticket queue
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Support management.
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Resolve customer conversations, prioritize issues,
                  update ticket states, and keep every support request
                  moving toward resolution.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </a>

              <a
                href="/admin/users"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Users
              </a>

              <button
                type="button"
                onClick={() =>
                  void loadTickets()
                }
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshIcon />

                {loading
                  ? "Refreshing..."
                  : "Refresh tickets"}
              </button>
            </div>
          </div>
        </header>

        {/* ====================================================
            ALERTS
        ==================================================== */}

        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() =>
              setError("")
            }
          />
        )}

        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() =>
              setSuccess("")
            }
          />
        )}

        {/* ====================================================
            STATS
        ==================================================== */}

        <section>
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
              Support overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              Ticket activity
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/30">
              Current ticket volume and priority across the support queue.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <OverviewCard
              label="Total tickets"
              value={stats.total}
              description="Tickets in current view"
              icon="▣"
              tone="purple"
            />

            <OverviewCard
              label="Open"
              value={stats.open}
              description="Waiting for support"
              icon="○"
              tone="blue"
            />

            <OverviewCard
              label="In progress"
              value={stats.inProgress}
              description="Currently being handled"
              icon="◌"
              tone="violet"
            />

            <OverviewCard
              label="Resolved"
              value={stats.resolved}
              description="Successfully resolved"
              icon="✓"
              tone="green"
            />

            <OverviewCard
              label="Urgent"
              value={stats.urgent}
              description="Needs immediate attention"
              icon="!"
              tone="red"
            />
          </div>
        </section>

        {/* ====================================================
            FILTER BAR
        ==================================================== */}

        <section className="mt-6 rounded-[26px] border border-white/10 bg-white/[0.035] p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                Ticket directory
              </p>

              <h2 className="mt-1 text-lg font-black">
                Find a conversation
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[320px_170px_180px_170px]">
              <div className="relative">
                <SearchIcon />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search tickets, users or subjects..."
                  className="h-11 w-full rounded-xl border border-white/10 bg-black/15 pl-10 pr-4 text-xs font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>

              <DarkSelect
                value={statusFilter}
                onChange={
                  setStatusFilter
                }
              >
                <option
                  value="ALL"
                  className="bg-[#111514]"
                >
                  All statuses
                </option>

                {STATUS_OPTIONS.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                      className="bg-[#111514]"
                    >
                      {labelize(status)}
                    </option>
                  ),
                )}
              </DarkSelect>

              <DarkSelect
                value={categoryFilter}
                onChange={
                  setCategoryFilter
                }
              >
                <option
                  value="ALL"
                  className="bg-[#111514]"
                >
                  All categories
                </option>

                {CATEGORY_OPTIONS.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                      className="bg-[#111514]"
                    >
                      {category}
                    </option>
                  ),
                )}
              </DarkSelect>

              <DarkSelect
                value={priorityFilter}
                onChange={
                  setPriorityFilter
                }
              >
                <option
                  value="ALL"
                  className="bg-[#111514]"
                >
                  All priorities
                </option>

                {PRIORITY_OPTIONS.map(
                  (priority) => (
                    <option
                      key={priority}
                      value={priority}
                      className="bg-[#111514]"
                    >
                      {labelize(priority)}
                    </option>
                  ),
                )}
              </DarkSelect>
            </div>
          </div>

          {(statusFilter !== "ALL" ||
            categoryFilter !== "ALL" ||
            priorityFilter !== "ALL" ||
            search) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
              <span className="text-[9px] font-black uppercase tracking-[0.14em] text-white/20">
                Active filters
              </span>

              {search && (
                <span className="rounded-lg border border-violet-400/15 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black text-violet-300">
                  Search: {search}
                </span>
              )}

              {statusFilter !== "ALL" && (
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[9px] font-black text-white/45">
                  {labelize(
                    statusFilter,
                  )}
                </span>
              )}

              {categoryFilter !== "ALL" && (
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[9px] font-black text-white/45">
                  {categoryFilter}
                </span>
              )}

              {priorityFilter !== "ALL" && (
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[9px] font-black text-white/45">
                  {labelize(
                    priorityFilter,
                  )}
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
                className="ml-auto text-[9px] font-black text-white/25 transition hover:text-violet-300"
              >
                Clear all
              </button>
            </div>
          )}
        </section>

        {/* ====================================================
            WORKSPACE
        ==================================================== */}

        <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_480px]">
          {/* TICKET LIST */}

          <section
            className={[
              "overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]",
              mobileDetailOpen
                ? "hidden xl:block"
                : "block",
            ].join(" ")}
          >
            <div className="border-b border-white/[0.07] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                    Inbox
                  </p>

                  <h2 className="mt-1 text-lg font-black">
                    Support tickets
                  </h2>

                  <p className="mt-1 text-[10px] text-white/25">
                    {filteredTickets.length}{" "}
                    {filteredTickets.length === 1
                      ? "ticket"
                      : "tickets"}{" "}
                    in this view
                  </p>
                </div>

                <div className="hidden rounded-xl border border-white/10 bg-black/10 px-3 py-2 sm:block">
                  <p className="text-[8px] font-black uppercase tracking-[0.13em] text-white/20">
                    Active queue
                  </p>

                  <p className="mt-0.5 text-xs font-black text-white/60">
                    {stats.open +
                      stats.inProgress}
                  </p>
                </div>
              </div>
            </div>

            {loading ? (
              <LoadingTickets />
            ) : filteredTickets.length ===
              0 ? (
              <EmptyTickets
                onClear={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setCategoryFilter("ALL");
                  setPriorityFilter("ALL");
                }}
              />
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {filteredTickets.map(
                  (ticket) => {
                    const selected =
                      selectedTicket?.id ===
                      ticket.id;

                    return (
                      <TicketListItem
                        key={
                          ticket.id
                        }
                        ticket={
                          ticket
                        }
                        selected={
                          selected
                        }
                        onClick={() =>
                          void openTicket(
                            ticket.id,
                          )
                        }
                      />
                    );
                  },
                )}
              </div>
            )}
          </section>

          {/* DETAIL */}

          <section
            className={[
              "min-w-0 overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]",
              mobileDetailOpen
                ? "block"
                : "hidden xl:block",
            ].join(" ")}
          >
            {!selectedTicket ? (
              <EmptyDetail />
            ) : detailLoading ? (
              <DetailSkeleton />
            ) : (
              <TicketDetail
                ticket={selectedTicket}
                reply={reply}
                replying={replying}
                updatingStatus={
                  updatingStatus
                }
                updatingPriority={
                  updatingPriority
                }
                onReplyChange={
                  setReply
                }
                onStatusChange={
                  updateStatus
                }
                onPriorityChange={
                  updatePriority
                }
                onSendReply={
                  sendReply
                }
                onBack={() =>
                  setMobileDetailOpen(
                    false,
                  )
                }
              />
            )}
          </section>
        </div>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Customer support control center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/admin/tasks"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Tasks
            </a>

            <a
              href="/admin/settings"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Settings
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}

/* ============================================================
   OVERVIEW CARD
============================================================ */

function OverviewCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string;
  value: number;
  description: string;
  icon: string;
  tone:
    | "purple"
    | "blue"
    | "violet"
    | "green"
    | "red";
}) {
  const classes = {
    purple:
      "bg-violet-400/10 text-violet-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    violet:
      "bg-fuchsia-400/10 text-fuchsia-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    red:
      "bg-red-400/10 text-red-300",
  }[tone];

  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-[-0.045em] text-white">
            {value.toLocaleString(
              "en-NG",
            )}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${classes}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TICKET LIST ITEM
============================================================ */

function TicketListItem({
  ticket,
  selected,
  onClick,
}: {
  ticket: SupportTicket;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group relative w-full p-4 text-left transition sm:p-5",
        selected
          ? "bg-violet-500/[0.055]"
          : "hover:bg-white/[0.025]",
      ].join(" ")}
    >
      {selected && (
        <span className="absolute bottom-0 left-0 top-0 w-1 bg-violet-500" />
      )}

      <div className="flex gap-3.5">
        <div
          className={[
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[9px] font-black",
            selected
              ? "bg-violet-500 text-white shadow-lg shadow-violet-500/15"
              : "bg-white/[0.05] text-white/35",
          ].join(" ")}
        >
          #{ticket.id}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.08em] text-white/35">
              {ticket.category}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${getStatusClasses(
                ticket.status,
              )}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  ticket.status === "OPEN"
                    ? "bg-blue-400"
                    : ticket.status ===
                        "IN_PROGRESS"
                      ? "bg-violet-400"
                      : ticket.status ===
                          "RESOLVED"
                        ? "bg-emerald-400"
                        : "bg-white/25"
                }`}
              />

              {labelize(
                ticket.status,
              )}
            </span>

            {ticket.priority ===
              "URGENT" && (
              <span className="rounded-full border border-red-400/20 bg-red-400/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.08em] text-red-300">
                Urgent
              </span>
            )}
          </div>

          <h3
            className={[
              "mt-3 truncate text-sm font-black transition",
              selected
                ? "text-violet-300"
                : "text-white/75 group-hover:text-violet-300",
            ].join(" ")}
          >
            {ticket.subject}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[9px] font-bold text-white/25">
              User #{ticket.user_id}
            </span>

            <span className="h-1 w-1 rounded-full bg-white/15" />

            <span className="text-[9px] font-semibold text-white/20">
              Updated{" "}
              {formatShortDate(
                ticket.updated_at,
              )}
            </span>
          </div>
        </div>

        <div className="hidden shrink-0 sm:block">
          <PriorityBadge
            priority={
              ticket.priority
            }
            compact
          />
        </div>
      </div>
    </button>
  );
}

/* ============================================================
   TICKET DETAIL
============================================================ */

function TicketDetail({
  ticket,
  reply,
  replying,
  updatingStatus,
  updatingPriority,
  onReplyChange,
  onStatusChange,
  onPriorityChange,
  onSendReply,
  onBack,
}: {
  ticket: SupportTicketDetail;
  reply: string;
  replying: boolean;
  updatingStatus: boolean;
  updatingPriority: boolean;
  onReplyChange: (
    value: string,
  ) => void;
  onStatusChange: (
    value: TicketStatus,
  ) => void;
  onPriorityChange: (
    value: TicketPriority,
  ) => void;
  onSendReply: () => void;
  onBack: () => void;
}) {
  const isClosed =
    ticket.status === "CLOSED";

  return (
    <div className="flex min-h-[650px] flex-col">
      {/* HEADER */}

      <div className="border-b border-white/[0.07] p-5 sm:p-6">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 flex items-center gap-2 text-xs font-black text-white/30 transition hover:text-violet-300 xl:hidden"
        >
          ← Back to tickets
        </button>

        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-[9px] font-black text-white shadow-lg shadow-violet-500/15">
            #{ticket.id}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                status={ticket.status}
              />

              <PriorityBadge
                priority={ticket.priority}
              />
            </div>

            <h2 className="mt-3 text-lg font-black leading-6 tracking-tight text-white/85">
              {ticket.subject}
            </h2>

            <p className="mt-1.5 text-[10px] font-medium text-white/25">
              User #{ticket.user_id} ·{" "}
              {ticket.category}
            </p>
          </div>
        </div>
      </div>

      {/* CONTROLS */}

      <div className="border-b border-white/[0.07] bg-black/[0.08] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <ControlField label="Ticket status">
            <select
              value={
                ticket.status
              }
              disabled={
                updatingStatus
              }
              onChange={(event) =>
                onStatusChange(
                  event.target
                    .value as TicketStatus,
                )
              }
              className="h-10 w-full rounded-xl border border-white/10 bg-[#111514] px-3 text-[10px] font-black text-white/65 outline-none focus:border-violet-400/40"
            >
              {STATUS_OPTIONS.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                    className="bg-[#111514]"
                  >
                    {labelize(
                      status,
                    )}
                  </option>
                ),
              )}
            </select>
          </ControlField>

          <ControlField label="Priority">
            <select
              value={
                ticket.priority
              }
              disabled={
                updatingPriority
              }
              onChange={(event) =>
                onPriorityChange(
                  event.target
                    .value as TicketPriority,
                )
              }
              className="h-10 w-full rounded-xl border border-white/10 bg-[#111514] px-3 text-[10px] font-black text-white/65 outline-none focus:border-violet-400/40"
            >
              {PRIORITY_OPTIONS.map(
                (priority) => (
                  <option
                    key={priority}
                    value={priority}
                    className="bg-[#111514]"
                  >
                    {labelize(
                      priority,
                    )}
                  </option>
                ),
              )}
            </select>
          </ControlField>
        </div>
      </div>

      {/* META */}

      <div className="grid grid-cols-2 border-b border-white/[0.07]">
        <MetaCell
          label="Created"
          value={formatDate(
            ticket.created_at,
          )}
        />

        <MetaCell
          label="Last updated"
          value={formatDate(
            ticket.updated_at,
          )}
        />
      </div>

      {/* MESSAGES */}

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-black/[0.06] p-4 sm:p-5">
        {ticket.messages?.length ? (
          ticket.messages.map(
            (message) => {
              const isAdmin =
                String(
                  message.sender_role,
                ).toUpperCase() ===
                "ADMIN";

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
                    className={`max-w-[90%] sm:max-w-[82%] ${
                      isAdmin
                        ? "items-end"
                        : "items-start"
                    }`}
                  >
                    <div
                      className={`mb-1.5 flex flex-wrap items-center gap-2 ${
                        isAdmin
                          ? "justify-end"
                          : ""
                      }`}
                    >
                      <span className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
                        {isAdmin
                          ? "PayNova Support"
                          : "Customer"}
                      </span>

                      <span className="text-[8px] font-medium text-white/15">
                        {formatDate(
                          message.created_at,
                        )}
                      </span>
                    </div>

                    <div
                      className={[
                        "rounded-2xl px-4 py-3.5 shadow-sm",
                        isAdmin
                          ? "rounded-br-md bg-violet-500 text-white"
                          : "rounded-bl-md border border-white/10 bg-white/[0.05] text-white/65",
                      ].join(" ")}
                    >
                      <p
                        className={`whitespace-pre-wrap text-xs font-medium leading-5 ${
                          isAdmin
                            ? "text-white"
                            : "text-white/60"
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
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-white/20">
                ○
              </div>

              <p className="mt-3 text-xs font-black text-white/55">
                No messages yet
              </p>

              <p className="mt-1 text-[9px] text-white/20">
                Start the conversation below.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* REPLY */}

      {isClosed ? (
        <div className="border-t border-white/[0.07] bg-black/[0.08] p-4 sm:p-5">
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-sm font-black text-emerald-300">
              ✓
            </div>

            <div>
              <p className="text-xs font-black text-white/65">
                Ticket closed
              </p>

              <p className="mt-1 text-[9px] font-medium leading-5 text-white/25">
                This conversation is closed and cannot receive
                additional replies.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-t border-white/[0.07] bg-black/[0.08] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <label className="text-[9px] font-black uppercase tracking-[0.14em] text-white/30">
              Reply to customer
            </label>

            <span className="text-[8px] font-bold text-white/15">
              {reply.length}/2000
            </span>
          </div>

          <textarea
            value={reply}
            maxLength={2000}
            onChange={(event) =>
              onReplyChange(
                event.target.value,
              )
            }
            rows={4}
            placeholder="Write a clear and helpful response..."
            className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/15 px-4 py-3 text-xs font-medium leading-5 text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
          />

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-[9px] leading-4 text-white/20">
              Keep replies clear, professional, and focused on resolving
              the customer's issue.
            </p>

            <button
              type="button"
              onClick={onSendReply}
              disabled={
                replying ||
                !reply.trim()
              }
              className="min-h-10 shrink-0 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {replying
                ? "Sending..."
                : "Send reply"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   CONTROL FIELD
============================================================ */

function ControlField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
        {label}
      </label>

      {children}
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${getStatusClasses(
        status,
      )}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "OPEN"
            ? "bg-blue-400"
            : status === "IN_PROGRESS"
              ? "bg-violet-400"
              : status === "RESOLVED"
                ? "bg-emerald-400"
                : "bg-white/25"
        }`}
      />

      {labelize(status)}
    </span>
  );
}

/* ============================================================
   PRIORITY BADGE
============================================================ */

function PriorityBadge({
  priority,
  compact = false,
}: {
  priority: string;
  compact?: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border text-[8px] font-black uppercase tracking-[0.08em]",
        compact
          ? "px-2 py-1"
          : "px-2.5 py-1",
        getPriorityClasses(
          priority,
        ),
      ].join(" ")}
    >
      <span>
        {priority === "URGENT"
          ? "!"
          : priority === "HIGH"
            ? "↑"
            : priority === "NORMAL"
              ? "•"
              : "↓"}
      </span>

      {labelize(priority)}
    </span>
  );
}

/* ============================================================
   META
============================================================ */

function MetaCell({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-r border-white/[0.07] p-4 last:border-r-0 sm:p-5">
      <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
        {label}
      </p>

      <p className="mt-1 text-[10px] font-black text-white/50">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   DARK SELECT
============================================================ */

function DarkSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (
    value: string,
  ) => void;
  children: ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) =>
        onChange(
          event.target.value,
        )
      }
      className="h-11 w-full rounded-xl border border-white/10 bg-black/15 px-3.5 text-xs font-black text-white/65 outline-none transition focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
    >
      {children}
    </select>
  );
}

/* ============================================================
   ALERT
============================================================ */

function Alert({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  const success =
    type === "success";

  return (
    <div
      className={[
        "mb-5 flex items-start gap-3 rounded-[22px] border p-4",
        success
          ? "border-emerald-400/20 bg-emerald-500/[0.07]"
          : "border-red-400/20 bg-red-500/[0.07]",
      ].join(" ")}
      role="alert"
    >
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black",
          success
            ? "bg-emerald-400/10 text-emerald-300"
            : "bg-red-400/10 text-red-300",
        ].join(" ")}
      >
        {success
          ? "✓"
          : "!"}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-black ${
            success
              ? "text-emerald-300"
              : "text-red-300"
          }`}
        >
          {success
            ? "Operation completed"
            : "Action unavailable"}
        </p>

        <p
          className={`mt-1 break-words text-[11px] leading-5 ${
            success
              ? "text-emerald-200/55"
              : "text-red-200/55"
          }`}
        >
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="text-lg font-bold text-white/25 transition hover:text-white/70"
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

/* ============================================================
   EMPTY TICKETS
============================================================ */

function EmptyTickets({
  onClear,
}: {
  onClear: () => void;
}) {
  return (
    <div className="flex min-h-[480px] items-center justify-center px-6 py-16 text-center">
      <div>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-400/10 text-2xl font-black text-violet-300">
          ⌕
        </div>

        <h3 className="mt-5 text-sm font-black text-white/75">
          No tickets found
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-xs font-medium leading-5 text-white/25">
          There are no support tickets matching the current search and
          filters.
        </p>

        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-xl bg-violet-500 px-5 py-2.5 text-xs font-black text-white transition hover:bg-violet-400"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY DETAIL
============================================================ */

function EmptyDetail() {
  return (
    <div className="flex min-h-[650px] items-center justify-center px-6 text-center">
      <div>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-400/10 text-2xl font-black text-violet-300">
          ◎
        </div>

        <p className="mt-5 text-[9px] font-black uppercase tracking-[0.16em] text-violet-300">
          Ticket workspace
        </p>

        <h3 className="mt-2 text-lg font-black">
          Select a conversation
        </h3>

        <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-white/25">
          Select a ticket from the support inbox to view the conversation
          and manage it.
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   LOADING TICKETS
============================================================ */

function LoadingTickets() {
  return (
    <div className="divide-y divide-white/[0.06]">
      {Array.from({
        length: 6,
      }).map((_, index) => (
        <div
          key={index}
          className="p-5"
        >
          <div className="animate-pulse">
            <div className="flex gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-white/[0.05]" />

              <div className="flex-1">
                <div className="h-3 w-20 rounded bg-white/[0.05]" />

                <div className="mt-3 h-4 w-3/4 rounded bg-white/[0.05]" />

                <div className="mt-2 h-3 w-28 rounded bg-white/[0.04]" />
              </div>

              <div className="hidden h-6 w-20 rounded-full bg-white/[0.04] sm:block" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   DETAIL SKELETON
============================================================ */

function DetailSkeleton() {
  return (
    <div className="animate-pulse p-5 sm:p-6">
      <div className="h-4 w-24 rounded bg-white/[0.05]" />

      <div className="mt-3 h-6 w-3/4 rounded bg-white/[0.06]" />

      <div className="mt-3 h-3 w-40 rounded bg-white/[0.04]" />

      <div className="mt-7 h-20 rounded-2xl bg-white/[0.04]" />

      <div className="mt-4 ml-auto h-24 max-w-[85%] rounded-2xl bg-white/[0.04]" />

      <div className="mt-4 h-20 rounded-2xl bg-white/[0.04]" />

      <div className="mt-4 ml-auto h-28 max-w-[80%] rounded-2xl bg-white/[0.04]" />
    </div>
  );
}

/* ============================================================
   ICONS
============================================================ */

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle
        cx="11"
        cy="11"
        r="6.5"
      />

      <path
        d="m16 16 4 4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M20 11a8.1 8.1 0 0 0-15.5-2M4 5v4h4M4 13a8.1 8.1 0 0 0 15.5 2M20 19v-4h-4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}