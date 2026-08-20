"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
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
  message: string;
  assigned_to: number | null;
  resolved_at: string | null;
  closed_at: string | null;
  messages: SupportMessage[];
};

const CATEGORIES = [
  "General",
  "Deposit",
  "Withdrawal",
  "Investment",
  "Task",
  "Account",
  "Technical",
];

function formatDate(date: string) {
  try {
    return new Intl.DateTimeFormat("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  } catch {
    return date;
  }
}

function statusStyles(status: string) {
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

function priorityStyles(priority: string) {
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

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5">
      <div className="h-4 w-32 rounded bg-gray-200" />
      <div className="mt-4 h-3 w-full rounded bg-gray-100" />
      <div className="mt-2 h-3 w-2/3 rounded bg-gray-100" />
      <div className="mt-5 h-8 w-24 rounded-lg bg-gray-100" />
    </div>
  );
}

function EmptyState({
  onCreate,
}: {
  onCreate: () => void;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-2xl text-[#635BFF]">
        ?
      </div>

      <h3 className="mt-5 text-lg font-black text-gray-950">
        No support tickets yet
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-gray-400">
        Need help with a deposit, withdrawal, task, investment, or
        anything else? Create a support ticket and our team will assist
        you.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-6 rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#5148e8]"
      >
        Create support ticket
      </button>
    </div>
  );
}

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
      className="group w-full rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:shadow-md"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-gray-500">
              #{ticket.id}
            </span>

            <span
              className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${statusStyles(
                ticket.status
              )}`}
            >
              {ticket.status.replace("_", " ")}
            </span>

            <span
              className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${priorityStyles(
                ticket.priority
              )}`}
            >
              {ticket.priority}
            </span>
          </div>

          <h3 className="mt-4 truncate text-base font-black text-gray-950 group-hover:text-[#635BFF]">
            {ticket.subject}
          </h3>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {ticket.category} · Updated {formatDate(ticket.updated_at)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs font-black text-gray-400 transition group-hover:text-[#635BFF]">
          View ticket
          <span className="transition group-hover:translate-x-1">
            →
          </span>
        </div>
      </div>
    </button>
  );
}

function CreateTicketForm({
  onCreated,
  onCancel,
}: {
  onCreated: (ticket: SupportTicket) => void;
  onCancel: () => void;
}) {
  const [category, setCategory] = useState("General");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submitTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setError("");

      if (subject.trim().length < 3) {
        setError("Please enter a subject with at least 3 characters.");
        return;
      }

      if (message.trim().length < 10) {
        setError(
          "Please describe your issue with at least 10 characters."
        );
        return;
      }

      const token = getToken();

      if (!token) {
        throw new Error("Authentication session not found.");
      }

      setSaving(true);

      const response = await fetch("/api/support/tickets", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to create your support ticket."
        );
      }

      onCreated(data as SupportTicket);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your support ticket."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
            New ticket
          </p>

          <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950">
            How can we help?
          </h2>

          <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
            Tell us what happened and our support team will review your
            request.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-black text-gray-500 transition hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-black text-red-800">
            Unable to create ticket
          </p>

          <p className="mt-1 text-xs font-medium text-red-600">
            {error}
          </p>
        </div>
      )}

      <form onSubmit={submitTicket} className="mt-7 space-y-5">
        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Category
          </span>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Subject
          </span>

          <input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            maxLength={150}
            placeholder="Briefly describe your issue"
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />

          <p className="mt-1 text-right text-[10px] font-medium text-gray-400">
            {subject.length}/150
          </p>
        </label>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Message
          </span>

          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={5000}
            rows={7}
            placeholder="Explain the problem in as much detail as possible..."
            className="mt-2 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium leading-6 text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />

          <p className="mt-1 text-right text-[10px] font-medium text-gray-400">
            {message.length}/5000
          </p>
        </label>

        <div className="flex justify-end border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#635BFF] px-6 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Creating ticket..." : "Submit ticket"}
          </button>
        </div>
      </form>
    </div>
  );
}

