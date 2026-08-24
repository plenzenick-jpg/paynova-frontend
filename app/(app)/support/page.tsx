"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  ArrowRight,
  Check,
  Clock3,
  HelpCircle,
  LifeBuoy,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";

import { getAccessToken } from "@/lib/auth";

/* ============================================================
   CONFIG
============================================================ */

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

const SUPPORT_TICKETS_ENDPOINT =
  process.env.NEXT_PUBLIC_SUPPORT_TICKETS_ENDPOINT ||
  "/support/tickets";

/* ============================================================
   TYPES
============================================================ */

type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED"
  | string;

type TicketPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "URGENT"
  | string;

type TicketFilter =
  | "ALL"
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

type SupportCategory =
  | "GENERAL"
  | "DEPOSIT"
  | "WITHDRAWAL"
  | "WALLET"
  | "TASK"
  | "INVESTMENT"
  | "ACCOUNT"
  | "SECURITY";

type SupportPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "URGENT";

type SupportTicket = {
  id: number;

  subject?: string | null;
  title?: string | null;

  message?: string | null;
  description?: string | null;

  status: TicketStatus;
  priority?: TicketPriority | null;

  created_at?: string | null;
  updated_at?: string | null;

  user_id?: number | null;

  category?: string | null;

  admin_reply?: string | null;
  last_message?: string | null;
};

type CreateTicketResponse =
  | SupportTicket
  | {
      ticket?: SupportTicket;
      data?: SupportTicket;
      message?: string;
    };

/* ============================================================
   CONSTANTS
============================================================ */

const FILTERS: Array<{
  value: TicketFilter;
  label: string;
}> = [
  {
    value: "ALL",
    label: "All",
  },
  {
    value: "OPEN",
    label: "Open",
  },
  {
    value: "IN_PROGRESS",
    label: "In progress",
  },
  {
    value: "RESOLVED",
    label: "Resolved",
  },
  {
    value: "CLOSED",
    label: "Closed",
  },
];

const CATEGORIES: Array<{
  value: SupportCategory;
  label: string;
}> = [
  {
    value: "GENERAL",
    label: "General",
  },
  {
    value: "DEPOSIT",
    label: "Deposit",
  },
  {
    value: "WITHDRAWAL",
    label: "Withdrawal",
  },
  {
    value: "WALLET",
    label: "Wallet",
  },
  {
    value: "TASK",
    label: "Task Wallet",
  },
  {
    value: "INVESTMENT",
    label: "Investment",
  },
  {
    value: "ACCOUNT",
    label: "Account",
  },
  {
    value: "SECURITY",
    label: "Security",
  },
];

const PRIORITIES: Array<{
  value: SupportPriority;
  label: string;
}> = [
  {
    value: "LOW",
    label: "Low",
  },
  {
    value: "NORMAL",
    label: "Normal",
  },
  {
    value: "HIGH",
    label: "High",
  },
  {
    value: "URGENT",
    label: "Urgent",
  },
];

const COMMON_ISSUES = [
  "Deposit not reflected",
  "Withdrawal issue",
  "Wallet balance issue",
  "Task submission issue",
  "Investment issue",
  "Account settings",
];

/* ============================================================
   HELPERS
============================================================ */

function normalizeStatus(
  status?: string | null,
): string {
  return String(status ?? "")
    .trim()
    .toUpperCase();
}

