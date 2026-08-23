"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createSupportTicket,
  getMySupportTicket,
  getMySupportTickets,
  replyToSupportTicket,
  type SupportMessage,
  type SupportTicket,
  type SupportTicketDetail,
} from "@/lib/api";

/* ============================================================
   CONSTANTS
============================================================ */

const CATEGORIES = [
  "General",
  "Deposit",
  "Withdrawal",
  "Investment",
  "Task",
  "Account",
  "Technical",
];

/* ============================================================
   HELPERS
============================================================ */

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function statusStyles(status: string) {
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

function priorityStyles(priority: string) {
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

/* ============================================================
   STATUS DOT
============================================================ */

function StatusDot({
  status,
}: {
  status: string;
}) {
  const active =
    status === "OPEN" ||
    status === "IN_PROGRESS";

  return (
    <span
      className={[
        "h-2 w-2 shrink-0 rounded-full",
        active
          ? "bg-emerald-500"
          : "bg-gray-300",
      ].join(" ")}
    />
  );
}

/* ============================================================
   LOADING CARD
============================================================ */

function LoadingCard() {
  return (
    <div className="overflow-hidden rounded-[24px] border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="animate-pulse">
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-lg bg-gray-200" />
          <div className="h-6 w-24 rounded-lg bg-gray-100" />
          <div className="h-6 w-20 rounded-lg bg-gray-100" />
        </div>

        <div className="mt-5 h-5 w-2/3 rounded-lg bg-gray-200" />
        <div className="mt-3 h-3 w-1/3 rounded bg-gray-100" />
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  onCreate,
}: {
  onCreate: () => void;
}) {
  return (
    <div className="rounded-[30px] border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-sm sm:px-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#635bff]/10 text-2xl font-black text-[#635bff]">
        ?
      </div>

      <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#635bff]">
        PayNova support
      </p>

      <h3 className="mt-2 text-2xl font-black tracking-[-0.04em] text-gray-950">
        Nothing here yet
      </h3>

      <p className="mx-auto mt-3 max-w-md text-sm font-medium leading-6 text-gray-400">
        Need help with a deposit, withdrawal, investment,
        task, account, or technical issue? Open a support
        conversation and our team will take a look.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-7 inline-flex h-12 items-center justify-center rounded-xl bg-[#635bff] px-6 text-sm font-black text-white shadow-[0_10px_30px_rgba(99,91,255,0.2)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#5148e8] hover:shadow-[0_14px_35px_rgba(99,91,255,0.25)] focus:outline-none focus:ring-4 focus:ring-[#635bff]/15"
      >
        Create support ticket
      </button>
    </div>
  );
}

/* ============================================================
   TICKET CARD
============================================================ */

function TicketCard({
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
      className="group w-full rounded-[24px] border border-gray-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#635bff]/30 hover:shadow-[0_16px_40px_rgba(16,24,40,0.08)] focus:outline-none focus:ring-4 focus:ring-[#635bff]/10 sm:p-6"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-gray-500">
              #{ticket.id}
            </span>

            <span
              className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${statusStyles(
                ticket.status,
              )}`}
            >
              {formatStatus(ticket.status)}
            </span>

            <span
              className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${priorityStyles(
                ticket.priority,
              )}`}
            >
              {ticket.priority}
            </span>
          </div>

          <h3 className="mt-4 truncate text-base font-black text-gray-950 transition group-hover:text-[#635bff] sm:text-lg">
            {ticket.subject}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-gray-400">
            <span>{ticket.category}</span>

            <span className="text-gray-300">
              •
            </span>

            <span>
              Updated {formatDate(ticket.updated_at)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs font-black text-gray-400 transition group-hover:text-[#635bff]">
          <span>
            View ticket
          </span>

          <span
            aria-hidden="true"
            className="transition duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </div>
    </button>
  );
}

/* ============================================================
   CREATE TICKET FORM
============================================================ */

function CreateTicketForm({
  onCreated,
  onCancel,
}: {
  onCreated: (ticket: SupportTicket) => void;
  onCancel: () => void;
}) {
  const [category, setCategory] =
    useState("General");

  const [subject, setSubject] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  async function submitTicket(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const cleanSubject =
      subject.trim();

    const cleanMessage =
      message.trim();

    if (cleanSubject.length < 3) {
      setError(
        "Please enter a subject with at least 3 characters.",
      );
      return;
    }

    if (cleanMessage.length < 10) {
      setError(
        "Please describe your issue with at least 10 characters.",
      );
      return;
    }

    try {
      setError("");
      setSaving(true);

      const ticket =
        await createSupportTicket({
          category,
          subject: cleanSubject,
          message: cleanMessage,
        });

      onCreated(ticket);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your support ticket.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-[30px] border border-gray-200 bg-white shadow-[0_20px_60px_rgba(16,24,40,0.06)]">
      <div className="bg-[#080b16] px-5 py-7 text-white sm:px-8 sm:py-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#817aff]" />

              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/45">
                New support request
              </p>
            </div>

            <h2 className="mt-4 text-2xl font-black tracking-[-0.04em] sm:text-3xl">
              How can we help?
            </h2>

            <p className="mt-2 max-w-xl text-sm font-medium leading-6 text-white/50">
              Tell us what happened. Clear details help our
              support team resolve your request faster.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="w-fit rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-black text-white/70 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-4 focus:ring-white/10 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm font-black text-red-800">
              Unable to create ticket
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-red-600">
              {error}
            </p>
          </div>
        )}

        <form
          onSubmit={submitTicket}
          className="space-y-5"
          noValidate
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-black uppercase tracking-wider text-gray-500">
                Category
              </span>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
                disabled={saving}
                className="mt-2 h-14 w-full rounded-2xl border border-gray-200 bg-[#fbfcfe] px-4 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {CATEGORIES.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ),
                )}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Subject
                </span>

                <span className="text-[10px] font-medium text-gray-400">
                  {subject.length}/150
                </span>
              </div>

              <input
                value={subject}
                onChange={(event) =>
                  setSubject(event.target.value)
                }
                maxLength={150}
                disabled={saving}
                placeholder="Briefly describe your issue"
                className="mt-2 h-14 w-full rounded-2xl border border-gray-200 bg-[#fbfcfe] px-4 text-sm font-semibold text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            <label className="block sm:col-span-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Message
                </span>

                <span className="text-[10px] font-medium text-gray-400">
                  {message.length}/5000
                </span>
              </div>

              <textarea
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                maxLength={5000}
                rows={7}
                disabled={saving}
                placeholder="Explain the problem in as much detail as possible..."
                className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-[#fbfcfe] px-4 py-3 text-sm font-medium leading-6 text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>
          </div>

          <div className="flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-md">
              <p className="text-xs font-bold text-gray-500">
                Keep your account secure.
              </p>

              <p className="mt-1 text-[10px] leading-5 text-gray-400">
                Never include your password, PIN, OTP, card details,
                or security codes in a support message.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#080b16] px-6 text-sm font-black text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#171b2b] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#080b16]/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              )}

              {saving
                ? "Creating ticket..."
                : "Submit ticket"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

/* ============================================================
   TICKET DETAIL
============================================================ */

function TicketDetail({
  ticket,
  onBack,
}: {
  ticket: SupportTicketDetail;
  onBack: () => void;
}) {
  const [reply, setReply] =
    useState("");

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState("");

  const [messages, setMessages] =
    useState<SupportMessage[]>(
      ticket.messages || [],
    );

  const isClosed =
    ticket.status === "CLOSED";

  async function sendReply(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const cleanReply =
      reply.trim();

    if (!cleanReply || sending) {
      return;
    }

    if (isClosed) {
      setError(
        "This ticket is closed and cannot receive replies.",
      );
      return;
    }

    try {
      setSending(true);
      setError("");

      const sentMessage =
        await replyToSupportTicket(
          ticket.id,
          cleanReply,
        );

      setMessages(
        (current) => [
          ...current,
          sentMessage,
        ],
      );

      setReply("");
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

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-black text-gray-500 transition hover:text-[#635bff] focus:outline-none focus:ring-4 focus:ring-[#635bff]/10"
      >
        <span aria-hidden="true">
          ←
        </span>

        Back to support
      </button>

      <section className="overflow-hidden rounded-[30px] border border-gray-200 bg-white shadow-sm">
        <div className="bg-[#080b16] px-5 py-7 text-white sm:px-8 sm:py-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white/60">
                  Ticket #{ticket.id}
                </span>

                <span
                  className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${statusStyles(
                    ticket.status,
                  )}`}
                >
                  {formatStatus(
                    ticket.status,
                  )}
                </span>

                <span
                  className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${priorityStyles(
                    ticket.priority,
                  )}`}
                >
                  {ticket.priority}
                </span>
              </div>

              <h1 className="mt-5 break-words text-2xl font-black tracking-[-0.04em] sm:text-3xl">
                {ticket.subject}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-white/45">
                <span>
                  {ticket.category}
                </span>

                <span>•</span>

                <span>
                  Created{" "}
                  {formatDate(
                    ticket.created_at,
                  )}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <StatusDot
                status={ticket.status}
              />

              <span className="text-[10px] font-black uppercase tracking-wider text-white/60">
                {ticket.status ===
                "OPEN"
                  ? "Awaiting support"
                  : ticket.status ===
                      "IN_PROGRESS"
                    ? "Being reviewed"
                    : ticket.status ===
                        "RESOLVED"
                      ? "Resolved"
                      : "Closed"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-[30px] border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#635bff]" />

            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              Support conversation
            </p>
          </div>

          <h2 className="mt-2 text-lg font-black text-gray-950">
            Messages
          </h2>

          <p className="mt-1 text-xs font-medium text-gray-400">
            Keep all information about this issue in one secure
            conversation.
          </p>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {messages.map(
            (item) => {
              const isUser =
                item.sender_role ===
                "USER";

              return (
                <div
                  key={item.id}
                  className={`flex ${
                    isUser
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={[
                      "max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[75%]",
                      isUser
                        ? "rounded-br-md bg-[#635bff] text-white"
                        : "rounded-bl-md bg-gray-100 text-gray-900",
                    ].join(" ")}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
                      <span
                        className={[
                          "text-[10px] font-black uppercase tracking-wider",
                          isUser
                            ? "text-white/70"
                            : "text-gray-400",
                        ].join(" ")}
                      >
                        {isUser
                          ? "You"
                          : "PayNova Support"}
                      </span>

                      <span
                        className={[
                          "text-[10px] font-medium",
                          isUser
                            ? "text-white/60"
                            : "text-gray-400",
                        ].join(" ")}
                      >
                        {formatDate(
                          item.created_at,
                        )}
                      </span>
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm font-medium leading-6">
                      {item.message}
                    </p>
                  </div>
                </div>
              );
            },
          )}

          {messages.length ===
            0 && (
            <div className="rounded-2xl bg-gray-50 px-5 py-12 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-black text-gray-400 shadow-sm">
                …
              </div>

              <p className="mt-4 text-sm font-bold text-gray-500">
                No messages yet.
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Your support conversation will appear here.
              </p>
            </div>
          )}
        </div>

        {!isClosed ? (
          <div className="border-t border-gray-100 bg-[#fcfcfd] p-5 sm:p-7">
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700"
              >
                {error}
              </div>
            )}

            <form
              onSubmit={sendReply}
            >
              <label className="block">
                <span className="text-xs font-black uppercase tracking-wider text-gray-500">
                  Reply to support
                </span>

                <textarea
                  value={reply}
                  onChange={(
                    event,
                  ) =>
                    setReply(
                      event.target
                        .value,
                    )
                  }
                  rows={4}
                  maxLength={5000}
                  disabled={sending}
                  placeholder="Write a reply to PayNova support..."
                  className="mt-2 w-full resize-none rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium leading-6 text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635bff] focus:ring-4 focus:ring-[#635bff]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>

              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-medium text-gray-400">
                    {reply.length}/5000
                  </p>

                  <p className="mt-1 text-[10px] text-gray-400">
                    Never send passwords, PINs, OTPs, or security
                    codes.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={
                    sending ||
                    !reply.trim()
                  }
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#635bff] px-5 text-xs font-black text-white shadow-sm transition hover:bg-[#5148e8] focus:outline-none focus:ring-4 focus:ring-[#635bff]/15 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending && (
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                    />
                  )}

                  {sending
                    ? "Sending..."
                    : "Send reply"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="border-t border-gray-100 bg-gray-50 px-5 py-6 text-center">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-xs font-black text-gray-500">
              ✓
            </div>

            <p className="mt-3 text-xs font-black text-gray-500">
              This ticket is closed.
            </p>

            <p className="mt-1 text-[10px] font-medium text-gray-400">
              Closed tickets can no longer receive replies.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function SupportPage() {
  const [tickets, setTickets] =
    useState<SupportTicket[]>([]);

  const [
    selectedTicket,
    setSelectedTicket,
  ] =
    useState<SupportTicketDetail | null>(
      null,
    );

  const [showCreate, setShowCreate] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const openTickets =
    useMemo(
      () =>
        tickets.filter(
          (ticket) =>
            ticket.status ===
              "OPEN" ||
            ticket.status ===
              "IN_PROGRESS",
        ).length,
      [tickets],
    );

  const resolvedTickets =
    useMemo(
      () =>
        tickets.filter(
          (ticket) =>
            ticket.status ===
              "RESOLVED" ||
            ticket.status ===
              "CLOSED",
        ).length,
      [tickets],
    );

  /* ==========================================================
     LOAD TICKETS
  ========================================================== */

  async function loadTickets() {
    try {
      setLoading(true);
      setError("");

      const data =
        await getMySupportTickets();

      setTickets(
        Array.isArray(data)
          ? data
          : [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your support tickets.",
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     OPEN TICKET
  ========================================================== */

  async function openTicket(
    ticket: SupportTicket,
  ) {
    try {
      setDetailLoading(true);
      setError("");

      const data =
        await getMySupportTicket(
          ticket.id,
        );

      setSelectedTicket(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open this support ticket.",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    void loadTickets();
  }, []);

  /* ==========================================================
     CREATED
  ========================================================== */

  function handleCreated(
    ticket: SupportTicket,
  ) {
    setTickets(
      (current) => [
        ticket,
        ...current.filter(
          (item) =>
            item.id !==
            ticket.id,
        ),
      ],
    );

    setShowCreate(false);

    void openTicket(ticket);
  }

  /* ==========================================================
     DETAIL
  ========================================================== */

  if (selectedTicket) {
    return (
      <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-[1100px]">
          <TicketDetail
            ticket={
              selectedTicket
            }
            onBack={() =>
              setSelectedTicket(
                null,
              )
            }
          />
        </div>
      </main>
    );
  }

  /* ==========================================================
     PAGE
  ========================================================== */

  return (
    <main className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-gray-200 bg-white">
        <div className="px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635bff]" />

                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635bff]">
                    PayNova support
                  </p>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] text-gray-950 sm:text-4xl">
                  How can we help?
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Get help with your account, deposits, withdrawals,
                  investments, tasks, and other PayNova services.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setShowCreate(
                    true,
                  );
                }}
                className="inline-flex h-12 w-fit items-center justify-center gap-2 rounded-xl bg-[#080b16] px-5 text-sm font-black text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#171b2b] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#080b16]/10"
              >
                <span className="text-lg leading-none">
                  +
                </span>

                New ticket
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1400px]">
          {error && (
            <div
              role="alert"
              className="mb-6 flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div>
                <p className="text-sm font-black text-red-800">
                  Support unavailable
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-red-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  void loadTickets()
                }
                className="w-fit rounded-lg bg-white px-3 py-2 text-xs font-black text-red-600 shadow-sm transition hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-500/10"
              >
                Retry
              </button>
            </div>
          )}

          {showCreate ? (
            <CreateTicketForm
              onCreated={
                handleCreated
              }
              onCancel={() =>
                setShowCreate(false)
              }
            />
          ) : (
            <>
              <section className="mb-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                    Total tickets
                  </p>

                  <p className="mt-3 text-3xl font-black tracking-[-0.04em] text-gray-950">
                    {tickets.length}
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    All your support requests
                  </p>
                </div>

                <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                    Active tickets
                  </p>

                  <p className="mt-3 text-3xl font-black tracking-[-0.04em] text-gray-950">
                    {openTickets}
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />

                    <span className="text-[10px] font-bold text-emerald-700">
                      Awaiting resolution
                    </span>
                  </div>
                </div>

                <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                    Resolved
                  </p>

                  <p className="mt-3 text-3xl font-black tracking-[-0.04em] text-gray-950">
                    {resolvedTickets}
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    Resolved or closed requests
                  </p>
                </div>
              </section>

              <section>
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-xl font-black tracking-[-0.03em] text-gray-950">
                      Your support tickets
                    </h2>

                    <p className="mt-1 text-sm font-medium text-gray-400">
                      Track your conversations with PayNova support.
                    </p>
                  </div>

                  {tickets.length > 0 && (
                    <span className="text-xs font-bold text-gray-400">
                      {tickets.length}{" "}
                      {tickets.length ===
                      1
                        ? "ticket"
                        : "tickets"}
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="grid gap-4">
                    <LoadingCard />
                    <LoadingCard />
                    <LoadingCard />
                  </div>
                ) : tickets.length ===
                  0 ? (
                  <EmptyState
                    onCreate={() =>
                      setShowCreate(
                        true,
                      )
                    }
                  />
                ) : (
                  <div className="grid gap-4">
                    {tickets.map(
                      (ticket) => (
                        <TicketCard
                          key={
                            ticket.id
                          }
                          ticket={
                            ticket
                          }
                          onOpen={() =>
                            void openTicket(
                              ticket,
                            )
                          }
                        />
                      ),
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {detailLoading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/25 px-4 backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-5 shadow-[0_20px_70px_rgba(0,0,0,0.15)]">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-[#635bff]" />

              <span className="text-sm font-black text-gray-900">
                Opening ticket...
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}