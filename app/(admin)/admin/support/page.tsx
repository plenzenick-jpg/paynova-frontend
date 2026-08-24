"use client";

import Link from "next/link";
import {
  FormEvent,
  useMemo,
  useState,
} from "react";

/* ============================================================
   TYPES
============================================================ */

type TicketStatus =
  | "open"
  | "pending"
  | "resolved";

type Priority =
  | "low"
  | "normal"
  | "high"
  | "urgent";

type SupportTicket = {
  id: string;
  subject: string;
  user: string;
  email: string;
  category: string;
  status: TicketStatus;
  priority: Priority;
  time: string;
  preview: string;
};

/* ============================================================
   MOCK DATA
   Replace with API data when your support endpoints are ready.
============================================================ */

const initialTickets: SupportTicket[] = [
  {
    id: "PN-1048",
    subject: "Deposit has not been credited",
    user: "Daniel O.",
    email: "daniel@example.com",
    category: "Deposit",
    status: "open",
    priority: "high",
    time: "8 min ago",
    preview:
      "I made a deposit but the balance has not reflected in my wallet yet.",
  },
  {
    id: "PN-1047",
    subject: "Withdrawal request pending",
    user: "Sarah A.",
    email: "sarah@example.com",
    category: "Withdrawal",
    status: "pending",
    priority: "normal",
    time: "24 min ago",
    preview:
      "My withdrawal has been pending for some time. Please help me check it.",
  },
  {
    id: "PN-1046",
    subject: "Unable to access investment",
    user: "Michael K.",
    email: "michael@example.com",
    category: "Investment",
    status: "open",
    priority: "normal",
    time: "42 min ago",
    preview:
      "I cannot open my investment details from the dashboard.",
  },
  {
    id: "PN-1045",
    subject: "Account verification question",
    user: "Grace E.",
    email: "grace@example.com",
    category: "Account",
    status: "resolved",
    priority: "low",
    time: "1 hr ago",
    preview:
      "I wanted to know how long account verification normally takes.",
  },
  {
    id: "PN-1044",
    subject: "Task wallet balance issue",
    user: "Chris B.",
    email: "chris@example.com",
    category: "Task Wallet",
    status: "pending",
    priority: "high",
    time: "2 hrs ago",
    preview:
      "My task wallet balance appears different from what I expected.",
  },
];

/* ============================================================
   PAGE
============================================================ */