function formatStatus(
  status?: string | null,
): string {
  const normalized =
    normalizeStatus(status);

  if (!normalized) {
    return "Unknown";
  }

  return normalized
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatPriority(
  priority?: string | null,
): string {
  if (!priority) {
    return "Normal";
  }

  return String(priority)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatDate(
  value?: string | null,
): string {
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
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getSubject(
  ticket: SupportTicket,
): string {
  return (
    ticket.subject ||
    ticket.title ||
    "Support request"
  );
}

function getDescription(
  ticket: SupportTicket,
): string {
  return (
    ticket.message ||
    ticket.description ||
    ticket.last_message ||
    "No ticket description available."
  );
}

function extractTickets(
  value: unknown,
): SupportTicket[] {
  if (Array.isArray(value)) {
    return value as SupportTicket[];
  }

  if (
    !value ||
    typeof value !== "object"
  ) {
    return [];
  }

  const object =
    value as Record<string, unknown>;

  const candidates = [
    object.tickets,
    object.items,
    object.results,
    object.data,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate as SupportTicket[];
    }
  }

  return [];
}

function extractCreatedTicket(
  value: unknown,
): SupportTicket | null {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return null;
  }

  const object =
    value as Record<string, unknown>;

  if (
    object.ticket &&
    typeof object.ticket === "object" &&
    !Array.isArray(object.ticket)
  ) {
    return object.ticket as SupportTicket;
  }

  if (
    object.data &&
    typeof object.data === "object" &&
    !Array.isArray(object.data)
  ) {
    return object.data as SupportTicket;
  }

  if (
    typeof object.id === "number"
  ) {
    return object as SupportTicket;
  }

  return null;
}

function extractErrorMessage(
  data: unknown,
  fallback: string,
): string {
  if (
    !data ||
    typeof data !== "object"
  ) {
    return fallback;
  }

  const object =
    data as Record<string, unknown>;

  if (
    typeof object.detail === "string"
  ) {
    return object.detail;
  }

  if (
    object.detail &&
    typeof object.detail === "object"
  ) {
    const detail =
      object.detail as Record<
        string,
        unknown
      >;

    if (
      typeof detail.message === "string"
    ) {
      return detail.message;
    }
  }

  if (
    typeof object.message === "string"
  ) {
    return object.message;
  }

  if (
    typeof object.error === "string"
  ) {
    return object.error;
  }

  return fallback;
}

/* ============================================================
   API
============================================================ */

async function supportRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type":
          "application/json",

        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),

        ...(options.headers || {}),
      },

      cache: "no-store",
    },
  );

  const data =
    await response
      .json()
      .catch(() => null);

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(
        data,
        "Unable to connect to PayNova support.",
      ),
    );
  }

  return data as T;
}

async function getSupportTickets() {
  const response =
    await supportRequest<unknown>(
      SUPPORT_TICKETS_ENDPOINT,
    );

  return extractTickets(response);
}

