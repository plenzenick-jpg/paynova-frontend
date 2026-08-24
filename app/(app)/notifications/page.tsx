
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Clock3,
  Info,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Wallet,
  X,
} from "lucide-react";

import {
  deleteNotification,
  deleteReadNotifications,
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from "@/lib/api";

/* ============================================================
   HELPERS
============================================================ */

function formatDate(value: string): string {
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

function formatRelativeTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const diff = Date.now() - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) {
    return "Just now";
  }

  if (diff < hour) {
    return `${Math.floor(diff / minute)}m ago`;
  }

  if (diff < day) {
    return `${Math.floor(diff / hour)}h ago`;
  }

  if (diff < 7 * day) {
    return `${Math.floor(diff / day)}d ago`;
  }

  return formatDate(value);
}

function formatType(type: string): string {
  return String(type || "GENERAL")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function getNotificationStyle(type: string) {
  const normalized = String(type || "").toUpperCase();

  if (
    normalized.includes("SUCCESS") ||
    normalized.includes("APPROVED") ||
    normalized.includes("COMPLETED") ||
    normalized.includes("REWARD")
  ) {
    return {
      icon: CheckCheck,
      iconClass: "bg-[#eaf5ef] text-[#31805a]",
      badgeClass: "bg-[#eaf5ef] text-[#31805a]",
      accent: "bg-[#31805a]",
    };
  }

  if (
    normalized.includes("DEPOSIT") ||
    normalized.includes("WALLET") ||
    normalized.includes("PAYMENT")
  ) {
    return {
      icon: Wallet,
      iconClass: "bg-[#eaf3fb] text-[#285b8f]",
      badgeClass: "bg-[#eaf3fb] text-[#285b8f]",
      accent: "bg-[#285b8f]",
    };
  }

  if (
    normalized.includes("SECURITY") ||
    normalized.includes("PASSWORD") ||
    normalized.includes("LOGIN")
  ) {
    return {
      icon: ShieldCheck,
      iconClass: "bg-[#f0edfb] text-[#705fb0]",
      badgeClass: "bg-[#f0edfb] text-[#705fb0]",
      accent: "bg-[#705fb0]",
    };
  }

  if (
    normalized.includes("WARNING") ||
    normalized.includes("FAILED") ||
    normalized.includes("REJECT") ||
    normalized.includes("ERROR")
  ) {
    return {
      icon: Info,
      iconClass: "bg-[#fff4e8] text-[#b96b25]",
      badgeClass: "bg-[#fff4e8] text-[#b96b25]",
      accent: "bg-[#b96b25]",
    };
  }

  return {
    icon: Bell,
    iconClass: "bg-[#eef2f6] text-[#5f7288]",
    badgeClass: "bg-[#eef2f6] text-[#5f7288]",
    accent: "bg-[#5f7288]",
  };
}

/* ============================================================
   LOADING
============================================================ */

function NotificationSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[22px] border border-[#dfe5eb] bg-white p-4 shadow-[0_7px_25px_rgba(15,35,58,.035)] sm:p-5">
      <div className="flex gap-3">
        <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#edf1f5]" />

        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-3">
            <div className="h-3.5 w-32 rounded-full bg-[#edf1f5]" />
            <div className="h-3 w-12 rounded-full bg-[#f1f3f6]" />
          </div>

          <div className="mt-3 h-3 w-full rounded-full bg-[#f1f3f6]" />
          <div className="mt-2 h-3 w-4/5 rounded-full bg-[#f1f3f6]" />

          <div className="mt-4 h-7 w-20 rounded-full bg-[#edf1f5]" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   NOTIFICATION CARD
============================================================ */

function NotificationCard({
  notification,
  busy,
  onRead,
  onDelete,
}: {
  notification: Notification;
  busy: boolean;
  onRead: (notification: Notification) => void;
  onDelete: (notification: Notification) => void;
}) {
  const style = getNotificationStyle(
    notification.type,
  );

  const Icon = style.icon;

  return (
    <article
      className={`relative overflow-hidden rounded-[23px] border bg-white p-4 shadow-[0_7px_28px_rgba(15,35,58,.04)] transition duration-200 sm:p-5 ${
        notification.is_read
          ? "border-[#e1e7ed]"
          : "border-[#d7e0e8] shadow-[0_10px_32px_rgba(15,35,58,.06)]"
      }`}
    >
      {!notification.is_read && (
        <span
          className={`absolute left-0 top-5 h-8 w-1 rounded-r-full ${style.accent}`}
        />
      )}

      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] ${style.iconClass}`}
        >
          <Icon size={17} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3
                className={`truncate text-sm tracking-[-0.02em] ${
                  notification.is_read
                    ? "font-bold text-[#42566c]"
                    : "font-black text-[#0b1f3a]"
                }`}
              >
                {notification.title}
              </h3>

              <p className="mt-1 text-[9px] font-black uppercase tracking-[0.1em] text-[#a0aab4]">
                {formatType(notification.type)}
              </p>
            </div>

            <span className="shrink-0 text-[9px] font-semibold text-[#a2adb8]">
              {formatRelativeTime(
                notification.created_at,
              )}
            </span>
          </div>

          <p
            className={`mt-3 text-[11px] leading-5 ${
              notification.is_read
                ? "text-[#94a0ad]"
                : "text-[#6f8093]"
            }`}
          >
            {notification.message}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${style.badgeClass}`}
            >
              {notification.is_read
                ? "Read"
                : "New"}
            </span>

            {notification.reference_type && (
              <span className="rounded-full bg-[#f3f5f7] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-[#8795a4]">
                {formatType(
                  notification.reference_type,
                )}

                {notification.reference_id
                  ? ` #${notification.reference_id}`
                  : ""}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#edf0f3] pt-3">
            {!notification.is_read && (
              <button
                type="button"
                onClick={() => onRead(notification)}
                disabled={busy}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#edf2f7] px-3 text-[9px] font-black text-[#285b8f] transition hover:bg-[#e4ebf3] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Check size={13} />
                Mark as read
              </button>
            )}

            <button
              type="button"
              onClick={() => onDelete(notification)}
              disabled={busy}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-[9px] font-black text-[#a0aab4] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={13} />
              Delete
            </button>

            {notification.reference_id &&
              notification.reference_type && (
                <span className="ml-auto text-[9px] font-semibold text-[#aeb7c0]">
                  {formatDate(
                    notification.created_at,
                  )}
                </span>
              )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyNotifications({
  filter,
  onReset,
}: {
  filter: "ALL" | "UNREAD";
  onReset: () => void;
}) {
  const unread = filter === "UNREAD";

  return (
    <div className="rounded-[26px] border border-dashed border-[#d8e0e7] bg-white px-5 py-14 text-center shadow-[0_7px_28px_rgba(15,35,58,.035)] sm:py-16">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#edf2f7] text-[#607389]">
        <Bell size={21} />
      </div>

      <p className="mt-5 text-[9px] font-black uppercase tracking-[0.17em] text-[#7890aa]">
        Notifications
      </p>

      <h2 className="mt-2 text-xl font-black tracking-[-0.035em] text-[#243a50]">
        {unread
          ? "You're all caught up"
          : "No notifications yet"}
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-[#9aa6b2]">
        {unread
          ? "You have no unread PayNova notifications right now."
          : "Important account, wallet, task, investment and security updates will appear here."}
      </p>

      {unread && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 min-h-10 rounded-xl bg-[#0b1f3a] px-4 text-[9px] font-black text-white transition hover:bg-[#102b50]"
        >
          View all notifications
        </button>
      )}
    </div>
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
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  tone: "blue" | "green";
}) {
  const styles =
    tone === "green"
      ? {
          wrapper: "bg-[#f2faf5]",
          icon: "bg-[#eaf5ef] text-[#31805a]",
          label: "text-[#7d9588]",
          value: "text-[#286346]",
        }
      : {
          wrapper: "bg-[#f5f8fb]",
          icon: "bg-[#eaf3fb] text-[#285b8f]",
          label: "text-[#8d9baa]",
          value: "text-[#0b1f3a]",
        };

  return (
    <div
      className={`rounded-[20px] p-4 transition duration-200 hover:-translate-y-0.5 ${styles.wrapper}`}
    >
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${styles.icon}`}
      >
        {icon}
      </div>

      <p
        className={`mt-3 text-[8px] font-black uppercase tracking-[0.12em] ${styles.label}`}
      >
        {label}
      </p>

      <p
        className={`mt-1 text-xl font-black tracking-[-0.04em] ${styles.value}`}
      >
        {value}
      </p>

      <p className="mt-1 text-[9px] font-bold text-[#9aa6b2]">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [actionId, setActionId] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [filter, setFilter] =
    useState<"ALL" | "UNREAD">("ALL");

  /* ==========================================================
     LOAD
  ========================================================== */

  const loadNotifications = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const [
          notificationsData,
          unread,
        ] = await Promise.all([
          getNotifications(50, 0),
          getUnreadNotificationCount(),
        ]);

        setNotifications(
          Array.isArray(notificationsData)
            ? notificationsData
            : [],
        );

        setUnreadCount(
          Number.isFinite(unread)
            ? unread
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

  /* ==========================================================
     MARK ONE AS READ
  ========================================================== */

  async function handleMarkRead(
    notification: Notification,
  ) {
    if (
      notification.is_read ||
      actionId !== null
    ) {
      return;
    }

    try {
      setActionId(notification.id);
      setError("");
      setSuccess("");

      await markNotificationAsRead(
        notification.id,
      );

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                is_read: true,
              }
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
          : "Unable to mark the notification as read.",
      );
    } finally {
      setActionId(null);
    }
  }

  /* ==========================================================
     MARK ALL READ
  ========================================================== */

  async function handleMarkAllRead() {
    if (
      unreadCount <= 0 ||
      actionId !== null
    ) {
      return;
    }

    try {
      setActionId(-1);
      setError("");
      setSuccess("");

      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          is_read: true,
        })),
      );

      setUnreadCount(0);

      setSuccess(
        "All notifications have been marked as read.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark all notifications as read.",
      );
    } finally {
      setActionId(null);
    }
  }

  /* ==========================================================
     DELETE ONE
  ========================================================== */

  async function handleDelete(
    notification: Notification,
  ) {
    if (actionId !== null) {
      return;
    }

    try {
      setActionId(notification.id);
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
      setActionId(null);
    }
  }

  /* ==========================================================
     DELETE READ
  ========================================================== */

  async function handleDeleteRead() {
    const hasReadNotifications =
      notifications.some(
        (item) => item.is_read,
      );

    if (
      actionId !== null ||
      !hasReadNotifications
    ) {
      return;
    }

    try {
      setActionId(-2);
      setError("");
      setSuccess("");

      await deleteReadNotifications();

      setNotifications((current) =>
        current.filter(
          (item) => !item.is_read,
        ),
      );

      setSuccess(
        "Read notifications have been cleared.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to clear read notifications.",
      );
    } finally {
      setActionId(null);
    }
  }

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const unreadNotifications = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          !notification.is_read,
      ),
    [notifications],
  );

  const filteredNotifications =
    filter === "UNREAD"
      ? unreadNotifications
      : notifications;

  const readCount =
    notifications.length -
    unreadNotifications.length;

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="relative mx-auto w-full max-w-[620px] px-4 pb-8 pt-5 sm:px-5">
        {/* ====================================================
            AMBIENT DASHBOARD BACKGROUND
        ==================================================== */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[340px] overflow-hidden"
        >
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#12365e]/[0.08] blur-[90px]" />

          <div className="absolute right-[-80px] top-12 h-64 w-64 rounded-full bg-[#245b91]/[0.045] blur-[100px]" />

          <div className="absolute inset-0 opacity-[0.02] [background-image:linear-gradient(rgba(15,35,58,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(15,35,58,0.8)_1px,transparent_1px)] [background-size:42px_42px]" />
        </div>

        <div className="relative z-10">
          {/* ==================================================
              PAGE HERO
          ================================================== */}

          <header className="mt-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#dce4ec] bg-white px-3 py-1.5 shadow-sm">
                  <Bell
                    size={12}
                    className="text-[#285b8f]"
                  />

                  <span className="text-[8px] font-black uppercase tracking-[0.18em] text-[#607389]">
                    PayNova updates
                  </span>
                </div>

                <h1 className="mt-3 text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a] sm:text-[32px]">
                  Notifications
                </h1>

                <p className="mt-2 max-w-xl text-[11px] leading-5 text-[#8795a4]">
                  Stay updated on your wallet,
                  tasks, investments, security and
                  important account activity.
                </p>
              </div>

              {unreadCount > 0 && (
                <div className="shrink-0 rounded-[18px] border border-[#dce4ec] bg-white px-3 py-2 text-center shadow-sm">
                  <p className="text-lg font-black tracking-[-0.04em] text-[#0b1f3a]">
                    {unreadCount}
                  </p>

                  <p className="text-[8px] font-black uppercase tracking-[0.1em] text-[#91a0af]">
                    Unread
                  </p>
                </div>
              )}
            </div>
          </header>

          {/* ==================================================
              FEEDBACK
          ================================================== */}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-[20px] border border-red-200 bg-red-50 p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                  !
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-red-800">
                    Notifications couldn't load
                  </p>

                  <p className="mt-1 break-words text-[10px] leading-5 text-red-600">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      void loadNotifications(
                        true,
                      )
                    }
                    disabled={refreshing}
                    className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-xl bg-red-100 px-3.5 text-[9px] font-black text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw
                      size={12}
                      className={
                        refreshing
                          ? "animate-spin"
                          : ""
                      }
                    />

                    Retry
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setError("")
                  }
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-100"
                  aria-label="Dismiss error"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mt-5 rounded-[20px] border border-emerald-200 bg-emerald-50 p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <Check size={14} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-emerald-800">
                    Done
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-emerald-700">
                    {success}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSuccess("")
                  }
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-emerald-600 transition hover:bg-emerald-100"
                  aria-label="Dismiss success"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          )}

          {/* ==================================================
              OVERVIEW
          ================================================== */}

          <section className="mt-5 rounded-[25px] border border-[#dfe5eb] bg-white p-4 shadow-[0_8px_30px_rgba(15,35,58,.045)]">
            <div className="grid grid-cols-2 gap-2.5">
              <SummaryCard
                icon={<Bell size={15} />}
                label="Total"
                value={
                  loading
                    ? "—"
                    : String(
                        notifications.length,
                      )
                }
                description="All notifications"
                tone="blue"
              />

              <SummaryCard
                icon={<Clock3 size={15} />}
                label="Unread"
                value={
                  loading
                    ? "—"
                    : String(unreadCount)
                }
                description="Need your attention"
                tone="green"
              />
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={
                  unreadCount === 0 ||
                  actionId !== null
                }
                className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#0b1f3a] px-4 text-[9px] font-black text-white transition hover:bg-[#102b50] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={13} />

                Mark all as read
              </button>

              <button
                type="button"
                onClick={handleDeleteRead}
                disabled={
                  readCount === 0 ||
                  actionId !== null
                }
                className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e0e6eb] bg-white px-4 text-[9px] font-black text-[#687a8d] transition hover:bg-[#f7f9fb] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={13} />

                Clear read
              </button>
            </div>
          </section>

          {/* ==================================================
              ACTIVITY HEADER
          ================================================== */}

          <section className="mt-7">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
                  Activity
                </p>

                <h2 className="mt-1 text-[18px] font-black tracking-[-0.035em] text-[#0b1f3a]">
                  Your updates
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  void loadNotifications(
                    true,
                  )
                }
                disabled={refreshing}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#dfe5eb] bg-white text-[#607389] shadow-sm transition hover:text-[#285b8f] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Refresh notifications"
              >
                <RefreshCw
                  size={14}
                  className={
                    refreshing
                      ? "animate-spin"
                      : ""
                  }
                />
              </button>
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {[
                {
                  value: "ALL" as const,
                  label: "All",
                  count: notifications.length,
                },
                {
                  value: "UNREAD" as const,
                  label: "Unread",
                  count: unreadCount,
                },
              ].map(({ value, label, count }) => {
                const active = filter === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setFilter(value)
                    }
                    className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-[9px] font-black transition ${
                      active
                        ? "bg-[#0b1f3a] text-white shadow-sm"
                        : "border border-[#dfe5eb] bg-white text-[#8291a2] hover:bg-[#f8fafb]"
                    }`}
                  >
                    {label}

                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[8px] ${
                        active
                          ? "bg-white/10 text-white/75"
                          : "bg-[#f0f3f6] text-[#91a0af]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ==================================================
              LIST
          ================================================== */}

          <section className="mt-4">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map(
                  (item) => (
                    <NotificationSkeleton
                      key={item}
                    />
                  ),
                )}
              </div>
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
                      key={
                        notification.id
                      }
                      notification={
                        notification
                      }
                      busy={
                        actionId ===
                        notification.id ||
                        actionId === -1 ||
                        actionId === -2
                      }
                      onRead={
                        handleMarkRead
                      }
                      onDelete={
                        handleDelete
                      }
                    />
                  ),
                )}
              </div>
            )}
          </section>

          {/* ==================================================
              SECURITY NOTE
          ================================================== */}

          <section className="mt-5 rounded-[21px] border border-[#dfe5eb] bg-white p-4 shadow-[0_7px_25px_rgba(15,35,58,.035)]">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
                <ShieldCheck size={15} />
              </div>

              <div>
                <p className="text-[10px] font-black text-[#42566c]">
                  Stay alert
                </p>

                <p className="mt-1 text-[9px] leading-5 text-[#9aa6b2]">
                  PayNova notifications may contain important
                  account and transaction information. Never share
                  your password, OTP or security codes with anyone.
                </p>
              </div>
            </div>
          </section>

          {/* ==================================================
              FOOTER
          ================================================== */}

          <div className="flex items-center justify-center gap-2 py-7 text-[9px] font-bold text-[#a2adb8]">
            <Bell size={12} />

            You're up to date with PayNova.
          </div>
        </div>
      </div>
    </main>
  );
}

