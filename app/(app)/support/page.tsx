"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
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

type CreateTicketResponse = SupportTicket | {
  ticket?: SupportTicket;
  data?: SupportTicket;
  message?: string;
};

type TicketFilter =
  | "ALL"
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

/* ============================================================
   HELPERS
============================================================ */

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

function normalizeStatus(
  status?: string | null,
): string {
  return String(status || "")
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

function extractArray(
  value: unknown,
): SupportTicket[] {
  if (Array.isArray(value)) {
    return value as SupportTicket[];
  }

  if (
    value &&
    typeof value === "object"
  ) {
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
  }

  return [];
}

function extractCreatedTicket(
  value: unknown,
): SupportTicket | null {
  if (
    value &&
    typeof value === "object"
  ) {
    const object =
      value as Record<string, unknown>;

    if (
      object.ticket &&
      typeof object.ticket === "object"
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
  }

  return null;
}

function extractErrorMessage(
  data: unknown,
  fallback: string,
): string {
  if (
    data &&
    typeof data === "object"
  ) {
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
        "Content-Type":
          "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
        ...(options.headers || {}),
      },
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

async function getSupportTickets(): Promise<
  SupportTicket[]
> {
  const response =
    await supportRequest<unknown>(
      SUPPORT_TICKETS_ENDPOINT,
    );

  return extractArray(response);
}

async function createSupportTicket(
  payload: {
    subject: string;
    message: string;
    priority: string;
    category: string;
  },
): Promise<{
  ticket: SupportTicket | null;
  message: string;
}> {
  const response =
    await supportRequest<CreateTicketResponse>(
      SUPPORT_TICKETS_ENDPOINT,
      {
        method: "POST",
        body: JSON.stringify(
          payload,
        ),
      },
    );

  return {
    ticket:
      extractCreatedTicket(
        response,
      ),
    message:
      response &&
      typeof response === "object" &&
      "message" in response &&
      typeof response.message ===
        "string"
        ? response.message
        : "Your support ticket has been submitted successfully.",
  };
}

/* ============================================================
   STATUS
============================================================ */

function getStatusStyle(
  status?: string | null,
) {
  const normalized =
    normalizeStatus(status);

  if (
    normalized === "RESOLVED"
  ) {
    return {
      wrapper:
        "border-emerald-400/15 bg-emerald-400/10 text-emerald-300",
      dot: "bg-emerald-400",
    };
  }

  if (
    normalized === "CLOSED"
  ) {
    return {
      wrapper:
        "border-slate-400/15 bg-slate-400/10 text-slate-300",
      dot: "bg-slate-400",
    };
  }

  if (
    normalized === "IN_PROGRESS"
  ) {
    return {
      wrapper:
        "border-blue-400/15 bg-blue-400/10 text-blue-300",
      dot: "bg-blue-400",
    };
  }

  if (
    normalized === "OPEN"
  ) {
    return {
      wrapper:
        "border-amber-400/15 bg-amber-400/10 text-amber-300",
      dot: "bg-amber-400",
    };
  }

  return {
    wrapper:
      "border-white/10 bg-white/[0.05] text-white/50",
    dot: "bg-white/30",
  };
}

function StatusBadge({
  status,
}: {
  status?: string | null;
}) {
  const style =
    getStatusStyle(status);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${style.wrapper}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
      />

      {formatStatus(status)}
    </span>
  );
}

function PriorityBadge({
  priority,
}: {
  priority?: string | null;
}) {
  const normalized =
    String(priority || "")
      .trim()
      .toUpperCase();

  let classes =
    "border-white/[0.07] bg-white/[0.03] text-white/35";

  if (normalized === "URGENT") {
    classes =
      "border-red-400/15 bg-red-500/[0.06] text-red-300";
  } else if (
    normalized === "HIGH"
  ) {
    classes =
      "border-amber-400/15 bg-amber-500/[0.06] text-amber-300";
  } else if (
    normalized === "LOW"
  ) {
    classes =
      "border-blue-400/15 bg-blue-500/[0.06] text-blue-300";
  }

  return (
    <span
      className={`rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${classes}`}
    >
      {formatPriority(
        priority,
      )}
    </span>
  );
}

/* ============================================================
   ICON
============================================================ */

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "ticket"
    | "message"
    | "shield"
    | "clock"
    | "check"
    | "arrow"
    | "refresh"
    | "plus"
    | "search"
    | "x";
  className?: string;
}) {
  switch (name) {
    case "ticket":
      return (
        <Ticket className={className} />
      );

    case "message":
      return (
        <MessageCircle
          className={className}
        />
      );

    case "shield":
      return (
        <ShieldCheck
          className={className}
        />
      );

    case "clock":
      return (
        <Clock3
          className={className}
        />
      );

    case "check":
      return (
        <Check className={className} />
      );

    case "arrow":
      return (
        <ArrowRight
          className={className}
        />
      );

    case "refresh":
      return (
        <RefreshCw
          className={className}
        />
      );

    case "plus":
      return (
        <Plus className={className} />
      );

    case "search":
      return (
        <Search
          className={className}
        />
      );

    case "x":
      return (
        <X className={className} />
      );

    default:
      return null;
  }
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
  icon: ReactNode;
  label: string;
  value: string;
  description: string;
  tone?:
    | "neutral"
    | "purple"
    | "blue"
    | "green";
}) {
  const toneClasses = {
    neutral:
      "bg-white/[0.05] text-white/45",
    purple:
      "bg-[#7567ff]/10 text-[#a78bfa]",
    blue:
      "bg-blue-400/10 text-blue-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
  };

  const valueClasses = {
    neutral:
      "text-white",
    purple:
      "text-[#a78bfa]",
    blue:
      "text-blue-300",
    green:
      "text-emerald-300",
  };

  return (
    <div className="rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.07)] transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.11]">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneClasses[tone]}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-white/25">
        {label}
      </p>

      <p
        className={`mt-2 text-2xl font-black tracking-tight ${valueClasses[tone]}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[10px] font-bold text-white/20">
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
    ticket.subject ||
    ticket.title ||
    "Support request";

  const description =
    ticket.message ||
    ticket.description ||
    ticket.last_message ||
    "No ticket description available.";

  return (
    <article className="group overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#0c101c] transition duration-200 hover:-translate-y-0.5 hover:border-[#7567ff]/20 hover:bg-[#0f1320]">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
              <Icon
                name="ticket"
                className="h-5 w-5"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-[9px] font-black text-white/20">
                  #{ticket.id}
                </p>

                <StatusBadge
                  status={ticket.status}
                />
              </div>

              <h3 className="mt-2 truncate text-sm font-black text-white/80 sm:text-base">
                {subject}
              </h3>

              <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-white/30">
                {description}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
            <PriorityBadge
              priority={ticket.priority}
            />

            <p className="text-[9px] font-medium text-white/20">
              {formatDate(
                ticket.created_at,
              )}
            </p>
          </div>
        </div>

        {ticket.admin_reply && (
          <div className="mt-5 rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.04] p-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
                <Icon
                  name="message"
                  className="h-3.5 w-3.5"
                />
              </div>

              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-300">
                Support response
              </p>
            </div>

            <p className="mt-3 text-xs leading-5 text-emerald-100/50">
              {ticket.admin_reply}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onOpen}
          className="mt-4 flex min-h-11 w-full items-center justify-between rounded-2xl bg-white/[0.035] px-4 text-[10px] font-black text-white/45 transition hover:bg-[#7567ff]/10 hover:text-[#a78bfa]"
        >
          <span>
            View ticket
          </span>

          <Icon
            name="arrow"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          />
        </button>
      </div>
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
    ticket.subject ||
    ticket.title ||
    "Support request";

  const description =
    ticket.message ||
    ticket.description ||
    ticket.last_message ||
    "No ticket description available.";

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <button
        type="button"
        aria-label="Close ticket"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />

      <section className="relative z-10 max-h-[90vh] w-full max-w-[620px] overflow-y-auto rounded-t-[30px] border border-white/[0.08] bg-[#0c101c] shadow-[0_30px_120px_rgba(0,0,0,0.45)] sm:rounded-[30px]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#a78bfa]">
              Support ticket
            </p>

            <p className="mt-1 font-mono text-[10px] font-black text-white/25">
              #{ticket.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-white/35 transition hover:bg-white/[0.08] hover:text-white"
            aria-label="Close"
          >
            <Icon
              name="x"
              className="h-4 w-4"
            />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              status={ticket.status}
            />

            <PriorityBadge
              priority={ticket.priority}
            />
          </div>

          <h2 className="mt-4 text-2xl font-black tracking-[-0.04em] text-white">
            {subject}
          </h2>

          <p className="mt-2 text-[10px] font-medium text-white/20">
            Created{" "}
            {formatDate(
              ticket.created_at,
            )}
          </p>

          <div className="mt-6 rounded-[24px] border border-white/[0.06] bg-white/[0.025] p-4 sm:p-5">
            <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/20">
              Your message
            </p>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/50">
              {description}
            </p>
          </div>

          {ticket.admin_reply && (
            <div className="mt-4 rounded-[24px] border border-emerald-400/10 bg-emerald-500/[0.04] p-4 sm:p-5">
              <p className="text-[9px] font-black uppercase tracking-[0.14em] text-emerald-300">
                Support response
              </p>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-emerald-100/55">
                {ticket.admin_reply}
              </p>
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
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
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
      <p className="text-[8px] font-black uppercase tracking-[0.13em] text-white/20">
        {label}
      </p>

      <p className="mt-2 text-xs font-black text-white/65">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   LOADING SKELETON
============================================================ */

function LoadingSkeleton() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#070912] text-white">
      <div className="mx-auto max-w-[1380px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        <div className="animate-pulse">
          <div className="h-3 w-20 rounded bg-white/[0.05]" />

          <div className="mt-4 h-10 w-72 max-w-full rounded-xl bg-white/[0.05]" />

          <div className="mt-3 h-4 w-full max-w-2xl rounded bg-white/[0.04]" />

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map(
              (item) => (
                <div
                  key={item}
                  className="h-28 rounded-[24px] bg-white/[0.025]"
                />
              ),
            )}
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
            <div className="rounded-[32px] bg-[#0c101c] p-6">
              <div className="h-24 rounded-2xl bg-white/[0.04]" />

              <div className="mt-5 h-44 rounded-[26px] bg-white/[0.03]" />

              <div className="mt-5 h-12 rounded-2xl bg-white/[0.04]" />
            </div>

            <div className="space-y-5">
              <div className="h-64 rounded-[28px] bg-[#0c101c]" />
              <div className="h-52 rounded-[28px] bg-[#0c101c]" />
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
  const [
    tickets,
    setTickets,
  ] = useState<SupportTicket[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const [
    selectedTicket,
    setSelectedTicket,
  ] = useState<SupportTicket | null>(
    null,
  );

  const [
    showComposer,
    setShowComposer,
  ] = useState(false);

  const [
    filter,
    setFilter,
  ] = useState<TicketFilter>(
    "ALL",
  );

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    subject,
    setSubject,
  ] = useState("");

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    category,
    setCategory,
  ] = useState("GENERAL");

  const [
    priority,
    setPriority,
  ] = useState("NORMAL");

  const loadTickets =
    useCallback(
      async (
        showFullLoader = true,
      ) => {
        try {
          if (showFullLoader) {
            setLoading(true);
          } else {
            setRefreshing(true);
          }

          setError("");

          const data =
            await getSupportTickets();

          setTickets(data);
        } catch (err) {
          setTickets([]);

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

  const stats = useMemo(
    () => {
      const open =
        tickets.filter(
          (ticket) =>
            normalizeStatus(
              ticket.status,
            ) === "OPEN",
        ).length;

      const inProgress =
        tickets.filter(
          (ticket) =>
            normalizeStatus(
              ticket.status,
            ) ===
            "IN_PROGRESS",
        ).length;

      const resolved =
        tickets.filter(
          (ticket) =>
            normalizeStatus(
              ticket.status,
            ) === "RESOLVED",
        ).length;

      return {
        total: tickets.length,
        open,
        inProgress,
        resolved,
      };
    },
    [tickets],
  );

  const filteredTickets =
    useMemo(
      () => {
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
              filter === "OPEN" &&
              status !== "OPEN"
            ) {
              return false;
            }

            if (
              filter ===
                "IN_PROGRESS" &&
              status !==
                "IN_PROGRESS"
            ) {
              return false;
            }

            if (
              filter === "RESOLVED" &&
              status !== "RESOLVED"
            ) {
              return false;
            }

            if (
              filter === "CLOSED" &&
              status !== "CLOSED"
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
      },
      [
        tickets,
        filter,
        search,
      ],
    );

  function resetComposer() {
    setSubject("");
    setMessage("");
    setCategory("GENERAL");
    setPriority("NORMAL");
  }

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
          subject:
            cleanSubject,
          message:
            cleanMessage,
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

      resetComposer();
      setShowComposer(false);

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

  if (loading) {
    return (
      <LoadingSkeleton />
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#070912] text-white">
      {/* ============================================================
          BACKGROUND
      ============================================================ */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-270px] h-[520px] w-[740px] -translate-x-1/2 rounded-full bg-[#7567ff]/[0.07] blur-[130px]" />

        <div className="absolute right-[-160px] top-[30%] h-[480px] w-[480px] rounded-full bg-blue-500/[0.035] blur-[130px]" />

        <div className="absolute left-[-180px] bottom-[10%] h-[350px] w-[350px] rounded-full bg-purple-500/[0.025] blur-[110px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1380px] px-4 pb-28 pt-5 sm:px-6 sm:pb-12 sm:pt-7 lg:px-8 lg:pt-9">
        {/* ============================================================
            HEADER
        ============================================================ */}

        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.8)]" />

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                PayNova Support
              </p>
            </div>

            <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-5xl">
              We&apos;re here to help.
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
              Get help with deposits, withdrawals,
              wallet activity, tasks, investments, or
              anything else inside PayNova.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setShowComposer(true)
            }
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3 text-xs font-black text-white shadow-[0_12px_28px_rgba(124,58,237,0.20)] transition hover:-translate-y-0.5 hover:bg-violet-500"
          >
            <Icon
              name="plus"
              className="h-4 w-4"
            />

            New support ticket
          </button>
        </header>

        {/* ============================================================
            ALERTS
        ============================================================ */}

        {error && (
          <div className="mt-6 rounded-[22px] border border-red-400/15 bg-red-500/[0.06] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-400">
                !
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-300">
                  Support is temporarily unavailable
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-red-300/60">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setError("")
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-red-300/40 transition hover:bg-red-500/10 hover:text-red-300"
                aria-label="Dismiss error"
              >
                <Icon
                  name="x"
                  className="h-4 w-4"
                />
              </button>
            </div>
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-[22px] border border-emerald-400/15 bg-emerald-500/[0.05] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Icon
                  name="check"
                  className="h-4 w-4"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-emerald-300">
                  Support request sent
                </p>

                <p className="mt-1 text-[11px] leading-5 text-emerald-200/55">
                  {success}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSuccess("")
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-emerald-300/40 transition hover:bg-emerald-400/10 hover:text-emerald-300"
                aria-label="Dismiss success message"
              >
                <Icon
                  name="x"
                  className="h-4 w-4"
                />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            SUMMARY
        ============================================================ */}

        <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            icon={
              <Icon
                name="ticket"
                className="h-4 w-4"
              />
            }
            label="Total tickets"
            value={String(
              stats.total,
            )}
            description="All support requests"
          />

          <SummaryCard
            icon={
              <Icon
                name="clock"
                className="h-4 w-4"
              />
            }
            label="Open"
            value={String(
              stats.open,
            )}
            description="Awaiting support action"
            tone="blue"
          />

          <SummaryCard
            icon={
              <Icon
                name="message"
                className="h-4 w-4"
              />
            }
            label="In progress"
            value={String(
              stats.inProgress,
            )}
            description="Currently being handled"
            tone="purple"
          />

          <SummaryCard
            icon={
              <Icon
                name="check"
                className="h-4 w-4"
              />
            }
            label="Resolved"
            value={String(
              stats.resolved,
            )}
            description="Successfully resolved"
            tone="green"
          />
        </section>

        {/* ============================================================
            MAIN SUPPORT AREA
        ============================================================ */}

        <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* ==========================================================
              TICKETS
          ========================================================== */}

          <div className="min-w-0 overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#0c101c] shadow-[0_30px_100px_rgba(0,0,0,0.16)]">
            <div className="border-b border-white/[0.06] p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                    Your support
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
                    Support tickets
                  </h2>

                  <p className="mt-1.5 text-xs leading-5 text-white/25">
                    Track your support conversations
                    and requests.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    void loadTickets(
                      false,
                    )
                  }
                  disabled={
                    refreshing
                  }
                  className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/40 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      refreshing
                        ? "animate-spin"
                        : ""
                    }`}
                  />

                  {refreshing
                    ? "Refreshing"
                    : "Refresh"}
                </button>
              </div>

              {/* SEARCH */}

              <div className="relative mt-5">
                <Icon
                  name="search"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/20"
                />

                <input
                  value={
                    search
                  }
                  onChange={(
                    event,
                  ) =>
                    setSearch(
                      event.target
                        .value,
                    )
                  }
                  placeholder="Search tickets..."
                  className="h-11 w-full rounded-2xl border border-white/[0.07] bg-white/[0.025] pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/30 focus:bg-white/[0.04] focus:ring-4 focus:ring-violet-500/10"
                />
              </div>

              {/* FILTERS */}

              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {[
                  [
                    "ALL",
                    "All",
                  ],
                  [
                    "OPEN",
                    "Open",
                  ],
                  [
                    "IN_PROGRESS",
                    "In progress",
                  ],
                  [
                    "RESOLVED",
                    "Resolved",
                  ],
                  [
                    "CLOSED",
                    "Closed",
                  ],
                ].map(
                  ([
                    value,
                    label,
                  ]) => {
                    const active =
                      filter ===
                      value;

                    return (
                      <button
                        key={
                          value
                        }
                        type="button"
                        onClick={() =>
                          setFilter(
                            value as TicketFilter,
                          )
                        }
                        className={`shrink-0 rounded-xl px-4 py-2.5 text-[10px] font-black transition ${
                          active
                            ? "bg-violet-600 text-white shadow-[0_8px_22px_rgba(117,103,255,0.18)]"
                            : "border border-white/[0.06] bg-white/[0.025] text-white/30 hover:bg-white/[0.05] hover:text-white/60"
                        }`}
                      >
                        {
                          label
                        }
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="p-4 sm:p-5">
              {filteredTickets.length ===
              0 ? (
                <EmptySupportState
                  onCreate={() =>
                    setShowComposer(
                      true,
                    )
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredTickets.map(
                    (
                      ticket,
                    ) => (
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
          </div>

          {/* ==========================================================
              SIDEBAR
          ========================================================== */}

          <aside className="space-y-5 lg:sticky lg:top-6">
            <div className="relative overflow-hidden rounded-[30px] border border-violet-400/15 bg-gradient-to-br from-[#18142f] via-[#0e101b] to-[#0b0e18] p-5 shadow-[0_25px_80px_rgba(0,0,0,0.20)] sm:p-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-violet-500/15 blur-3xl" />

              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                  <LifeBuoy className="h-5 w-5" />
                </div>

                <p className="mt-5 text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                  Need assistance?
                </p>

                <h3 className="mt-2 text-xl font-black tracking-[-0.035em] text-white">
                  Contact PayNova support
                </h3>

                <p className="mt-2 text-xs leading-5 text-white/30">
                  Describe the problem clearly and
                  include the transaction, withdrawal,
                  deposit, or task reference where
                  applicable.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowComposer(
                      true,
                    )
                  }
                  className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-xs font-black text-[#0c101c] transition hover:bg-violet-100"
                >
                  Create a ticket
                  <Icon
                    name="arrow"
                    className="h-4 w-4"
                  />
                </button>
              </div>
            </div>

            <div className="rounded-[30px] border border-white/[0.07] bg-[#0c101c] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <Icon
                    name="shield"
                    className="h-4 w-4"
                  />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/20">
                    Support safety
                  </p>

                  <h3 className="mt-1 text-base font-black text-white">
                    Keep sensitive information private
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <SecurityTip text="Never send your password." />
                <SecurityTip text="Never share OTP or PIN codes." />
                <SecurityTip text="Use ticket references for account issues." />
              </div>
            </div>

            <div className="rounded-[30px] border border-white/[0.07] bg-[#0c101c] p-5 sm:p-6">
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/20">
                Common issues
              </p>

              <div className="mt-4 space-y-2">
                {[
                  "Deposit not reflected",
                  "Withdrawal issue",
                  "Wallet balance issue",
                  "Task submission issue",
                  "Investment issue",
                  "Account settings",
                ].map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setSubject(
                          item,
                        );
                        setShowComposer(
                          true,
                        );
                      }}
                      className="flex w-full items-center justify-between rounded-xl bg-white/[0.025] px-3.5 py-3 text-left text-[10px] font-bold text-white/35 transition hover:bg-white/[0.05] hover:text-white/60"
                    >
                      <span>
                        {
                          item
                        }
                      </span>

                      <Icon
                        name="arrow"
                        className="h-3.5 w-3.5"
                      />
                    </button>
                  ),
                )}
              </div>
            </div>
          </aside>
        </section>

        {/* ============================================================
            FOOTER
        ============================================================ */}

        <div className="flex items-center justify-center gap-2 px-4 py-8 text-center text-[10px] font-bold leading-5 text-white/15">
          <Icon
            name="shield"
            className="h-3.5 w-3.5 shrink-0"
          />

          Your support conversations are associated
          with your PayNova account.
        </div>
      </div>

      {/* ============================================================
          CREATE TICKET MODAL
      ============================================================ */}

      {showComposer && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-5">
          <button
            type="button"
            aria-label="Close support ticket form"
            className="absolute inset-0 cursor-default"
            onClick={() => {
              if (
                !submitting
              ) {
                setShowComposer(
                  false,
                );
              }
            }}
          />

          <section className="relative z-10 max-h-[92vh] w-full max-w-[680px] overflow-y-auto rounded-t-[30px] border border-white/[0.08] bg-[#0c101c] shadow-[0_30px_120px_rgba(0,0,0,0.45)] sm:rounded-[30px]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-6">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                  PayNova Support
                </p>

                <h2 className="mt-1 text-lg font-black text-white">
                  Create support ticket
                </h2>
              </div>

              <button
                type="button"
                disabled={
                  submitting
                }
                onClick={() =>
                  setShowComposer(
                    false,
                  )
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-white/35 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
                aria-label="Close"
              >
                <Icon
                  name="x"
                  className="h-4 w-4"
                />
              </button>
            </div>

            <form
              onSubmit={
                handleSubmit
              }
              className="space-y-5 p-5 sm:p-6"
            >
              <div>
                <label
                  htmlFor="support-subject"
                  className="text-xs font-black text-white/70"
                >
                  Subject
                </label>

                <input
                  id="support-subject"
                  value={
                    subject
                  }
                  onChange={(
                    event,
                  ) =>
                    setSubject(
                      event.target
                        .value,
                    )
                  }
                  maxLength={
                    120
                  }
                  disabled={
                    submitting
                  }
                  placeholder="What do you need help with?"
                  className="mt-2 h-14 w-full rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 text-base font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-white/[0.04] focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="support-category"
                    className="text-xs font-black text-white/70"
                  >
                    Category
                  </label>

                  <select
                    id="support-category"
                    value={
                      category
                    }
                    onChange={(
                      event,
                    ) =>
                      setCategory(
                        event.target
                          .value,
                      )
                    }
                    disabled={
                      submitting
                    }
                    className="mt-2 h-14 w-full rounded-2xl border border-white/[0.08] bg-[#11151f] px-4 text-base font-semibold text-white outline-none focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
                  >
                    <option value="GENERAL">
                      General
                    </option>

                    <option value="DEPOSIT">
                      Deposit
                    </option>

                    <option value="WITHDRAWAL">
                      Withdrawal
                    </option>

                    <option value="WALLET">
                      Wallet
                    </option>

                    <option value="TASK">
                      Task Wallet
                    </option>

                    <option value="INVESTMENT">
                      Investment
                    </option>

                    <option value="ACCOUNT">
                      Account
                    </option>

                    <option value="SECURITY">
                      Security
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="support-priority"
                    className="text-xs font-black text-white/70"
                  >
                    Priority
                  </label>

                  <select
                    id="support-priority"
                    value={
                      priority
                    }
                    onChange={(
                      event,
                    ) =>
                      setPriority(
                        event.target
                          .value,
                      )
                    }
                    disabled={
                      submitting
                    }
                    className="mt-2 h-14 w-full rounded-2xl border border-white/[0.08] bg-[#11151f] px-4 text-base font-semibold text-white outline-none focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
                  >
                    <option value="LOW">
                      Low
                    </option>

                    <option value="NORMAL">
                      Normal
                    </option>

                    <option value="HIGH">
                      High
                    </option>

                    <option value="URGENT">
                      Urgent
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="support-message"
                    className="text-xs font-black text-white/70"
                  >
                    Describe the issue
                  </label>

                  <span className="text-[9px] font-bold text-white/20">
                    {message.length}/2000
                  </span>
                </div>

                <textarea
                  id="support-message"
                  value={
                    message
                  }
                  onChange={(
                    event,
                  ) =>
                    setMessage(
                      event.target
                        .value,
                    )
                  }
                  maxLength={
                    2000
                  }
                  rows={7}
                  disabled={
                    submitting
                  }
                  placeholder="Tell us what happened, what you expected, and any useful reference number."
                  className="mt-2 w-full resize-none rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5 text-base leading-6 font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-white/[0.04] focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
                />
              </div>

              <div className="rounded-2xl border border-violet-400/10 bg-violet-500/[0.045] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
                    <Icon
                      name="shield"
                      className="h-4 w-4"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-black text-violet-200">
                      Keep sensitive information private
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-violet-200/45">
                      PayNova support will never need your
                      password, OTP, PIN, or full security
                      credentials.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={
                  submitting
                }
                className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 px-5 text-sm font-black text-white shadow-[0_14px_35px_rgba(124,58,237,0.20)] transition hover:-translate-y-0.5 hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                    Sending ticket...
                  </>
                ) : (
                  <>
                    Submit support ticket
                    <Icon
                      name="arrow"
                      className="h-4 w-4"
                    />
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* ============================================================
          TICKET DETAILS MODAL
      ============================================================ */}

      {selectedTicket && (
        <TicketModal
          ticket={
            selectedTicket
          }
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

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptySupportState({
  onCreate,
}: {
  onCreate: () => void;
}) {
  return (
    <div className="rounded-[26px] border border-dashed border-white/[0.1] bg-white/[0.02] px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
        <HelpCircle className="h-6 w-6" />
      </div>

      <p className="mt-5 text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
        Support activity
      </p>

      <h3 className="mt-2 text-xl font-black tracking-[-0.035em] text-white">
        No support tickets yet
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/25">
        When you contact PayNova support, your tickets
        and responses will appear here.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-violet-600 px-5 text-xs font-black text-white shadow-[0_10px_25px_rgba(117,103,255,0.16)] transition hover:-translate-y-0.5 hover:bg-violet-500"
      >
        <Plus className="h-4 w-4" />
        Create a ticket
      </button>
    </div>
  );
}

/* ============================================================
   SECURITY TIP
============================================================ */

function SecurityTip({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-[10px] font-bold text-white/35">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
        <Check className="h-3.5 w-3.5" />
      </span>

      {text}
    </div>
  );
}