async function createSupportTicket(
  payload: {
    subject: string;
    message: string;
    priority: string;
    category: string;
  },
) {
  const response =
    await supportRequest<CreateTicketResponse>(
      SUPPORT_TICKETS_ENDPOINT,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

  return {
    ticket:
      extractCreatedTicket(response),

    message:
      response &&
      typeof response === "object" &&
      "message" in response &&
      typeof response.message === "string"
        ? response.message
        : "Your support ticket has been submitted successfully.",
  };
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status?: string | null;
}) {
  const normalized =
    normalizeStatus(status);

  const styles =
    normalized === "RESOLVED"
      ? "border-emerald-400/15 bg-emerald-400/10 text-emerald-300"
      : normalized === "CLOSED"
        ? "border-white/[0.08] bg-white/[0.04] text-white/40"
        : normalized === "IN_PROGRESS"
          ? "border-blue-400/15 bg-blue-400/10 text-blue-300"
          : normalized === "OPEN"
            ? "border-amber-400/15 bg-amber-400/10 text-amber-300"
            : "border-white/[0.08] bg-white/[0.04] text-white/40";

  const dot =
    normalized === "RESOLVED"
      ? "bg-emerald-400"
      : normalized === "CLOSED"
        ? "bg-white/30"
        : normalized === "IN_PROGRESS"
          ? "bg-blue-400"
          : normalized === "OPEN"
            ? "bg-amber-400"
            : "bg-white/30";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.12em] ${styles}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dot}`}
      />

      {formatStatus(status)}
    </span>
  );
}

/* ============================================================
   PRIORITY BADGE
============================================================ */

function PriorityBadge({
  priority,
}: {
  priority?: string | null;
}) {
  const normalized =
    String(priority ?? "")
      .trim()
      .toUpperCase();

  const styles =
    normalized === "URGENT"
      ? "border-red-400/15 bg-red-500/[0.06] text-red-300"
      : normalized === "HIGH"
        ? "border-amber-400/15 bg-amber-500/[0.06] text-amber-300"
        : normalized === "LOW"
          ? "border-blue-400/15 bg-blue-500/[0.06] text-blue-300"
          : "border-white/[0.07] bg-white/[0.03] text-white/30";

  return (
    <span
      className={`inline-flex rounded-full border px-2 py-1 text-[7px] font-black uppercase tracking-[0.12em] ${styles}`}
    >
      {formatPriority(priority)}
    </span>
  );
}

/* ============================================================
   SUMMARY CARD
============================================================ */

function SummaryCard({
  icon,
  label,
  value,
  description,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  tone?:
    | "neutral"
    | "purple"
    | "blue"
    | "green";
}) {
  const iconStyles = {
    neutral:
      "bg-white/[0.05] text-white/45",

    purple:
      "bg-violet-500/10 text-violet-300",

    blue:
      "bg-blue-400/10 text-blue-300",

    green:
      "bg-emerald-400/10 text-emerald-300",
  };

  const valueStyles = {
    neutral: "text-white",
    purple: "text-violet-300",
    blue: "text-blue-300",
    green: "text-emerald-300",
  };

  return (
    <div className="rounded-[20px] border border-white/[0.06] bg-[#0d111c] p-4 transition duration-200 hover:border-white/[0.1]">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconStyles[tone]}`}
      >
        {icon}
      </div>

      <p className="mt-3 text-[8px] font-black uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <p
        className={`mt-1 text-xl font-black tracking-tight ${valueStyles[tone]}`}
      >
        {value}
      </p>

      <p className="mt-0.5 text-[9px] font-medium text-white/20">
        {description}
      </p>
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
  const subject =
    getSubject(ticket);

  const description =
    getDescription(ticket);

  return (
    <article className="group rounded-[22px] border border-white/[0.06] bg-[#0d111c] p-4 transition duration-200 hover:border-violet-400/15 hover:bg-[#101521] sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
          <Ticket className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[8px] font-bold text-white/20">
              #{ticket.id}
            </span>

            <StatusBadge
              status={ticket.status}
            />
          </div>

          <h3 className="mt-2 truncate text-sm font-black text-white/80">
            {subject}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-[10px] leading-5 text-white/30">
            {description}
          </p>
        </div>

        <div className="hidden shrink-0 flex-col items-end gap-1.5 sm:flex">
          <PriorityBadge
            priority={ticket.priority}
          />

          <span className="text-[8px] text-white/20">
            {formatDate(
              ticket.created_at,
            )}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3">
        <div className="flex items-center gap-2 sm:hidden">
          <PriorityBadge
            priority={ticket.priority}
          />

          <span className="text-[8px] text-white/20">
            {formatDate(
              ticket.created_at,
            )}
          </span>
        </div>

        <span className="hidden sm:block" />

        <button
          type="button"
          onClick={onOpen}
          className="ml-auto inline-flex items-center gap-1.5 text-[9px] font-black text-violet-300 transition hover:text-violet-200"
        >
          View ticket

          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {ticket.admin_reply && (
        <div className="mt-4 rounded-xl border border-emerald-400/10 bg-emerald-500/[0.035] p-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-3.5 w-3.5 text-emerald-300" />

            <span className="text-[8px] font-black uppercase tracking-[0.12em] text-emerald-300">
              Support replied
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-emerald-100/45">
            {ticket.admin_reply}
          </p>
        </div>
      )}
    </article>
  );
}

/* ============================================================
   TICKET MODAL
============================================================ */

