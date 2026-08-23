"use client";

import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  ChevronRight,
  Clock3,
  CreditCard,
  Gift,
  Info,
  RefreshCw,
  ShieldAlert,
  Trash2,
  TrendingUp,
  WalletCards,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  deleteNotification,
  deleteReadNotifications,
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from "@/lib/api";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type NotificationFilter =
  | "ALL"
  | "UNREAD"
  | "TRANSACTIONS"
  | "TASKS"
  | "REFERRALS"
  | "SECURITY";

type NotificationVisual = {
  icon: React.ReactNode;
  iconClass: string;
  badgeClass: string;
};

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function formatDate(value: string) {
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

function getRelativeTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const difference = Date.now() - date.getTime();

  if (difference < 30_000) {
    return "Just now";
  }

  const seconds = Math.floor(difference / 1000);

  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days}d ago`;
  }

  return formatDate(value);
}

function normalizeType(value?: string | null) {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function getNotificationGroup(
  notification: Notification,
): NotificationFilter {
  const type = normalizeType(notification.type);

  const referenceType = normalizeType(
    notification.reference_type,
  );

  const combined = `${type}_${referenceType}`;

  if (
    combined.includes("SECURITY") ||
    combined.includes("LOGIN") ||
    combined.includes("PASSWORD") ||
    combined.includes("AUTH") ||
    combined.includes("ACCOUNT") ||
    combined.includes("EMAIL")
  ) {
    return "SECURITY";
  }

  if (
    combined.includes("TASK") ||
    combined.includes("PROOF") ||
    combined.includes("CLAIM")
  ) {
    return "TASKS";
  }

  if (
    combined.includes("REFERRAL") ||
    combined.includes("REFER")
  ) {
    return "REFERRALS";
  }

  if (
    combined.includes("DEPOSIT") ||
    combined.includes("WITHDRAW") ||
    combined.includes("PAYMENT") ||
    combined.includes("TRANSACTION") ||
    combined.includes("WALLET") ||
    combined.includes("INVESTMENT") ||
    combined.includes("PAYOUT") ||
    combined.includes("PROFIT")
  ) {
    return "TRANSACTIONS";
  }

  return "ALL";
}

function getNotificationVisual(
  notification: Notification,
): NotificationVisual {
  const type = normalizeType(notification.type);
  const group = getNotificationGroup(notification);

  if (
    type.includes("SECURITY") ||
    type.includes("LOGIN") ||
    type.includes("PASSWORD") ||
    group === "SECURITY"
  ) {
    return {
      icon: <ShieldAlert className="h-5 w-5" />,
      iconClass:
        "bg-rose-400/10 text-rose-300",
      badgeClass:
        "border-rose-400/15 bg-rose-400/10 text-rose-300",
    };
  }

  if (
    type.includes("DEPOSIT") ||
    type.includes("PAYMENT")
  ) {
    return {
      icon: <CreditCard className="h-5 w-5" />,
      iconClass:
        "bg-emerald-400/10 text-emerald-300",
      badgeClass:
        "border-emerald-400/15 bg-emerald-400/10 text-emerald-300",
    };
  }

  if (type.includes("WITHDRAW")) {
    return {
      icon: <WalletCards className="h-5 w-5" />,
      iconClass:
        "bg-amber-400/10 text-amber-300",
      badgeClass:
        "border-amber-400/15 bg-amber-400/10 text-amber-300",
    };
  }

  if (
    type.includes("INVESTMENT") ||
    type.includes("PAYOUT") ||
    type.includes("PROFIT")
  ) {
    return {
      icon: <TrendingUp className="h-5 w-5" />,
      iconClass:
        "bg-cyan-400/10 text-cyan-300",
      badgeClass:
        "border-cyan-400/15 bg-cyan-400/10 text-cyan-300",
    };
  }

  if (group === "TASKS") {
    return {
      icon: <CheckCheck className="h-5 w-5" />,
      iconClass:
        "bg-violet-400/10 text-violet-300",
      badgeClass:
        "border-violet-400/15 bg-violet-400/10 text-violet-300",
    };
  }

  if (group === "REFERRALS") {
    return {
      icon: <Gift className="h-5 w-5" />,
      iconClass:
        "bg-fuchsia-400/10 text-fuchsia-300",
      badgeClass:
        "border-fuchsia-400/15 bg-fuchsia-400/10 text-fuchsia-300",
    };
  }

  return {
    icon: <Bell className="h-5 w-5" />,
    iconClass:
      "bg-[#7567ff]/10 text-[#a78bfa]",
    badgeClass:
      "border-[#7567ff]/15 bg-[#7567ff]/10 text-[#a78bfa]",
  };
}

function getTypeLabel(type: string) {
  const normalized = normalizeType(type);

  const labels: Record<string, string> = {
    DEPOSIT: "Deposit",
    DEPOSIT_APPROVED: "Deposit approved",
    DEPOSIT_REJECTED: "Deposit rejected",
    WITHDRAWAL: "Withdrawal",
    WITHDRAWAL_APPROVED:
      "Withdrawal approved",
    WITHDRAWAL_REJECTED:
      "Withdrawal rejected",
    INVESTMENT: "Investment",
    INVESTMENT_PROFIT:
      "Investment profit",
    TASK: "Task",
    TASK_CLAIM: "Task claim",
    TASK_PROOF: "Task proof",
    REFERRAL: "Referral",
    REFERRAL_REWARD:
      "Referral reward",
    LOGIN: "Security",
    SECURITY: "Security",
  };

  if (labels[normalized]) {
    return labels[normalized];
  }

  return (
    normalized
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase(),
      ) || "PayNova"
  );
}

function matchesFilter(
  notification: Notification,
  filter: NotificationFilter,
) {
  if (filter === "ALL") {
    return true;
  }

  if (filter === "UNREAD") {
    return !notification.is_read;
  }

  return (
    getNotificationGroup(notification) ===
    filter
  );
}

/* -------------------------------------------------------------------------- */
/* SKELETON                                                                   */
/* -------------------------------------------------------------------------- */

function NotificationSkeleton() {
  return (
    <div
      className="space-y-3"
      aria-busy="true"
      aria-label="Loading notifications"
    >
      {Array.from({ length: 6 }).map(
        (_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-[26px] border border-white/[0.06] bg-white/[0.025] p-5"
          >
            <div className="flex gap-4">
              <div className="h-12 w-12 shrink-0 rounded-2xl bg-white/[0.05]" />

              <div className="min-w-0 flex-1">
                <div className="h-4 w-48 max-w-full rounded bg-white/[0.05]" />

                <div className="mt-3 h-3 w-full rounded bg-white/[0.035]" />

                <div className="mt-2 h-3 w-4/5 rounded bg-white/[0.035]" />

                <div className="mt-4 h-3 w-24 rounded bg-white/[0.03]" />
              </div>
            </div>
          </div>
        ),
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* EMPTY STATE                                                                */
/* -------------------------------------------------------------------------- */

function EmptyNotifications({
  filter,
  onReset,
}: {
  filter: NotificationFilter;
  onReset: () => void;
}) {
  const isUnread = filter === "UNREAD";

  return (
    <div className="rounded-[30px] border border-dashed border-white/[0.1] bg-white/[0.02] px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#7567ff]/10 text-[#a78bfa]">
        {isUnread ? (
          <CheckCheck className="h-7 w-7" />
        ) : (
          <Bell className="h-7 w-7" />
        )}
      </div>

      <p className="mt-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#a78bfa]">
        Notifications
      </p>

      <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
        {isUnread
          ? "You're all caught up"
          : "No notifications here"}
      </h2>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/30">
        {isUnread
          ? "There are no unread updates waiting for you."
          : "New PayNova activity and important account updates will appear here."}
      </p>

      {filter !== "ALL" && (
        <button
          type="button"
          onClick={onReset}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-5 text-[10px] font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white"
        >
          View all notifications
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* NOTIFICATION CARD                                                          */
/* -------------------------------------------------------------------------- */

function NotificationCard({
  notification,
  onRead,
  onDelete,
  disabled,
}: {
  notification: Notification;
  onRead: (notification: Notification) => void;
  onDelete: (notification: Notification) => void;
  disabled: boolean;
}) {
  const visual =
    getNotificationVisual(notification);

  const group =
    getNotificationGroup(notification);

  return (
    <article
      className={`group relative overflow-hidden rounded-[26px] border p-4 transition duration-200 sm:p-5 ${
        notification.is_read
          ? "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1] hover:bg-white/[0.03]"
          : "border-[#7567ff]/15 bg-[#7567ff]/[0.045] shadow-[0_12px_40px_rgba(117,103,255,0.05)]"
      }`}
    >
      {!notification.is_read && (
        <div className="absolute left-0 top-0 h-full w-0.5 bg-[#7567ff]" />
      )}

      <div className="flex min-w-0 gap-3.5 sm:gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${visual.iconClass}`}
        >
          {visual.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${visual.badgeClass}`}
                >
                  {getTypeLabel(
                    notification.type,
                  )}
                </span>

                {!notification.is_read && (
                  <span className="inline-flex items-center gap-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-[#a78bfa]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7567ff]" />
                    New
                  </span>
                )}
              </div>

              <h3
                className={`mt-2 break-words text-sm font-black tracking-tight ${
                  notification.is_read
                    ? "text-white/65"
                    : "text-white"
                }`}
              >
                {notification.title}
              </h3>

              <p
                className={`mt-2 break-words text-xs leading-6 ${
                  notification.is_read
                    ? "text-white/25"
                    : "text-white/40"
                }`}
              >
                {notification.message}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
              <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-white/20">
                <Clock3 className="h-3 w-3" />
                {getRelativeTime(
                  notification.created_at,
                )}
              </span>

              <span className="hidden text-[8px] font-medium text-white/15 sm:block">
                {formatDate(
                  notification.created_at,
                )}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
            {notification.reference_type && (
              <span className="rounded-full border border-white/[0.06] bg-white/[0.025] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.08em] text-white/25">
                {notification.reference_type.replace(
                  /_/g,
                  " ",
                )}

                {notification.reference_id
                  ? ` #${notification.reference_id}`
                  : ""}
              </span>
            )}

            {group !== "ALL" && (
              <span className="hidden rounded-full border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.08em] text-white/15 lg:inline-flex">
                {group}
              </span>
            )}

            <div className="ml-auto flex items-center gap-2">
              {!notification.is_read && (
                <button
                  type="button"
                  onClick={() =>
                    onRead(notification)
                  }
                  disabled={disabled}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 text-[9px] font-black text-white/40 transition hover:bg-emerald-400/10 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" />
                  Mark read
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onDelete(notification)
                }
                disabled={disabled}
                className="inline-flex h-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 text-white/20 transition hover:border-red-400/15 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={`Delete ${notification.title}`}
                title="Delete notification"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN PAGE                                                                  */
/* -------------------------------------------------------------------------- */

export default function NotificationsPage() {
  const [
    notifications,
    setNotifications,
  ] = useState<Notification[]>([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filter, setFilter] =
    useState<NotificationFilter>("ALL");

  const [
    confirmClearRead,
    setConfirmClearRead,
  ] = useState(false);

  const loadNotifications =
    useCallback(
      async (silent = false) => {
        try {
          if (silent) {
            setRefreshing(true);
          } else {
            setLoading(true);
          }

          setError("");
          setSuccess("");

          const [
            notificationData,
            unreadData,
          ] = await Promise.all([
            getNotifications(50, 0),
            getUnreadNotificationCount(),
          ]);

          setNotifications(
            Array.isArray(notificationData)
              ? notificationData
              : [],
          );

          setUnreadCount(
            Number.isFinite(unreadData)
              ? unreadData
              : 0,
          );
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your notifications.",
          );
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [],
    );

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const filteredNotifications =
    useMemo(() => {
      return notifications.filter(
        (notification) =>
          matchesFilter(
            notification,
            filter,
          ),
      );
    }, [notifications, filter]);

  const unreadInList = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          !notification.is_read,
      ).length,
    [notifications],
  );

  const readInList =
    notifications.length - unreadInList;

  async function handleMarkRead(
    notification: Notification,
  ) {
    if (notification.is_read) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const updated =
        await markNotificationAsRead(
          notification.id,
        );

      setNotifications((current) =>
        current.map((item) =>
          item.id === updated.id
            ? updated
            : item,
        ),
      );

      setUnreadCount((current) =>
        Math.max(current - 1, 0),
      );

      setSuccess(
        "Notification marked as read.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark this notification as read.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleMarkAllRead() {
    if (unreadCount <= 0) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const result =
        await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        })),
      );

      setUnreadCount(0);

      setSuccess(
        result.updated > 0
          ? `${result.updated} notification${
              result.updated === 1
                ? ""
                : "s"
            } marked as read.`
          : "You're all caught up.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark notifications as read.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete(
    notification: Notification,
  ) {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await deleteNotification(
        notification.id,
      );

      setNotifications((current) =>
        current.filter(
          (item) =>
            item.id !== notification.id,
        ),
      );

      if (!notification.is_read) {
        setUnreadCount((current) =>
          Math.max(current - 1, 0),
        );
      }

      setSuccess(
        "Notification deleted.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete this notification.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDeleteRead() {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const result =
        await deleteReadNotifications();

      setNotifications((current) =>
        current.filter(
          (notification) =>
            !notification.is_read,
        ),
      );

      setConfirmClearRead(false);

      setSuccess(
        result.message ||
          "Read notifications cleared.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to clear read notifications.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#070912] text-white">
      {/* ------------------------------------------------------------------ */}
      {/* V2 AMBIENT BACKGROUND                                               */}
      {/* ------------------------------------------------------------------ */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-250px] h-[520px] w-[740px] -translate-x-1/2 rounded-full bg-[#7567ff]/[0.07] blur-[130px]" />

        <div className="absolute bottom-[-240px] right-[-160px] h-[500px] w-[500px] rounded-full bg-blue-500/[0.035] blur-[130px]" />

        <div className="absolute left-[-180px] top-[52%] h-[360px] w-[360px] rounded-full bg-fuchsia-500/[0.025] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* HEADER */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <Link
              href="/dashboard"
              className="group mb-5 inline-flex items-center gap-2 text-[10px] font-black text-white/35 transition hover:text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] transition group-hover:-translate-x-0.5">
                ←
              </span>

              Dashboard
            </Link>

            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#a78bfa]">
              PayNova notification center
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-black tracking-[-0.055em] sm:text-4xl lg:text-[46px] lg:leading-[1.05]">
                Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-[#7567ff] px-2.5 py-1 text-[9px] font-black text-white shadow-[0_8px_22px_rgba(117,103,255,0.2)]">
                  {unreadCount > 99
                    ? "99+"
                    : unreadCount}{" "}
                  new
                </span>
              )}
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
              Stay updated on deposits, withdrawals,
              investments, tasks, referrals, and important
              account security activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void loadNotifications(true)
            }
            disabled={
              refreshing ||
              actionLoading
            }
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-5 text-[10px] font-black text-white/50 transition hover:border-[#7567ff]/30 hover:bg-[#7567ff]/10 hover:text-[#a78bfa] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing
                  ? "animate-spin"
                  : ""
              }`}
            />

            {refreshing
              ? "Refreshing"
              : "Refresh"}
          </button>
        </header>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-[22px] border border-red-400/15 bg-red-500/[0.06] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-sm font-black text-red-400">
                !
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-300">
                  Notification action failed
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-red-300/55">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setError("")
                }
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-red-300/40 transition hover:bg-red-400/10 hover:text-red-300"
                aria-label="Dismiss error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div
            role="status"
            className="mt-6 rounded-[22px] border border-emerald-400/15 bg-emerald-500/[0.06] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Check className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-emerald-300">
                  Done
                </p>

                <p className="mt-1 text-[11px] leading-5 text-emerald-300/55">
                  {success}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSuccess("")
                }
                className="rounded-lg p-1 text-white/20 transition hover:bg-white/[0.04] hover:text-white/50"
                aria-label="Dismiss success"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* SUMMARY */}
        <section className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[24px] border border-white/[0.07] bg-[#0c101c] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.08)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-white/55">
              <Bell className="h-4 w-4" />
            </div>

            <p className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-white/25">
              Total
            </p>

            <p className="mt-2 text-2xl font-black text-white">
              {notifications.length}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              Loaded notifications
            </p>
          </div>

          <div className="rounded-[24px] border border-[#7567ff]/10 bg-[#0c101c] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.08)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7567ff]/10 text-[#a78bfa]">
              <Info className="h-4 w-4" />
            </div>

            <p className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-white/25">
              Unread
            </p>

            <p className="mt-2 text-2xl font-black text-[#a78bfa]">
              {unreadInList}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              Need your attention
            </p>
          </div>

          <div className="rounded-[24px] border border-emerald-400/10 bg-[#0c101c] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.08)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
              <CheckCheck className="h-4 w-4" />
            </div>

            <p className="mt-4 text-[9px] font-black uppercase tracking-[0.16em] text-white/25">
              Read
            </p>

            <p className="mt-2 text-2xl font-black text-emerald-400">
              {readInList}
            </p>

            <p className="mt-1 text-[10px] font-bold text-white/20">
              Already reviewed
            </p>
          </div>
        </section>

        {/* MAIN NOTIFICATION PANEL */}
        <section className="mt-6 overflow-hidden rounded-[32px] border border-white/[0.07] bg-[#0c101c] shadow-[0_30px_100px_rgba(0,0,0,0.16)]">
          <div className="border-b border-white/[0.06] p-4 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
                  Activity feed
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-white sm:text-2xl">
                  Recent updates
                </h2>

                <p className="mt-1 text-xs leading-5 text-white/25">
                  {filteredNotifications.length}{" "}
                  {filteredNotifications.length ===
                  1
                    ? "notification"
                    : "notifications"}{" "}
                  shown
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={
                    handleMarkAllRead
                  }
                  disabled={
                    unreadCount === 0 ||
                    actionLoading
                  }
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 text-[9px] font-black text-white/40 transition hover:bg-emerald-400/10 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmClearRead(true)
                  }
                  disabled={
                    actionLoading ||
                    readInList === 0
                  }
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 text-[9px] font-black text-white/40 transition hover:border-red-400/15 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear read
                </button>
              </div>
            </div>

            {/* FILTERS */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {(
                [
                  ["ALL", "All"],
                  ["UNREAD", "Unread"],
                  [
                    "TRANSACTIONS",
                    "Transactions",
                  ],
                  ["TASKS", "Tasks"],
                  [
                    "REFERRALS",
                    "Referrals",
                  ],
                  [
                    "SECURITY",
                    "Security",
                  ],
                ] as const
              ).map(
                ([value, label]) => {
                  const active =
                    filter === value;

                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setFilter(value)
                      }
                      className={`shrink-0 rounded-xl px-4 py-2.5 text-[9px] font-black transition ${
                        active
                          ? "bg-[#7567ff] text-white shadow-[0_8px_22px_rgba(117,103,255,0.18)]"
                          : "border border-white/[0.06] bg-white/[0.025] text-white/30 hover:bg-white/[0.05] hover:text-white/60"
                      }`}
                    >
                      {label}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {loading ? (
              <NotificationSkeleton />
            ) : filteredNotifications.length ===
              0 ? (
              <EmptyNotifications
                filter={filter}
                onReset={() =>
                  setFilter("ALL")
                }
              />
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map(
                  (notification) => (
                    <NotificationCard
                      key={notification.id}
                      notification={
                        notification
                      }
                      onRead={
                        handleMarkRead
                      }
                      onDelete={
                        handleDelete
                      }
                      disabled={
                        actionLoading
                      }
                    />
                  ),
                )}
              </div>
            )}
          </div>
        </section>

        {/* INFO */}
        <section className="mt-5 rounded-[28px] border border-[#7567ff]/10 bg-[#7567ff]/[0.045] p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7567ff]/10 text-[#a78bfa]">
              <Bell className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-black text-white/80">
                Important PayNova updates
              </p>

              <p className="mt-1 max-w-3xl text-xs leading-5 text-white/30">
                Keep an eye on this page for wallet activity,
                investment updates, task verification results,
                referral rewards, and account security alerts.
              </p>
            </div>
          </div>
        </section>

        {/* QUICK NAV */}
        <nav className="flex flex-wrap items-center justify-center gap-1 py-7">
          {[
            {
              href: "/dashboard",
              label: "Dashboard",
            },
            {
              href: "/wallet",
              label: "Wallet",
            },
            {
              href: "/transactions",
              label: "Transactions",
            },
            {
              href: "/tasks",
              label: "Task Wallet",
            },
            {
              href: "/referrals",
              label: "Referrals",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[10px] font-bold text-white/25 transition hover:bg-white/[0.035] hover:text-white/60"
            >
              {item.label}

              <ChevronRight className="h-3 w-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>
          ))}
        </nav>
      </div>

      {/* CLEAR READ CONFIRMATION */}
      {confirmClearRead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[30px] border border-white/[0.08] bg-[#101522] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.4)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#a78bfa]">
                  Clear notifications
                </p>

                <h2 className="mt-2 text-xl font-black text-white">
                  Delete all read notifications?
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setConfirmClearRead(
                    false,
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] text-white/30 transition hover:bg-white/[0.07] hover:text-white"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-6 text-white/35">
              This permanently removes notifications you have already
              marked as read. Unread notifications will remain.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() =>
                  setConfirmClearRead(
                    false,
                  )
                }
                className="h-11 rounded-xl border border-white/[0.08] bg-white/[0.025] px-5 text-[10px] font-black text-white/50 transition hover:bg-white/[0.05] hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleDeleteRead()
                }
                disabled={actionLoading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 text-[10px] font-black text-white shadow-[0_10px_25px_rgba(239,68,68,0.16)] transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionLoading ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Clearing...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear read
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}