export default function AdminSupportPage() {
  const [tickets, setTickets] =
    useState<SupportTicket[]>(
      initialTickets,
    );

  const [activeFilter, setActiveFilter] =
    useState<
      "all" | TicketStatus
    >("all");

  const [search, setSearch] =
    useState("");

  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicket | null>(
      null,
    );

  const [reply, setReply] =
    useState("");

  const [sending, setSending] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [error, setError] =
    useState("");

  /* ==========================================================
     FILTER
  ========================================================== */

  const filteredTickets = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return tickets.filter(
      (ticket) => {
        const matchesStatus =
          activeFilter === "all" ||
          ticket.status === activeFilter;

        const matchesSearch =
          !query ||
          ticket.id
            .toLowerCase()
            .includes(query) ||
          ticket.subject
            .toLowerCase()
            .includes(query) ||
          ticket.user
            .toLowerCase()
            .includes(query) ||
          ticket.email
            .toLowerCase()
            .includes(query) ||
          ticket.category
            .toLowerCase()
            .includes(query);

        return (
          matchesStatus &&
          matchesSearch
        );
      },
    );
  }, [
    tickets,
    activeFilter,
    search,
  ]);

  /* ==========================================================
     STATS
  ========================================================== */

  const stats = useMemo(() => {
    const open = tickets.filter(
      (ticket) =>
        ticket.status === "open",
    ).length;

    const pending = tickets.filter(
      (ticket) =>
        ticket.status === "pending",
    ).length;

    const resolved = tickets.filter(
      (ticket) =>
        ticket.status === "resolved",
    ).length;

    return {
      total: tickets.length,
      open,
      pending,
      resolved,
    };
  }, [tickets]);

  /* ==========================================================
     OPEN TICKET
  ========================================================== */

  function openTicket(
    ticket: SupportTicket,
  ) {
    setSelectedTicket(ticket);
    setReply("");
    setError("");
    setSuccess("");
  }

  /* ==========================================================
     CLOSE TICKET
  ========================================================== */

  function closeTicket() {
    setSelectedTicket(null);
    setReply("");
  }

  /* ==========================================================
     MARK RESOLVED
  ========================================================== */

  function markResolved(
    ticketId: string,
  ) {
    setTickets((current) =>
      current.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              status: "resolved",
            }
          : ticket,
      ),
    );

    if (
      selectedTicket?.id ===
      ticketId
    ) {
      setSelectedTicket(
        (current) =>
          current
            ? {
                ...current,
                status: "resolved",
              }
            : null,
      );
    }

    setSuccess(
      "Support ticket marked as resolved.",
    );
  }

  /* ==========================================================
     SEND REPLY
  ========================================================== */

  async function handleReply(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!selectedTicket) {
      return;
    }

    if (!reply.trim()) {
      setError(
        "Write a reply before sending.",
      );
      return;
    }

    try {
      setSending(true);
      setError("");
      setSuccess("");

      /*
       * Connect this section to your support API.
       *
       * Example:
       *
       * await replyToSupportTicket(
       *   selectedTicket.id,
       *   reply.trim(),
       * );
       */

      await new Promise(
        (resolve) =>
          setTimeout(resolve, 500),
      );

      setReply("");

      setSuccess(
        `Reply sent to ${selectedTicket.user}.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your reply.",
      );
    } finally {
      setSending(false);
    }
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ========================================================
          AMBIENT BACKGROUND
      ======================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[430px] w-[430px] rounded-full bg-violet-600/10 blur-[130px]" />

        <div className="absolute right-[-100px] top-[25%] h-[380px] w-[380px] rounded-full bg-blue-500/5 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[40%] h-[360px] w-[360px] rounded-full bg-emerald-500/5 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.028]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize:
              "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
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
                    Customer support center
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    Support
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-emerald-300">
                    {stats.open} open
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Support center.
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Manage customer requests, respond to users,
                  monitor unresolved issues, and keep PayNova
                  support organized from one workspace.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                href="/admin/settings"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Settings
              </Link>
            </div>
          </div>
        </header>

        {/* ====================================================
            STATUS CARDS
        ==================================================== */}

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SupportStat
            label="Total tickets"
            value={String(stats.total)}
            description="All support requests"
            tone="violet"
          />

          <SupportStat
            label="Open"
            value={String(stats.open)}
            description="Need attention"
            tone="red"
          />

          <SupportStat
            label="Pending"
            value={String(stats.pending)}
            description="Awaiting follow-up"
            tone="amber"
          />

          <SupportStat
            label="Resolved"
            value={String(stats.resolved)}
            description="Successfully closed"
            tone="green"
          />
        </section>

        {/* ====================================================
            FEEDBACK
        ==================================================== */}

        {error && (
          <SupportAlert
            type="error"
            message={error}
            onClose={() =>
              setError("")
            }
          />
        )}

        {success && (
          <SupportAlert
            type="success"
            message={success}
            onClose={() =>
              setSuccess("")
            }
          />
        )}

        {/* ====================================================
            TICKETS
        ==================================================== */}

        <section className="mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] shadow-[0_18px_55px_rgba(0,0,0,0.05)]">
          {/* HEADER */}

          <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                  Customer requests
                </p>

                <h2 className="mt-2 text-lg font-black tracking-tight text-white/85 sm:text-xl">
                  Support tickets
                </h2>

                <p className="mt-1 text-[10px] leading-5 text-white/25">
                  Review customer issues and respond to requests
                  without leaving the admin workspace.
                </p>
              </div>

              {/* SEARCH */}

              <div className="relative w-full lg:max-w-sm">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/20">
                  ⌕
                </span>

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search tickets..."
                  className="min-h-11 w-full rounded-xl border border-white/10 bg-black/15 pl-10 pr-4 text-xs font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>
            </div>

            {/* FILTERS */}

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              <FilterButton
                label="All"
                count={stats.total}
                active={
                  activeFilter ===
                  "all"
                }
                onClick={() =>
                  setActiveFilter(
                    "all",
                  )
                }
              />

              <FilterButton
                label="Open"
                count={stats.open}
                active={
                  activeFilter ===
                  "open"
                }
                onClick={() =>
                  setActiveFilter(
                    "open",
                  )
                }
              />

              <FilterButton
                label="Pending"
                count={stats.pending}
                active={
                  activeFilter ===
                  "pending"
                }
                onClick={() =>
                  setActiveFilter(
                    "pending",
                  )
                }
              />

              <FilterButton
                label="Resolved"
                count={stats.resolved}
                active={
                  activeFilter ===
                  "resolved"
                }
                onClick={() =>
                  setActiveFilter(
                    "resolved",
                  )
                }
              />
            </div>
          </div>

          {/* TICKET LIST */}

          <div className="divide-y divide-white/[0.06]">
            {filteredTickets.length ===
            0 ? (
              <EmptyState />
            ) : (
              filteredTickets.map(
                (ticket) => (
                  <TicketRow
                    key={ticket.id}
                    ticket={ticket}
                    onOpen={() =>
                      openTicket(
                        ticket,
                      )
                    }
                  />
                ),
              )
            )}
          </div>
        </section>

        {/* ====================================================
            SUPPORT INFORMATION
        ==================================================== */}

        <section className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.035] p-5 sm:p-7">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
              Support workflow
            </p>

            <h2 className="mt-2 text-lg font-black text-white/85">
              Keep every request moving.
            </h2>

            <p className="mt-2 max-w-2xl text-[10px] leading-5 text-white/25">
              Prioritize urgent financial issues first, respond
              clearly, and resolve tickets once the customer's
              issue has been confirmed.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <WorkflowCard
                number="01"
                title="Review"
                description="Understand the customer's issue and transaction context."
              />

              <WorkflowCard
                number="02"
                title="Respond"
                description="Send a clear response and provide the next step."
              />

              <WorkflowCard
                number="03"
                title="Resolve"
                description="Close the request after the issue has been handled."
              />
            </div>
          </div>

          <div className="rounded-[28px] border border-violet-400/15 bg-violet-500/[0.055] p-5 sm:p-7">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
              Support contact
            </p>

            <h2 className="mt-2 text-lg font-black text-white/85">
              Need to configure support?
            </h2>

            <p className="mt-2 text-[10px] leading-5 text-white/25">
              Support email and phone details are managed from
              system settings.
            </p>

            <Link
              href="/admin/settings"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-violet-500 px-4 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:bg-violet-400"
            >
              Open system settings
              <span className="ml-2 text-sm">
                →
              </span>
            </Link>
          </div>
        </section>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Customer support center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/settings"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Settings
            </Link>

            <Link
              href="/admin"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Dashboard
            </Link>
          </div>
        </footer>
      </div>

      {/* ======================================================
          TICKET DRAWER
      ====================================================== */}

      {selectedTicket && (
        <TicketDrawer
          ticket={selectedTicket}
          reply={reply}
          setReply={setReply}
          sending={sending}
          onClose={closeTicket}
          onReply={handleReply}
          onResolve={() =>
            markResolved(
              selectedTicket.id,
            )
          }
        />
      )}
    </main>
  );
}

/* ============================================================
   SUPPORT STAT
============================================================ */

function SupportStat({
  label,
  value,
  description,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  tone:
    | "violet"
    | "green"
    | "amber"
    | "red";
}) {
  const toneClasses = {
    violet:
      "bg-violet-400/10 text-violet-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    amber:
      "bg-amber-400/10 text-amber-300",
    red:
      "bg-red-400/10 text-red-300",
  };

  return (
    <div className="rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-tight text-white/85">
            {value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/20">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}
        >
          <span className="h-2 w-2 rounded-full bg-current" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FILTER BUTTON
============================================================ */

function FilterButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[10px] font-black transition",
        active
          ? "border-violet-400/25 bg-violet-500/10 text-violet-300"
          : "border-white/10 bg-white/[0.025] text-white/30 hover:bg-white/[0.05] hover:text-white/60",
      ].join(" ")}
    >
      {label}

      <span
        className={[
          "rounded-full px-1.5 py-0.5 text-[8px]",
          active
            ? "bg-violet-400/10 text-violet-300"
            : "bg-white/[0.06] text-white/25",
        ].join(" ")}
      >
        {count}
      </span>
    </button>
  );
}

/* ============================================================
   TICKET ROW
============================================================ */

function TicketRow({
  ticket,
  onOpen,
}: {
  ticket: SupportTicket;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group block w-full text-left transition hover:bg-white/[0.025]"
    >
      <div className="flex flex-col gap-4 px-5 py-5 sm:px-7 sm:py-6 lg:flex-row lg:items-center">
        {/* AVATAR */}

        <div className="flex shrink-0 items-center gap-3 lg:w-[230px]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/10 text-xs font-black text-violet-300">
            {ticket.user
              .slice(0, 1)
              .toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-black text-white/75">
              {ticket.user}
            </p>

            <p className="mt-1 truncate text-[9px] text-white/20">
              {ticket.email}
            </p>
          </div>
        </div>

        {/* CONTENT */}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-black uppercase tracking-[0.1em] text-violet-300">
              {ticket.id}
            </span>

            <StatusBadge
              status={ticket.status}
            />

            <PriorityBadge
              priority={
                ticket.priority
              }
            />
          </div>

          <p className="mt-2 truncate text-sm font-black text-white/75 transition group-hover:text-white">
            {ticket.subject}
          </p>

          <p className="mt-1 line-clamp-1 text-[10px] leading-5 text-white/25">
            {ticket.preview}
          </p>
        </div>

        {/* META */}

        <div className="flex items-center justify-between gap-4 lg:w-[150px] lg:justify-end">
          <div className="text-left lg:text-right">
            <p className="text-[9px] font-black uppercase tracking-[0.1em] text-white/20">
              {ticket.category}
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              {ticket.time}
            </p>
          </div>

          <span className="text-lg text-white/15 transition group-hover:translate-x-1 group-hover:text-violet-300">
            →
          </span>
        </div>
      </div>
    </button>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: TicketStatus;
}) {
  const config = {
    open: {
      label: "Open",
      className:
        "border-red-400/20 bg-red-400/10 text-red-300",
    },
    pending: {
      label: "Pending",
      className:
        "border-amber-400/20 bg-amber-400/10 text-amber-300",
    },
    resolved: {
      label: "Resolved",
      className:
        "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    },
  };

  const item =
    config[status];

  return (
    <span
      className={`rounded-full border px-2 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${item.className}`}
    >
      {item.label}
    </span>
  );
}

/* ============================================================
   PRIORITY BADGE
============================================================ */

function PriorityBadge({
  priority,
}: {
  priority: Priority;
}) {
  const config = {
    low: {
      label: "Low",
      className:
        "border-white/10 bg-white/[0.035] text-white/25",
    },
    normal: {
      label: "Normal",
      className:
        "border-blue-400/15 bg-blue-400/10 text-blue-300",
    },
    high: {
      label: "High",
      className:
        "border-orange-400/20 bg-orange-400/10 text-orange-300",
    },
    urgent: {
      label: "Urgent",
      className:
        "border-red-400/20 bg-red-400/10 text-red-300",
    },
  };

  const item =
    config[priority];

  return (
    <span
      className={`rounded-full border px-2 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${item.className}`}
    >
      {item.label}
    </span>
  );
}

/* ============================================================
   WORKFLOW CARD
============================================================ */

function WorkflowCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[20px] border border-white/10 bg-black/[0.08] p-4">
      <p className="text-[9px] font-black tracking-[0.15em] text-violet-300">
        {number}
      </p>

      <p className="mt-3 text-xs font-black text-white/70">
        {title}
      </p>

      <p className="mt-1 text-[9px] leading-5 text-white/20">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState() {
  return (
    <div className="px-5 py-16 text-center sm:px-7">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035] text-lg text-white/20">
        ✓
      </div>

      <h3 className="mt-4 text-sm font-black text-white/60">
        No support tickets found
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-white/20">
        Try changing the filter or search term. New customer
        requests will appear here.
      </p>
    </div>
  );
}

/* ============================================================
   ALERT
============================================================ */

function SupportAlert({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  const isSuccess =
    type === "success";

  return (
    <div
      className={[
        "mt-5 flex items-start gap-3 rounded-[22px] border p-4",
        isSuccess
          ? "border-emerald-400/20 bg-emerald-500/[0.07]"
          : "border-red-400/20 bg-red-500/[0.07]",
      ].join(" ")}
      role={
        isSuccess
          ? "status"
          : "alert"
      }
    >
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black",
          isSuccess
            ? "bg-emerald-400/10 text-emerald-300"
            : "bg-red-400/10 text-red-300",
        ].join(" ")}
      >
        {isSuccess
          ? "✓"
          : "!"}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-black ${
            isSuccess
              ? "text-emerald-300"
              : "text-red-300"
          }`}
        >
          {isSuccess
            ? "Support updated"
            : "Support action failed"}
        </p>

        <p
          className={`mt-1 break-words text-[11px] leading-5 ${
            isSuccess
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
   TICKET DRAWER
============================================================ */

function TicketDrawer({
  ticket,
  reply,
  setReply,
  sending,
  onClose,
  onReply,
  onResolve,
}: {
  ticket: SupportTicket;
  reply: string;
  setReply: (value: string) => void;
  sending: boolean;
  onClose: () => void;
  onReply: (
    event: FormEvent<HTMLFormElement>,
  ) => void;
  onResolve: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50">
      {/* BACKDROP */}

      <button
        type="button"
        aria-label="Close ticket"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* DRAWER */}

      <aside className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col border-l border-white/10 bg-[#0c100f] shadow-2xl shadow-black/60">
        {/* DRAWER HEADER */}

        <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                  {ticket.id}
                </span>

                <StatusBadge
                  status={ticket.status}
                />

                <PriorityBadge
                  priority={
                    ticket.priority
                  }
                />
              </div>

              <h2 className="mt-3 text-xl font-black tracking-tight text-white/90">
                {ticket.subject}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] text-lg text-white/30 transition hover:bg-white/[0.07] hover:text-white"
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </div>

        {/* BODY */}

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {/* USER */}

          <div className="rounded-[22px] border border-white/10 bg-white/[0.025] p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/20">
              Customer
            </p>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-xs font-black text-violet-300">
                {ticket.user
                  .slice(0, 1)
                  .toUpperCase()}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black text-white/75">
                  {ticket.user}
                </p>

                <p className="mt-1 truncate text-[10px] text-white/25">
                  {ticket.email}
                </p>
              </div>
            </div>
          </div>

          {/* MESSAGE */}

          <div className="mt-5">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/20">
              Customer message
            </p>

            <div className="mt-3 rounded-[22px] border border-white/10 bg-black/[0.12] p-5">
              <p className="text-sm font-medium leading-7 text-white/60">
                {ticket.preview}
              </p>

              <p className="mt-4 text-[9px] text-white/15">
                Received {ticket.time}
              </p>
            </div>
          </div>

          {/* CATEGORY */}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <DrawerMeta
              label="Category"
              value={
                ticket.category
              }
            />

            <DrawerMeta
              label="Priority"
              value={
                ticket.priority
              }
            />
          </div>

          {/* REPLY */}

          <form
            onSubmit={onReply}
            className="mt-6"
          >
            <label>
              <span className="text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                Reply to customer
              </span>

              <textarea
                value={reply}
                onChange={(event) =>
                  setReply(
                    event.target.value,
                  )
                }
                rows={6}
                placeholder="Write a clear response to the customer..."
                disabled={sending}
                className="mt-3 w-full resize-none rounded-[20px] border border-white/10 bg-black/[0.15] px-4 py-4 text-sm font-medium leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
              />
            </label>

            <button
              type="submit"
              disabled={sending}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending
                ? "Sending reply..."
                : "Send reply"}

              {!sending && (
                <span className="ml-2 text-sm">
                  →
                </span>
              )}
            </button>
          </form>
        </div>

        {/* FOOTER */}

        <div className="border-t border-white/[0.07] bg-[#111514]/95 p-4 backdrop-blur-xl sm:p-5">
          {ticket.status !==
            "resolved" && (
            <button
              type="button"
              onClick={onResolve}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] px-4 text-xs font-black text-emerald-300 transition hover:bg-emerald-500/[0.12]"
            >
              ✓ Mark as resolved
            </button>
          )}

          {ticket.status ===
            "resolved" && (
            <div className="flex min-h-11 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-500/[0.05] text-xs font-black text-emerald-300">
              ✓ Ticket resolved
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ============================================================
   DRAWER META
============================================================ */

function DrawerMeta({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
        {label}
      </p>

      <p className="mt-2 text-xs font-black capitalize text-white/60">
        {value}
      </p>
    </div>
  );
}