function TicketModal({
  ticket,
  onClose,
}: {
  ticket: SupportTicket;
  onClose: () => void;
}) {
  const subject =
    getSubject(ticket);

  const description =
    getDescription(ticket);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <button
        type="button"
        aria-label="Close ticket"
        className="absolute inset-0"
        onClick={onClose}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-dialog-title"
        className="relative z-10 max-h-[90vh] w-full max-w-[600px] overflow-y-auto rounded-t-[28px] border border-white/[0.08] bg-[#0c101b] shadow-[0_30px_100px_rgba(0,0,0,0.45)] sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.17em] text-violet-300">
              Support ticket
            </p>

            <p className="mt-1 font-mono text-[9px] text-white/20">
              #{ticket.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] text-white/35 transition hover:bg-white/[0.08] hover:text-white"
            aria-label="Close ticket"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              status={ticket.status}
            />

            <PriorityBadge
              priority={ticket.priority}
            />
          </div>

          <h2
            id="ticket-dialog-title"
            className="mt-4 text-xl font-black tracking-[-0.035em] text-white"
          >
            {subject}
          </h2>

          <p className="mt-1.5 text-[9px] text-white/20">
            Created{" "}
            {formatDate(
              ticket.created_at,
            )}
          </p>

          <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/20">
              Your message
            </p>

            <p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-white/50">
              {description}
            </p>
          </div>

          {ticket.admin_reply && (
            <div className="mt-3 rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.035] p-4">
              <p className="text-[8px] font-black uppercase tracking-[0.14em] text-emerald-300">
                Support response
              </p>

              <p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-emerald-100/50">
                {ticket.admin_reply}
              </p>
            </div>
          )}

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <InfoBox
              label="Status"
              value={formatStatus(
                ticket.status,
              )}
            />

            <InfoBox
              label="Priority"
              value={formatPriority(
                ticket.priority,
              )}
            />

            <InfoBox
              label="Created"
              value={formatDate(
                ticket.created_at,
              )}
            />

            <InfoBox
              label="Last updated"
              value={formatDate(
                ticket.updated_at,
              )}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================
   INFO BOX
============================================================ */

function InfoBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
      <p className="text-[7px] font-black uppercase tracking-[0.13em] text-white/20">
        {label}
      </p>

      <p className="mt-1.5 text-[10px] font-black text-white/60">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   CREATE TICKET MODAL
============================================================ */

function CreateTicketModal({
  subject,
  message,
  category,
  priority,
  submitting,
  setSubject,
  setMessage,
  setCategory,
  setPriority,
  onSubmit,
  onClose,
}: {
  subject: string;
  message: string;
  category: SupportCategory;
  priority: SupportPriority;
  submitting: boolean;

  setSubject: (
    value: string,
  ) => void;

  setMessage: (
    value: string,
  ) => void;

  setCategory: (
    value: SupportCategory,
  ) => void;

  setPriority: (
    value: SupportPriority,
  ) => void;

  onSubmit: (
    event: FormEvent<HTMLFormElement>,
  ) => void;

  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <button
        type="button"
        aria-label="Close support form"
        className="absolute inset-0"
        onClick={() => {
          if (!submitting) {
            onClose();
          }
        }}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-ticket-title"
        className="relative z-10 max-h-[92vh] w-full max-w-[620px] overflow-y-auto rounded-t-[28px] border border-white/[0.08] bg-[#0c101b] shadow-[0_30px_100px_rgba(0,0,0,0.45)] sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.17em] text-violet-300">
              PayNova Support
            </p>

            <h2
              id="create-ticket-title"
              className="mt-1 text-base font-black text-white"
            >
              Create support ticket
            </h2>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] text-white/35 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 p-5"
        >
          <div>
            <label
              htmlFor="support-subject"
              className="text-[10px] font-black text-white/65"
            >
              Subject
            </label>

            <input
              id="support-subject"
              value={subject}
              onChange={(event) =>
                setSubject(
                  event.target.value,
                )
              }
              maxLength={120}
              disabled={submitting}
              placeholder="What do you need help with?"
              className="mt-2 h-12 w-full rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/30 focus:bg-white/[0.04] focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="support-category"
                className="text-[10px] font-black text-white/65"
              >
                Category
              </label>

              <select
                id="support-category"
                value={category}
                onChange={(event) =>
                  setCategory(
                    event.target
                      .value as SupportCategory,
                  )
                }
                disabled={submitting}
                className="mt-2 h-12 w-full rounded-xl border border-white/[0.07] bg-[#11151f] px-3.5 text-sm font-medium text-white outline-none focus:border-violet-400/30 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
              >
                {CATEGORIES.map(
                  (item) => (
                    <option
                      key={
                        item.value
                      }
                      value={
                        item.value
                      }
                    >
                      {item.label}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="support-priority"
                className="text-[10px] font-black text-white/65"
              >
                Priority
              </label>

              <select
                id="support-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(
                    event.target
                      .value as SupportPriority,
                  )
                }
                disabled={submitting}
                className="mt-2 h-12 w-full rounded-xl border border-white/[0.07] bg-[#11151f] px-3.5 text-sm font-medium text-white outline-none focus:border-violet-400/30 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
              >
                {PRIORITIES.map(
                  (item) => (
                    <option
                      key={
                        item.value
                      }
                      value={
                        item.value
                      }
                    >
                      {item.label}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="support-message"
                className="text-[10px] font-black text-white/65"
              >
                Describe the issue
              </label>

              <span className="text-[8px] font-bold text-white/20">
                {message.length}/2000
              </span>
            </div>

            <textarea
              id="support-message"
              value={message}
              onChange={(event) =>
                setMessage(
                  event.target.value,
                )
              }
              maxLength={2000}
              rows={6}
              disabled={submitting}
              placeholder="Tell us what happened and include any useful reference number."
              className="mt-2 w-full resize-none rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/30 focus:bg-white/[0.04] focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
            />
          </div>

          <div className="rounded-xl border border-violet-400/10 bg-violet-500/[0.04] p-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />

              <p className="text-[9px] leading-5 text-violet-200/45">
                Never include your password,
                OTP, PIN, or other sensitive
                security credentials.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 text-xs font-black text-white shadow-[0_10px_25px_rgba(124,58,237,0.18)] transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />

                Sending ticket...
              </>
            ) : (
              <>
                Submit ticket

                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  search,
  filter,
  onCreate,
}: {
  search: string;
  filter: TicketFilter;
  onCreate: () => void;
}) {
  const isFiltered =
    Boolean(search.trim()) ||
    filter !== "ALL";

  return (
    <div className="rounded-[22px] border border-dashed border-white/[0.08] bg-white/[0.015] px-5 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
        {isFiltered ? (
          <Search className="h-5 w-5" />
        ) : (
          <HelpCircle className="h-5 w-5" />
        )}
      </div>

      <h3 className="mt-4 text-base font-black text-white">
        {isFiltered
          ? "No tickets found"
          : "No support tickets yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-white/25">
        {isFiltered
          ? "Try another search term or change the selected filter."
          : "Your support conversations will appear here once you contact PayNova support."}
      </p>

      {!isFiltered && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-[10px] font-black text-white transition hover:bg-violet-500"
        >
          <Plus className="h-3.5 w-3.5" />
          Create a ticket
        </button>
      )}
    </div>
  );
}

/* ============================================================
   SIDEBAR
============================================================ */

function SupportSidebar({
  onCreate,
  onIssueSelect,
}: {
  onCreate: () => void;
  onIssueSelect: (
    issue: string,
  ) => void;
}) {
  return (
    <aside className="space-y-4">
      <div className="relative overflow-hidden rounded-[24px] border border-violet-400/10 bg-gradient-to-br from-[#17132c] via-[#0d111c] to-[#0b0e17] p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
            <LifeBuoy className="h-4 w-4" />
          </div>

          <p className="mt-4 text-[8px] font-black uppercase tracking-[0.15em] text-violet-300">
            Need help?
          </p>

          <h3 className="mt-1.5 text-lg font-black tracking-[-0.025em] text-white">
            Contact support
          </h3>

          <p className="mt-2 text-[10px] leading-5 text-white/30">
            Tell us what happened and our
            support team can take a look.
          </p>

          <button
            type="button"
            onClick={onCreate}
            className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-white text-[10px] font-black text-[#0b0e17] transition hover:bg-violet-100"
          >
            Create ticket

            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-[24px] border border-white/[0.06] bg-[#0d111c] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
          </div>

          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.13em] text-white/20">
              Security
            </p>

            <p className="mt-1 text-xs font-black text-white/70">
              Keep credentials private
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {[
            "Never send your password.",
            "Never share OTP or PIN codes.",
            "Use ticket references for account issues.",
          ].map((tip) => (
            <div
              key={tip}
              className="flex items-center gap-2 text-[9px] font-bold text-white/30"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-400/10 text-emerald-300">
                <Check className="h-3 w-3" />
              </span>

              {tip}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[24px] border border-white/[0.06] bg-[#0d111c] p-5">
        <p className="text-[8px] font-black uppercase tracking-[0.15em] text-white/20">
          Common issues
        </p>

        <div className="mt-3 space-y-1.5">
          {COMMON_ISSUES.map(
            (issue) => (
              <button
                key={issue}
                type="button"
                onClick={() =>
                  onIssueSelect(
                    issue,
                  )
                }
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[9px] font-bold text-white/30 transition hover:bg-white/[0.035] hover:text-white/60"
              >
                {issue}

                <ArrowRight className="h-3 w-3" />
              </button>
            ),
          )}
        </div>
      </div>
    </aside>
  );
}

/* ============================================================
   LOADING
============================================================ */

function SupportSkeleton() {
  return (
    <main className="min-h-screen bg-[#070912] text-white">
      <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-5 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-3 w-24 rounded bg-white/[0.05]" />

          <div className="mt-4 h-8 w-64 rounded-lg bg-white/[0.05]" />

          <div className="mt-2 h-3 w-full max-w-xl rounded bg-white/[0.04]" />

          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map(
              (item) => (
                <div
                  key={item}
                  className="h-28 rounded-[20px] bg-white/[0.025]"
                />
              ),
            )}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="h-[500px] rounded-[24px] bg-[#0d111c]" />

            <div className="space-y-4">
              <div className="h-52 rounded-[24px] bg-[#0d111c]" />
              <div className="h-52 rounded-[24px] bg-[#0d111c]" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function SupportPage() {
  const [tickets, setTickets] =
    useState<SupportTicket[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [selectedTicket, setSelectedTicket] =
    useState<SupportTicket | null>(null);

  const [showComposer, setShowComposer] =
    useState(false);

  const [filter, setFilter] =
    useState<TicketFilter>("ALL");

  const [search, setSearch] =
    useState("");

  const [subject, setSubject] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [category, setCategory] =
    useState<SupportCategory>("GENERAL");

  const [priority, setPriority] =
    useState<SupportPriority>("NORMAL");

  /* ==========================================================
     LOAD TICKETS
  ========================================================== */

  const loadTickets =
    useCallback(
      async (
        fullLoader = true,
      ) => {
        try {
          if (fullLoader) {
            setLoading(true);
          } else {
            setRefreshing(true);
          }

          setError("");

          const data =
            await getSupportTickets();

          setTickets(data);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your support tickets.",
          );
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [],
    );

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  /* ==========================================================
     STATS
  ========================================================== */

  const stats = useMemo(() => {
    const counts = {
      total: tickets.length,
      open: 0,
      inProgress: 0,
      resolved: 0,
    };

    for (const ticket of tickets) {
      const status =
        normalizeStatus(
          ticket.status,
        );

      if (status === "OPEN") {
        counts.open += 1;
      }

      if (
        status === "IN_PROGRESS"
      ) {
        counts.inProgress += 1;
      }

      if (status === "RESOLVED") {
        counts.resolved += 1;
      }
    }

    return counts;
  }, [tickets]);

  /* ==========================================================
     FILTERED TICKETS
  ========================================================== */

  const filteredTickets =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      return tickets.filter(
        (ticket) => {
          const status =
            normalizeStatus(
              ticket.status,
            );

          if (
            filter !== "ALL" &&
            status !== filter
          ) {
            return false;
          }

          if (!query) {
            return true;
          }

          const haystack = [
            ticket.subject,
            ticket.title,
            ticket.message,
            ticket.description,
            ticket.category,
            ticket.admin_reply,
            String(ticket.id),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return haystack.includes(
            query,
          );
        },
      );
    }, [
      tickets,
      filter,
      search,
    ]);

  /* ==========================================================
     COMPOSER
  ========================================================== */

  function resetComposer() {
    setSubject("");
    setMessage("");
    setCategory("GENERAL");
    setPriority("NORMAL");
  }

  function openComposer(
    initialSubject = "",
  ) {
    setSubject(
      initialSubject,
    );
    setError("");
    setSuccess("");
    setShowComposer(true);
  }

  function closeComposer() {
    if (submitting) {
      return;
    }

    setShowComposer(false);
    resetComposer();
  }

  /* ==========================================================
     SUBMIT
  ========================================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanSubject =
      subject.trim();

    const cleanMessage =
      message.trim();

    if (!cleanSubject) {
      setError(
        "Please enter a subject for your support request.",
      );
      return;
    }

    if (cleanSubject.length < 4) {
      setError(
        "Your subject is too short.",
      );
      return;
    }

    if (!cleanMessage) {
      setError(
        "Please describe the issue you need help with.",
      );
      return;
    }

    if (cleanMessage.length < 10) {
      setError(
        "Please provide a little more detail so support can help you.",
      );
      return;
    }

    try {
      setSubmitting(true);

      const result =
        await createSupportTicket({
          subject: cleanSubject,
          message: cleanMessage,
          category,
          priority,
        });

      if (result.ticket) {
        setTickets(
          (current) => [
            result.ticket!,
            ...current,
          ],
        );
      }

      setShowComposer(false);
      resetComposer();

      setSuccess(
        result.message,
      );

      await loadTickets(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your support request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return <SupportSkeleton />;
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#070912] text-white">
      {/* ======================================================
          DASHBOARD-STYLE BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />

        <div className="absolute left-1/2 top-[-220px] h-[460px] w-[680px] -translate-x-1/2 rounded-full bg-violet-500/[0.055] blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-28 pt-5 sm:px-6 sm:pb-12 sm:pt-7 lg:px-8 lg:pt-8">
        {/* ====================================================
            PAGE HEADER
        ==================================================== */}

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]" />

              <p className="text-[8px] font-black uppercase tracking-[0.18em] text-violet-300">
                Support
              </p>
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-[-0.045em] text-white sm:text-3xl">
              How can we help?
            </h1>

            <p className="mt-1.5 max-w-xl text-[11px] leading-5 text-white/30">
              Get help with your PayNova account,
              transactions, wallet, tasks, or
              investments.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              openComposer()
            }
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-[10px] font-black text-white shadow-[0_10px_24px_rgba(124,58,237,0.18)] transition hover:-translate-y-0.5 hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />

            New ticket
          </button>
        </header>

        {/* ====================================================
            ALERTS
        ==================================================== */}

        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-400/10 bg-red-500/[0.05] p-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-xs font-black text-red-300">
              !
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black text-red-300">
                Something went wrong
              </p>

              <p className="mt-1 break-words text-[9px] leading-5 text-red-300/55">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-red-300/40 hover:bg-red-500/10 hover:text-red-300"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.04] p-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
              <Check className="h-3.5 w-3.5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black text-emerald-300">
                Ticket submitted
              </p>

              <p className="mt-1 text-[9px] leading-5 text-emerald-200/50">
                {success}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setSuccess("")
              }
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-emerald-300/40 hover:bg-emerald-400/10 hover:text-emerald-300"
              aria-label="Dismiss success message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* ====================================================
            SUMMARY
        ==================================================== */}

        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <SummaryCard
            icon={
              <Ticket className="h-4 w-4" />
            }
            label="Total"
            value={String(
              stats.total,
            )}
            description="All tickets"
          />

          <SummaryCard
            icon={
              <Clock3 className="h-4 w-4" />
            }
            label="Open"
            value={String(
              stats.open,
            )}
            description="Awaiting action"
            tone="blue"
          />

          <SummaryCard
            icon={
              <MessageCircle className="h-4 w-4" />
            }
            label="In progress"
            value={String(
              stats.inProgress,
            )}
            description="Being handled"
            tone="purple"
          />

          <SummaryCard
            icon={
              <Check className="h-4 w-4" />
            }
            label="Resolved"
            value={String(
              stats.resolved,
            )}
            description="Completed"
            tone="green"
          />
        </section>

        {/* ====================================================
            CONTENT
        ==================================================== */}

        <section className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          {/* ==================================================
              TICKETS PANEL
          ================================================== */}

          <section className="min-w-0 rounded-[26px] border border-white/[0.06] bg-[#0c101b] shadow-[0_25px_80px_rgba(0,0,0,0.12)]">
            <div className="border-b border-white/[0.05] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.16em] text-white/20">
                    Your activity
                  </p>

                  <h2 className="mt-1 text-lg font-black tracking-[-0.03em] text-white">
                    Support tickets
                  </h2>
                </div>

                <button
                  type="button"
                  disabled={
                    refreshing
                  }
                  onClick={() =>
                    void loadTickets(
                      false,
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025] text-white/30 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
                  aria-label="Refresh tickets"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      refreshing
                        ? "animate-spin"
                        : ""
                    }`}
                  />
                </button>
              </div>

              {/* SEARCH */}

              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/20" />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target
                        .value,
                    )
                  }
                  placeholder="Search tickets..."
                  className="h-10 w-full rounded-xl border border-white/[0.06] bg-white/[0.025] pl-9 pr-3 text-[11px] font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/25 focus:bg-white/[0.035] focus:ring-4 focus:ring-violet-500/[0.07]"
                />
              </div>

              {/* FILTERS */}

              <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
                {FILTERS.map(
                  (item) => {
                    const active =
                      filter ===
                      item.value;

                    return (
                      <button
                        key={
                          item.value
                        }
                        type="button"
                        onClick={() =>
                          setFilter(
                            item.value,
                          )
                        }
                        className={`shrink-0 rounded-lg px-3 py-2 text-[8px] font-black transition ${
                          active
                            ? "bg-violet-600 text-white"
                            : "border border-white/[0.05] bg-white/[0.02] text-white/25 hover:bg-white/[0.04] hover:text-white/50"
                        }`}
                      >
                        {
                          item.label
                        }
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            {/* TICKET LIST */}

            <div className="p-3 sm:p-4">
              {filteredTickets.length ===
              0 ? (
                <EmptyState
                  search={search}
                  filter={filter}
                  onCreate={() =>
                    openComposer()
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredTickets.map(
                    (ticket) => (
                      <TicketCard
                        key={
                          ticket.id
                        }
                        ticket={
                          ticket
                        }
                        onOpen={() =>
                          setSelectedTicket(
                            ticket,
                          )
                        }
                      />
                    ),
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ==================================================
              SIDEBAR
          ================================================== */}

          <SupportSidebar
            onCreate={() =>
              openComposer()
            }
            onIssueSelect={(
              issue,
            ) => {
              openComposer(issue);
            }}
          />
        </section>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <div className="flex items-center justify-center gap-2 px-4 py-7 text-center text-[8px] font-bold text-white/15">
          <ShieldCheck className="h-3 w-3 shrink-0" />

          Your support conversations are securely
          associated with your PayNova account.
        </div>
      </div>

      {/* ======================================================
          CREATE MODAL
      ====================================================== */}

      {showComposer && (
        <CreateTicketModal
          subject={subject}
          message={message}
          category={category}
          priority={priority}
          submitting={submitting}
          setSubject={setSubject}
          setMessage={setMessage}
          setCategory={setCategory}
          setPriority={setPriority}
          onSubmit={handleSubmit}
          onClose={closeComposer}
        />
      )}

      {/* ======================================================
          TICKET MODAL
      ====================================================== */}

      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          onClose={() =>
            setSelectedTicket(
              null,
            )
          }
        />
      )}
    </main>
  );
}