"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
  Clock3,
  Loader2,
  ListChecks,
  RefreshCw,
  ShieldAlert,
  Trash2,
  TrendingUp,
  UserPlus,
  WalletCards,
  X,
} from "lucide-react";

import {
  deleteNotification,
  deleteReadNotifications,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from "@/lib/api";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function formatNotificationDate(
  date: string | null | undefined,
) {
  if (!date) {
    return "";
  }

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function getNotificationIcon(type: string) {
  const normalized = String(type || "").toUpperCase();

  if (normalized.includes("DEPOSIT")) {
    return ArrowDownToLine;
  }

  if (
    normalized.includes("WITHDRAWAL") ||
    normalized.includes("WALLET")
  ) {
    return ArrowUpRight;
  }

  if (
    normalized.includes("PAYMENT") ||
    normalized.includes("TRANSACTION")
  ) {
    return WalletCards;
  }

  if (normalized.includes("TASK")) {
    return ListChecks;
  }

  if (normalized.includes("INVESTMENT")) {
    return TrendingUp;
  }

  if (normalized.includes("REFERRAL")) {
    return UserPlus;
  }

  if (
    normalized.includes("SECURITY") ||
    normalized.includes("LOGIN")
  ) {
    return ShieldAlert;
  }

  return Bell;
}

function getNotificationTheme(
  type: string,
  isRead: boolean,
) {
  if (isRead) {
    return {
      wrapper:
        "border-slate-200 bg-slate-50",
      icon: "text-slate-400",
      accent: "bg-slate-300",
      badge:
        "border-slate-200 bg-slate-100 text-slate-500",
    };
  }

  const normalized = String(
    type || "",
  ).toUpperCase();

  if (
    normalized.includes("SECURITY") ||
    normalized.includes("LOGIN")
  ) {
    return {
      wrapper:
        "border-amber-200 bg-amber-50",
      icon: "text-amber-600",
      accent: "bg-amber-500",
      badge:
        "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  if (normalized.includes("TASK")) {
    return {
      wrapper:
        "border-violet-200 bg-violet-50",
      icon: "text-violet-600",
      accent: "bg-violet-500",
      badge:
        "border-violet-200 bg-violet-50 text-violet-700",
    };
  }

  if (normalized.includes("INVESTMENT")) {
    return {
      wrapper:
        "border-blue-200 bg-blue-50",
      icon: "text-blue-600",
      accent: "bg-blue-500",
      badge:
        "border-blue-200 bg-blue-50 text-blue-700",
    };
  }

  if (normalized.includes("REFERRAL")) {
    return {
      wrapper:
        "border-fuchsia-200 bg-fuchsia-50",
      icon: "text-fuchsia-600",
      accent: "bg-fuchsia-500",
      badge:
        "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700",
    };
  }

  return {
    wrapper:
      "border-emerald-200 bg-emerald-50",
    icon: "text-emerald-600",
    accent: "bg-emerald-500",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  };
}

/* -------------------------------------------------------------------------- */
/* SKELETON                                                                   */
/* -------------------------------------------------------------------------- */

function NotificationSkeleton() {
  return (
    <div className="animate-pulse p-5 sm:p-6">
      <div className="flex gap-4">
        <div className="h-12 w-12 shrink-0 rounded-2xl bg-slate-100" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="w-full space-y-2.5">
              <div className="h-4 w-44 rounded-full bg-slate-100" />
              <div className="h-3 w-full max-w-2xl rounded-full bg-slate-100" />
              <div className="h-3 w-4/5 max-w-xl rounded-full bg-slate-100" />
            </div>

            <div className="h-3 w-28 rounded-full bg-slate-100" />
          </div>

          <div className="mt-5 h-8 w-24 rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STAT CARD                                                                  */
/* -------------------------------------------------------------------------- */

function StatCard({
  label,
  value,
  icon: Icon,
  accent = "neutral",
}: {
  label: string;
  value: number;
  icon: typeof Bell;
  accent?: "green" | "neutral";
}) {
  const green = accent === "green";

  return (
    <div
      className={`relative overflow-hidden rounded-[24px] border p-4 shadow-[0_8px_30px_rgba(15,23,42,0.035)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,23,42,0.06)] sm:p-5 ${
        green
          ? "border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white"
          : "border-slate-200 bg-white"
      }`}
    >
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl ${
          green
            ? "bg-emerald-300/20"
            : "bg-slate-300/20"
        }`}
      />

      <div className="relative flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p
            className={`truncate text-[9px] font-black uppercase tracking-[0.16em] ${
              green
                ? "text-emerald-600"
                : "text-slate-400"
            }`}
          >
            {label}
          </p>

          <p
            className={`mt-2 text-2xl font-black tracking-tight sm:text-3xl ${
              green
                ? "text-emerald-950"
                : "text-slate-950"
            }`}
          >
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:h-11 sm:w-11 sm:rounded-2xl ${
            green
              ? "border-emerald-100 bg-white text-emerald-600"
              : "border-slate-100 bg-slate-50 text-slate-400"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PAGE                                                                       */
/* -------------------------------------------------------------------------- */

export default function NotificationsPage() {
  const [
    notifications,
    setNotifications,
  ] = useState<Notification[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const [markingAll, setMarkingAll] =
    useState(false);

  const [deletingRead, setDeletingRead] =
    useState(false);

  const [error, setError] = useState("");

  /* ---------------------------------------------------------------------- */
  /* LOAD                                                                    */
  /* ---------------------------------------------------------------------- */

  const loadNotifications = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data =
          await getNotifications(100, 0);

        setNotifications(
          Array.isArray(data) ? data : [],
        );
      } catch (err) {
        console.error(
          "Failed to load notifications:",
          err,
        );

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load notifications.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  /* ---------------------------------------------------------------------- */
  /* ACTIONS                                                                 */
  /* ---------------------------------------------------------------------- */

  async function handleMarkRead(
    notificationId: number,
  ) {
    try {
      setActionLoading(notificationId);
      setError("");

      await markNotificationAsRead(
        notificationId,
      );

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? {
                ...notification,
                is_read: true,
              }
            : notification,
        ),
      );
    } catch (err) {
      console.error(
        "Failed to mark notification as read:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notification.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDelete(
    notificationId: number,
  ) {
    try {
      setActionLoading(notificationId);
      setError("");

      await deleteNotification(
        notificationId,
      );

      setNotifications((current) =>
        current.filter(
          (notification) =>
            notification.id !== notificationId,
        ),
      );
    } catch (err) {
      console.error(
        "Failed to delete notification:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete notification.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function handleMarkAllRead() {
    try {
      setMarkingAll(true);
      setError("");

      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        })),
      );
    } catch (err) {
      console.error(
        "Failed to mark all notifications as read:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark notifications as read.",
      );
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleDeleteRead() {
    try {
      setDeletingRead(true);
      setError("");

      await deleteReadNotifications();

      setNotifications((current) =>
        current.filter(
          (notification) =>
            !notification.is_read,
        ),
      );
    } catch (err) {
      console.error(
        "Failed to delete read notifications:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete notifications.",
      );
    } finally {
      setDeletingRead(false);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* DERIVED DATA                                                            */
  /* ---------------------------------------------------------------------- */

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          !notification.is_read,
      ).length,
    [notifications],
  );

  const readCount =
    notifications.length - unreadCount;

  /* ---------------------------------------------------------------------- */
  /* RENDER                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <main className="min-h-screen w-full bg-[#f5f8f6] px-4 py-5 text-slate-950 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
      <div className="mx-auto w-full max-w-6xl">
        {/* ---------------------------------------------------------------- */}
        {/* HERO                                                              */}
        {/* ---------------------------------------------------------------- */}

        <header className="mb-6 overflow-hidden rounded-[30px] border border-[#dce9e2] bg-white shadow-[0_18px_60px_rgba(16,40,28,0.055)] sm:mb-7">
          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-emerald-100/60 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-teal-100/35 blur-3xl" />

            <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_10px_25px_rgba(5,150,105,0.22)]">
                    <Bell
                      className="h-5 w-5 text-white"
                      strokeWidth={2.2}
                    />

                    {unreadCount > 0 && (
                      <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[8px] font-black text-white shadow-sm">
                        {unreadCount > 99
                          ? "99+"
                          : unreadCount}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                        PayNova
                      </p>

                      <span className="h-1 w-1 rounded-full bg-slate-300" />

                      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Account activity
                      </span>
                    </div>

                    <h1 className="mt-1 text-2xl font-black tracking-[-0.035em] text-slate-950 sm:text-3xl">
                      Notifications
                    </h1>
                  </div>
                </div>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-500 sm:text-[15px]">
                  Keep track of payments, wallet
                  movements, tasks, investments,
                  referrals and important security
                  activity — all in one place.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-black text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    {notifications.length} total
                  </span>

                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-black text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {unreadCount} unread
                  </span>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={
                    markingAll ||
                    unreadCount === 0
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {markingAll ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCheck className="h-4 w-4" />
                  )}

                  <span className="hidden xs:inline sm:inline">
                    Mark all read
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDeleteRead}
                  disabled={
                    deletingRead ||
                    readCount === 0
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-red-100 bg-white px-4 py-2.5 text-xs font-black text-red-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {deletingRead ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}

                  <span className="hidden sm:inline">
                    Clear read
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    loadNotifications(true)
                  }
                  disabled={refreshing}
                  aria-label="Refresh notifications"
                  className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1 sm:w-11 sm:px-0"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      refreshing
                        ? "animate-spin"
                        : ""
                    }`}
                  />

                  <span className="sm:hidden">
                    Refresh
                  </span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* ---------------------------------------------------------------- */}
        {/* SUMMARY                                                           */}
        {/* ---------------------------------------------------------------- */}

        <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4">
          <StatCard
            label="Total notifications"
            value={notifications.length}
            icon={Bell}
          />

          <StatCard
            label="Unread notifications"
            value={unreadCount}
            icon={CheckCheck}
            accent="green"
          />
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* ERROR                                                             */}
        {/* ---------------------------------------------------------------- */}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
              <AlertCircle className="h-4 w-4 text-red-500" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-red-900">
                Something went wrong
              </p>

              <p className="mt-1 break-words text-xs leading-5 text-red-700 sm:text-sm">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-red-400 transition hover:bg-red-100 hover:text-red-600"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* FEED                                                              */}
        {/* ---------------------------------------------------------------- */}

        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-emerald-600">
                Activity feed
              </p>

              <h2 className="mt-1 text-lg font-black tracking-tight text-slate-950">
                Recent notifications
              </h2>
            </div>

            {!loading &&
              notifications.length > 0 && (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-black text-slate-500">
                  {notifications.length}{" "}
                  {notifications.length === 1
                    ? "item"
                    : "items"}
                </span>
              )}
          </div>

          {loading ? (
            <div className="divide-y divide-slate-100">
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-[22px] border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50">
                <div className="absolute inset-0 rounded-[22px] bg-emerald-400/10 blur-xl" />

                <Bell className="relative h-7 w-7 text-emerald-600" />
              </div>

              <h2 className="mt-5 text-lg font-black tracking-tight text-slate-950">
                You&apos;re all caught up
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                New account activity, payments,
                tasks, investments and security
                updates will appear here.
              </p>

              <button
                type="button"
                onClick={() =>
                  loadNotifications(true)
                }
                disabled={refreshing}
                className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    refreshing
                      ? "animate-spin"
                      : ""
                  }`}
                />

                Refresh
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map(
                (notification) => {
                  const Icon =
                    getNotificationIcon(
                      notification.type,
                    );

                  const theme =
                    getNotificationTheme(
                      notification.type,
                      notification.is_read,
                    );

                  const isActionLoading =
                    actionLoading ===
                    notification.id;

                  return (
                    <article
                      key={notification.id}
                      className={`group relative overflow-hidden p-4 transition duration-200 sm:p-6 ${
                        notification.is_read
                          ? "bg-white hover:bg-slate-50/70"
                          : "bg-emerald-50/30 hover:bg-emerald-50/55"
                      }`}
                    >
                      {!notification.is_read && (
                        <div
                          className={`absolute inset-y-0 left-0 w-1 ${theme.accent}`}
                        />
                      )}

                      <div className="flex min-w-0 gap-3.5 sm:gap-4">
                        {/* ICON */}
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border sm:h-12 sm:w-12 ${theme.wrapper}`}
                        >
                          <Icon
                            className={`h-5 w-5 ${theme.icon}`}
                            strokeWidth={2.1}
                          />
                        </div>

                        {/* CONTENT */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-2">
                                <h3
                                  className={`min-w-0 break-words text-sm font-black leading-5 ${
                                    notification.is_read
                                      ? "text-slate-700"
                                      : "text-slate-950"
                                  }`}
                                >
                                  {notification.title}
                                </h3>

                                {!notification.is_read && (
                                  <span
                                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]"
                                    aria-label="Unread notification"
                                  />
                                )}
                              </div>

                              <p className="mt-2 break-words text-sm leading-6 text-slate-500">
                                {notification.message}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-slate-400">
                              <Clock3 className="h-3.5 w-3.5" />

                              <span>
                                {formatNotificationDate(
                                  notification.created_at,
                                )}
                              </span>
                            </div>
                          </div>

                          {/* META */}
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] ${theme.badge}`}
                            >
                              {String(
                                notification.type ||
                                  "General",
                              )
                                .replaceAll(
                                  "_",
                                  " ",
                                )
                                .toLowerCase()
                                .replace(
                                  /\b\w/g,
                                  (character) =>
                                    character.toUpperCase(),
                                )}
                            </span>

                            {notification.is_read && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[9px] font-bold text-slate-400">
                                <CheckCheck className="h-3 w-3" />
                                Read
                              </span>
                            )}
                          </div>

                          {/* ACTIONS */}
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {!notification.is_read && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleMarkRead(
                                    notification.id,
                                  )
                                }
                                disabled={
                                  isActionLoading
                                }
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-emerald-100 bg-white px-3 py-2 text-[11px] font-black text-emerald-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                {isActionLoading ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}

                                Mark read
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(
                                  notification.id,
                                )
                              }
                              disabled={
                                isActionLoading
                              }
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-black text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              {isActionLoading ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}

                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* FOOTER                                                           */}
        {/* ---------------------------------------------------------------- */}

        {!loading &&
          notifications.length > 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-6 text-center text-[10px] font-medium text-slate-400 sm:flex-row">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

              <span>
                Notifications reflect activity
                across your PayNova account.
              </span>
            </div>
          )}
      </div>
    </main>
  );
}