function TicketDetail({
  ticket,
  onBack,
}: {
  ticket: SupportTicketDetail;
  onBack: () => void;
}) {
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState(ticket.messages);

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!reply.trim()) {
      return;
    }

    if (ticket.status === "CLOSED") {
      setError("This ticket is closed and cannot receive replies.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Authentication session not found.");
      }

      const response = await fetch(
        `/api/support/tickets/${ticket.id}/reply`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: reply.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to send your reply."
        );
      }

      setMessages((current) => [...current, data as SupportMessage]);
      setReply("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your reply."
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
        className="flex items-center gap-2 text-xs font-black text-gray-500 transition hover:text-[#635BFF]"
      >
        <span>←</span>
        Back to support
      </button>

      <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-gray-500">
                Ticket #{ticket.id}
              </span>

              <span
                className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${statusStyles(
                  ticket.status
                )}`}
              >
                {ticket.status.replace("_", " ")}
              </span>

              <span
                className={`rounded-lg border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${priorityStyles(
                  ticket.priority
                )}`}
              >
                {ticket.priority}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-black tracking-tight text-gray-950">
              {ticket.subject}
            </h1>

            <p className="mt-2 text-xs font-medium text-gray-400">
              {ticket.category} · Created {formatDate(ticket.created_at)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4 sm:px-7">
          <h2 className="text-sm font-black text-gray-950">
            Conversation
          </h2>

          <p className="mt-1 text-xs font-medium text-gray-400">
            Messages between you and PayNova support.
          </p>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {messages.map((item) => {
            const isUser = item.sender_role === "USER";

            return (
              <div
                key={item.id}
                className={`flex ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                    isUser
                      ? "rounded-br-md bg-[#635BFF] text-white"
                      : "rounded-bl-md bg-gray-100 text-gray-900"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-5">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider ${
                        isUser ? "text-white/70" : "text-gray-400"
                      }`}
                    >
                      {isUser ? "You" : "PayNova Support"}
                    </span>

                    <span
                      className={`text-[10px] font-medium ${
                        isUser ? "text-white/60" : "text-gray-400"
                      }`}
                    >
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm font-medium leading-6">
                    {item.message}
                  </p>
                </div>
              </div>
            );
          })}

          {messages.length === 0 && (
            <p className="py-8 text-center text-sm font-medium text-gray-400">
              No messages yet.
            </p>
          )}
        </div>

        {ticket.status !== "CLOSED" && (
          <div className="border-t border-gray-100 p-5 sm:p-7">
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={sendReply}>
              <textarea
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                rows={4}
                maxLength={5000}
                placeholder="Write a reply..."
                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium leading-6 text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
              />

              <div className="mt-3 flex items-center justify-between gap-4">
                <p className="text-[10px] font-medium text-gray-400">
                  {reply.length}/5000
                </p>

                <button
                  type="submit"
                  disabled={sending || !reply.trim()}
                  className="rounded-xl bg-[#635BFF] px-5 py-3 text-xs font-black text-white transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? "Sending..." : "Send reply"}
                </button>
              </div>
            </form>
          </div>
        )}

        {ticket.status === "CLOSED" && (
          <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 text-center">
            <p className="text-xs font-bold text-gray-500">
              This ticket is closed and can no longer receive replies.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicketDetail | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const openTickets = useMemo(
    () =>
      tickets.filter(
        (ticket) =>
          ticket.status === "OPEN" ||
          ticket.status === "IN_PROGRESS"
      ).length,
    [tickets]
  );

  async function loadTickets() {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Authentication session not found.");
      }

      const response = await fetch("/api/support/tickets", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to load your support tickets."
        );
      }

      setTickets(data as SupportTicket[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your support tickets."
      );
    } finally {
      setLoading(false);
    }
  }

  async function openTicket(ticket: SupportTicket) {
    try {
      setDetailLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Authentication session not found.");
      }

      const response = await fetch(
        `/api/support/tickets/${ticket.id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to open this support ticket."
        );
      }

      setSelectedTicket(data as SupportTicketDetail);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to open this support ticket."
      );
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  function handleCreated(ticket: SupportTicket) {
    setTickets((current) => [ticket, ...current]);
    setShowCreate(false);
    openTicket(ticket);
  }

  if (selectedTicket) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1100px]">
          <TicketDetail
            ticket={selectedTicket}
            onBack={() => setSelectedTicket(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                  PayNova support
                </p>

                <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  How can we help?
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Get help with your account, deposits, withdrawals,
                  investments, tasks, and other PayNova services.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#5148e8]"
              >
                + New ticket
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          {error && (
            <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div>
                <p className="text-sm font-black text-red-800">
                  Support unavailable
                </p>

                <p className="mt-1 text-xs font-medium text-red-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={loadTickets}
                className="rounded-lg bg-white px-3 py-2 text-xs font-black text-red-600 shadow-sm"
              >
                Retry
              </button>
            </div>
          )}

          {showCreate ? (
            <CreateTicketForm
              onCreated={handleCreated}
              onCancel={() => setShowCreate(false)}
            />
          ) : (
            <>
              <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Total tickets
                  </p>

                  <p className="mt-2 text-2xl font-black text-gray-950">
                    {tickets.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Open tickets
                  </p>

                  <p className="mt-2 text-2xl font-black text-gray-950">
                    {openTickets}
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                    Support availability
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

                    <span className="text-sm font-black text-emerald-700">
                      Available
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h2 className="text-lg font-black tracking-tight text-gray-950">
                  Your support tickets
                </h2>

                <p className="mt-1 text-sm font-medium text-gray-400">
                  Track your conversations with PayNova support.
                </p>
              </div>

              {loading ? (
                <div className="grid gap-4">
                  <LoadingCard />
                  <LoadingCard />
                  <LoadingCard />
                </div>
              ) : tickets.length === 0 ? (
                <EmptyState onCreate={() => setShowCreate(true)} />
              ) : (
                <div className="grid gap-4">
                  {tickets.map((ticket) => (
                    <TicketCard
                      key={ticket.id}
                      ticket={ticket}
                      onOpen={() => openTicket(ticket)}
                    />
                  ))}
                </div>
              )}

              {detailLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/20 backdrop-blur-sm">
                  <div className="rounded-2xl bg-white px-6 py-5 shadow-xl">
                    <div className="flex items-center gap-3">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-[#635BFF]" />

                      <span className="text-sm font-black text-gray-900">
                        Opening ticket...
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}