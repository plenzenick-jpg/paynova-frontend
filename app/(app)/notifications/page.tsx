"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Clock3,
  Loader2,
  Trash2,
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

function formatNotificationDate(date: string) {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "";
  }

  return value.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getNotificationIcon(type: string) {
  const normalized = type.toUpperCase();

  if (
    normalized.includes("DEPOSIT") ||
    normalized.includes("PAYMENT")
  ) {
    return "₦";
  }

  if (
    normalized.includes("WITHDRAWAL") ||
    normalized.includes("WALLET")
  ) {
    return "↗";
  }

  if (normalized.includes("TASK")) {
    return "✓";
  }

  if (normalized.includes("INVESTMENT")) {
    return "◆";
  }

  if (normalized.includes("REFERRAL")) {
    return "👥";
  }

  if (
    normalized.includes("SECURITY") ||
    normalized.includes("LOGIN")
  ) {
    return "!";
  }

  return "•";
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<
    Notification[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const [markingAll, setMarkingAll] =
    useState(false);

  const [deletingRead, setDeletingRead] =
    useState(false);

  const [error, setError] = useState("");

  const loadNotifications = useCallback(
    async () => {
      try {
        setError("");

        const data = await getNotifications(
          100,
          0,
        );

        setNotifications(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load notifications.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function handleMarkRead(
    notificationId: number,
  ) {
    try {
      setActionLoading(notificationId);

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
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete notifications.",
      );
    } finally {
      setDeletingRead(false);
    }
  }

  const unreadCount =
    notifications.filter(
      (notification) =>
        !notification.is_read,
    ).length;

  return (
    <main className="min-h-screen bg-[#07090d] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        {/* HEADER */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                <Bell className="h-5 w-5 text-white" />
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Notifications
              </h1>
            </div>

            <p className="text-sm text-white/50">
              Stay updated with everything happening
              on your PayNova account.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={
                markingAll || unreadCount === 0
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {markingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4" />
              )}

              Mark all read
            </button>

            <button
              type="button"
              onClick={handleDeleteRead}
              disabled={deletingRead}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.06] px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/[0.1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {deletingRead ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}

              Clear read
            </button>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
            <p className="text-xs uppercase tracking-wider text-white/40">
              Total
            </p>

            <p className="mt-1 text-2xl font-bold">
              {notifications.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
            <p className="text-xs uppercase tracking-wider text-white/40">
              Unread
            </p>

            <p className="mt-1 text-2xl font-bold text-white">
              {unreadCount}
            </p>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-4">
            <X className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

            <p className="text-sm text-red-200">
              {error}
            </p>
          </div>
        )}

        {/* CONTENT */}
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]">
          {loading ? (
            <div className="flex min-h-[360px] items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-white/50" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                <Bell className="h-7 w-7 text-white/40" />
              </div>

              <h2 className="text-lg font-semibold">
                You're all caught up
              </h2>

              <p className="mt-1 max-w-sm text-sm text-white/45">
                New account activity, payments,
                tasks and security updates will
                appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {notifications.map(
                (notification) => (
                  <article
                    key={notification.id}
                    className={`group relative p-4 transition sm:p-5 ${
                      notification.is_read
                        ? "bg-transparent"
                        : "bg-white/[0.035]"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-sm font-bold ${
                          notification.is_read
                            ? "border-white/10 bg-white/[0.04] text-white/45"
                            : "border-white/15 bg-white/[0.08] text-white"
                        }`}
                      >
                        {getNotificationIcon(
                          notification.type,
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="font-semibold text-white">
                                {notification.title}
                              </h2>

                              {!notification.is_read && (
                                <span className="h-2 w-2 rounded-full bg-white" />
                              )}
                            </div>

                            <p className="mt-1 text-sm leading-6 text-white/55">
                              {notification.message}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 text-xs text-white/35">
                            <Clock3 className="h-3.5 w-3.5" />

                            {formatNotificationDate(
                              notification.created_at,
                            )}
                          </div>
                        </div>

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
                                actionLoading ===
                                notification.id
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white/75 transition hover:bg-white/[0.1] disabled:opacity-40"
                            >
                              {actionLoading ===
                              notification.id ? (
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
                              actionLoading ===
                              notification.id
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white/40 transition hover:bg-red-500/[0.08] hover:text-red-300 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />

                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ),
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}