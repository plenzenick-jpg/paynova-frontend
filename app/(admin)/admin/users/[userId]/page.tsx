"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import { getToken } from "@/lib/auth";

/* ============================================================
   TYPES
============================================================ */

type AdminUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at?: string;
};

type AdminWallet = {
  id: number;
  user_id: number;
  main_balance: number;
  task_balance: number;
  investment_balance: number;
  available_balance: number;
};

type UserDetailsResponse = {
  user: AdminUser;
  wallet: AdminWallet | null;
};

/* ============================================================
   HELPERS
============================================================ */

function formatMoney(
  value: number | string | null | undefined,
) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return "₦0.00";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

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

function getInitials(
  firstName: string,
  lastName: string,
) {
  const first = firstName?.charAt(0) ?? "";
  const last = lastName?.charAt(0) ?? "";

  return (
    `${first}${last}`.toUpperCase() || "U"
  );
}

function formatRole(role: string) {
  return String(role || "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function getErrorMessage(
  data: unknown,
  fallback: string,
) {
  if (
    typeof data === "object" &&
    data !== null &&
    "detail" in data
  ) {
    const detail = (
      data as {
        detail?: unknown;
      }
    ).detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (
      typeof detail === "object" &&
      detail !== null &&
      "message" in detail
    ) {
      const message = (
        detail as {
          message?: unknown;
        }
      ).message;

      if (typeof message === "string") {
        return message;
      }
    }
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data
  ) {
    const message = (
      data as {
        message?: unknown;
      }
    ).message;

    if (typeof message === "string") {
      return message;
    }
  }

  return fallback;
}

/* ============================================================
   STATUS PILL
============================================================ */

function StatusPill({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        "text-[9px] font-black uppercase tracking-[0.1em]",
        active
          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
          : "border-white/10 bg-white/[0.04] text-white/35",
      ].join(" ")}
    >
      <span
        className={[
          "h-1.5 w-1.5 rounded-full",
          active ? "bg-emerald-400" : "bg-white/25",
        ].join(" ")}
      />

      {children}
    </span>
  );
}

/* ============================================================
   MINI ICON
============================================================ */

function MiniIcon({
  children,
  tone = "purple",
}: {
  children: React.ReactNode;
  tone?: "purple" | "green" | "red" | "blue";
}) {
  const classes = {
    purple: "bg-violet-400/10 text-violet-300",
    green: "bg-emerald-400/10 text-emerald-300",
    red: "bg-red-400/10 text-red-300",
    blue: "bg-blue-400/10 text-blue-300",
  }[tone];

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${classes}`}
    >
      {children}
    </div>
  );
}

/* ============================================================
   OVERVIEW CARD
============================================================ */

function OverviewCard({
  label,
  value,
  description,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  description: string;
  tone?: "neutral" | "purple" | "green" | "red";
  icon: React.ReactNode;
}) {
  const toneClass = {
    neutral: "text-white",
    purple: "text-violet-300",
    green: "text-emerald-300",
    red: "text-red-300",
  }[tone];

  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p
            className={`mt-3 break-words text-2xl font-black tracking-[-0.05em] ${toneClass}`}
          >
            {value}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/30">
            {description}
          </p>
        </div>

        {icon}
      </div>
    </div>
  );
}

/* ============================================================
   WALLET CARD
============================================================ */

function WalletCard({
  label,
  value,
  description,
  tone = "neutral",
}: {
  label: string;
  value: string;
  description: string;
  tone?: "neutral" | "purple" | "green" | "blue";
}) {
  const toneClass = {
    neutral: "text-white",
    purple: "text-violet-300",
    green: "text-emerald-300",
    blue: "text-blue-300",
  }[tone];

  const glowClass = {
    neutral: "bg-white/[0.025]",
    purple: "bg-violet-500/10",
    green: "bg-emerald-500/10",
    blue: "bg-blue-500/10",
  }[tone];

  return (
    <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15">
      <div
        className={`absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl ${glowClass}`}
      />

      <div className="relative">
        <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
          {label}
        </p>

        <p
          className={`mt-3 break-words text-xl font-black tracking-[-0.04em] ${toneClass} sm:text-2xl`}
        >
          {value}
        </p>

        <p className="mt-1 text-xs leading-5 text-white/30">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   DETAIL ROW
============================================================ */

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-white/[0.06] py-4 last:border-b-0">
      <span className="shrink-0 text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
        {label}
      </span>

      <span className="max-w-[68%] break-words text-right text-xs font-black text-white/75">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoadingState() {
  return (
    <main className="min-h-screen bg-[#080b0a] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] animate-pulse">
        <div className="h-10 w-32 rounded-xl bg-white/[0.05]" />

        <div className="mt-6 rounded-[28px] border border-white/10 bg-white/[0.035] p-6 sm:p-8">
          <div className="flex gap-4">
            <div className="h-16 w-16 rounded-2xl bg-white/[0.06]" />

            <div className="flex-1">
              <div className="h-7 w-64 max-w-full rounded bg-white/[0.06]" />
              <div className="mt-3 h-4 w-80 max-w-full rounded bg-white/[0.04]" />

              <div className="mt-4 flex gap-2">
                <div className="h-7 w-20 rounded-full bg-white/[0.04]" />
                <div className="h-7 w-24 rounded-full bg-white/[0.04]" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 rounded-[24px] border border-white/10 bg-white/[0.035]"
            />
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 rounded-[24px] border border-white/10 bg-white/[0.035]"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminUserDetailsPage() {
  const params = useParams();

  const userId = String(params.userId ?? "");

  const [data, setData] =
    useState<UserDetailsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ==========================================================
     LOAD USER
  ========================================================== */

  const loadUser = useCallback(async () => {
    if (!userId) {
      setError("Invalid user identifier.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found.",
        );
      }

      const response = await fetch(
        `/api/admin/users/${userId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        },
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            result,
            "Unable to load user details.",
          ),
        );
      }

      setData(result as UserDetailsResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load user.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  /* ==========================================================
     UPDATE USER STATUS
  ========================================================== */

  async function updateUserStatus() {
    if (!data || actionLoading) {
      return;
    }

    const currentlyActive =
      data.user.is_active;

    const confirmed = window.confirm(
      currentlyActive
        ? `Deactivate ${data.user.first_name} ${data.user.last_name}'s account?`
        : `Activate ${data.user.first_name} ${data.user.last_name}'s account?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found.",
        );
      }

      const action = currentlyActive
        ? "deactivate"
        : "activate";

      const response = await fetch(
        `/api/admin/users/${userId}/${action}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            result,
            `Unable to ${action} user.`,
          ),
        );
      }

      const updatedUser = result as AdminUser;

      setData((current) =>
        current
          ? {
              ...current,
              user: updatedUser,
            }
          : current,
      );

      setSuccess(
        currentlyActive
          ? "User account deactivated successfully."
          : "User account activated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update user.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const user = data?.user ?? null;
  const wallet = data?.wallet ?? null;

  const initials = useMemo(() => {
    if (!user) {
      return "U";
    }

    return getInitials(
      user.first_name,
      user.last_name,
    );
  }, [user]);

  const isOwner =
    user?.role?.toUpperCase() === "OWNER";

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return <LoadingState />;
  }

  /* ==========================================================
     ERROR STATE
  ========================================================== */

  if (!data || !user) {
    return (
      <main className="min-h-screen bg-[#080b0a] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">
          <div className="w-full overflow-hidden rounded-[30px] border border-red-400/20 bg-white/[0.035] shadow-2xl">
            <div className="border-b border-red-400/10 bg-red-500/[0.06] p-6">
              <div className="flex items-center gap-3">
                <MiniIcon tone="red">
                  !
                </MiniIcon>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-red-300">
                    Account management
                  </p>

                  <h1 className="mt-1 text-xl font-black">
                    User unavailable
                  </h1>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-sm leading-6 text-white/40">
                {error ||
                  "Unable to load this user."}
              </p>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void loadUser()}
                  className="min-h-11 rounded-xl bg-violet-500 px-5 text-xs font-black text-white transition hover:bg-violet-400"
                >
                  Try again
                </button>

                <Link
                  href="/admin/users"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-5 text-xs font-black text-white/70 transition hover:bg-white/[0.07] hover:text-white"
                >
                  ← Back to users
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ==========================================================
     MAIN UI
  ========================================================== */

  return (
    <main className="min-h-screen bg-[#080b0a] text-white">
      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-violet-600/10 blur-[130px]" />
        <div className="absolute right-0 top-[35%] h-[360px] w-[360px] rounded-full bg-emerald-500/5 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* TOP NAV */}

        <header className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/admin/users"
              className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-xs font-black text-white/55 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-white"
            >
              <span className="transition-transform group-hover:-translate-x-0.5">
                ←
              </span>

              Users
            </Link>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void loadUser()}
                disabled={loading || actionLoading}
                className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-xs font-black text-white/55 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
              >
                ↻ Refresh
              </button>

              <Link
                href="/admin"
                className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-xs font-black text-white/55 transition hover:border-violet-400/20 hover:bg-violet-400/10 hover:text-white"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </header>

        {/* ALERTS */}

        {error && (
          <div className="mb-5 rounded-2xl border border-red-400/20 bg-red-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <MiniIcon tone="red">
                !
              </MiniIcon>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-300">
                  Action failed
                </p>

                <p className="mt-1 text-[11px] leading-5 text-red-200/55">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                className="text-lg text-red-300/50 transition hover:text-red-300"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <MiniIcon tone="green">
                ✓
              </MiniIcon>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-emerald-300">
                  Action completed
                </p>

                <p className="mt-1 text-[11px] leading-5 text-emerald-200/55">
                  {success}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSuccess("")}
                className="text-lg text-emerald-300/50 transition hover:text-emerald-300"
                aria-label="Dismiss success"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* PROFILE HERO */}

        <section className="overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.035]">
          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-violet-500/[0.07] blur-[80px]" />

            <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex min-w-0 items-start gap-4 sm:gap-5">
                <div className="relative shrink-0">
                  <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg font-black shadow-xl shadow-violet-500/20 sm:h-20 sm:w-20 sm:text-xl">
                    {initials}
                  </div>

                  <span
                    className={[
                      "absolute -bottom-1.5 -right-1.5 h-5 w-5 rounded-full border-[3px] border-[#111514]",
                      user.is_active
                        ? "bg-emerald-400"
                        : "bg-white/25",
                    ].join(" ")}
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      PayNova user
                    </p>

                    {isOwner && (
                      <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-amber-300">
                        Protected
                      </span>
                    )}
                  </div>

                  <h1 className="mt-2 break-words text-2xl font-black tracking-[-0.045em] sm:text-3xl">
                    {user.first_name}{" "}
                    {user.last_name}
                  </h1>

                  <p className="mt-1 break-all text-sm text-white/35">
                    {user.email}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <StatusPill active={user.is_active}>
                      {user.is_active
                        ? "Active"
                        : "Inactive"}
                    </StatusPill>

                    <StatusPill active={user.is_verified}>
                      {user.is_verified
                        ? "Verified"
                        : "Unverified"}
                    </StatusPill>

                    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-white/35">
                      {formatRole(user.role)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
                <Link
                  href={`/admin/wallets/${user.id}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-5 text-xs font-black text-white/65 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white xl:flex-none"
                >
                  Manage wallet
                  <span className="ml-2">
                    →
                  </span>
                </Link>

                {!isOwner && (
                  <button
                    type="button"
                    onClick={updateUserStatus}
                    disabled={actionLoading}
                    className={[
                      "min-h-11 flex-1 rounded-xl px-5 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-40 xl:flex-none",
                      user.is_active
                        ? "border border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/15"
                        : "bg-emerald-500 text-white hover:bg-emerald-400",
                    ].join(" ")}
                  >
                    {actionLoading
                      ? "Updating..."
                      : user.is_active
                        ? "Deactivate account"
                        : "Activate account"}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid border-t border-white/[0.07] sm:grid-cols-3">
            <div className="border-b border-white/[0.07] p-4 sm:border-b-0 sm:border-r">
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                User ID
              </p>

              <p className="mt-1 font-mono text-sm font-black text-white/75">
                #{user.id}
              </p>
            </div>

            <div className="border-b border-white/[0.07] p-4 sm:border-b-0 sm:border-r">
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                Joined
              </p>

              <p className="mt-1 text-sm font-black text-white/75">
                {formatDate(user.created_at)}
              </p>
            </div>

            <div className="p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                Account access
              </p>

              <p
                className={`mt-1 text-sm font-black ${
                  user.is_active
                    ? "text-emerald-300"
                    : "text-red-300"
                }`}
              >
                {user.is_active
                  ? "Access enabled"
                  : "Access restricted"}
              </p>
            </div>
          </div>
        </section>

        {/* ACCOUNT OVERVIEW */}

        <section className="mt-7">
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
              Account overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              User status
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/30">
              Key identity and account-state information.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <OverviewCard
              label="Account"
              value={
                user.is_active
                  ? "Active"
                  : "Inactive"
              }
              description={
                user.is_active
                  ? "User can access PayNova"
                  : "Access is currently restricted"
              }
              icon={
                <MiniIcon
                  tone={
                    user.is_active
                      ? "green"
                      : "red"
                  }
                >
                  {user.is_active
                    ? "✓"
                    : "!"}
                </MiniIcon>
              }
              tone={
                user.is_active
                  ? "green"
                  : "red"
              }
            />

            <OverviewCard
              label="Verification"
              value={
                user.is_verified
                  ? "Verified"
                  : "Unverified"
              }
              description={
                user.is_verified
                  ? "Verification completed"
                  : "Verification pending"
              }
              icon={
                <MiniIcon
                  tone={
                    user.is_verified
                      ? "green"
                      : "purple"
                  }
                >
                  {user.is_verified
                    ? "✓"
                    : "?"}
                </MiniIcon>
              }
              tone={
                user.is_verified
                  ? "green"
                  : "purple"
              }
            />

            <OverviewCard
              label="Role"
              value={formatRole(user.role)}
              description="Current platform permission level"
              icon={
                <MiniIcon>
                  R
                </MiniIcon>
              }
              tone="purple"
            />

            <OverviewCard
              label="Member since"
              value={formatDate(
                user.created_at,
              )}
              description="Account registration timestamp"
              icon={
                <MiniIcon tone="blue">
                  #
                </MiniIcon>
              }
            />
          </div>
        </section>

        {/* WALLET */}

        <section className="mt-7">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                Financial overview
              </p>

              <h2 className="mt-1 text-xl font-black tracking-tight">
                Wallet balances
              </h2>

              <p className="mt-1 text-xs leading-5 text-white/30">
                Current wallet balances associated with this user.
              </p>
            </div>

            <Link
              href={`/admin/wallets/${user.id}`}
              className="inline-flex text-xs font-black text-violet-300 transition hover:text-violet-200"
            >
              Open wallet management
              <span className="ml-1">→</span>
            </Link>
          </div>

          {wallet ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <WalletCard
                  label="Main balance"
                  value={formatMoney(
                    wallet.main_balance,
                  )}
                  description="Primary wallet funds"
                  tone="neutral"
                />

                <WalletCard
                  label="Available balance"
                  value={formatMoney(
                    wallet.available_balance,
                  )}
                  description="Currently available funds"
                  tone="green"
                />

                <WalletCard
                  label="Task balance"
                  value={formatMoney(
                    wallet.task_balance,
                  )}
                  description="Task-related earnings"
                  tone="purple"
                />

                <WalletCard
                  label="Investment balance"
                  value={formatMoney(
                    wallet.investment_balance,
                  )}
                  description="Investment-related funds"
                  tone="blue"
                />
              </div>

              <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                      Wallet ID
                    </p>

                    <p className="mt-1 font-mono text-xs font-black text-white/65">
                      #{wallet.id}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                      Linked user
                    </p>

                    <p className="mt-1 font-mono text-xs font-black text-white/65">
                      #{wallet.user_id}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-[24px] border border-dashed border-white/10 bg-white/[0.025] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-xl font-black text-white/25">
                —
              </div>

              <h3 className="mt-4 text-sm font-black">
                No wallet found
              </h3>

              <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-white/30">
                No wallet is currently associated with this
                account.
              </p>

              <Link
                href={`/admin/wallets/${user.id}`}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-500 px-5 text-xs font-black text-white transition hover:bg-violet-400"
              >
                Open wallet management
              </Link>
            </div>
          )}
        </section>

        {/* DETAILS */}

        <section className="mt-7 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.035] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <MiniIcon>U</MiniIcon>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                  Identity
                </p>

                <h2 className="mt-1 text-lg font-black">
                  User information
                </h2>
              </div>
            </div>

            <div className="mt-4">
              <DetailRow
                label="Full name"
                value={`${user.first_name} ${user.last_name}`}
              />

              <DetailRow
                label="Email"
                value={user.email}
              />

              <DetailRow
                label="Role"
                value={formatRole(user.role)}
              />

              <DetailRow
                label="Account ID"
                value={`#${user.id}`}
              />

              <DetailRow
                label="Created"
                value={formatDate(
                  user.created_at,
                )}
              />
            </div>
          </div>

          <div className="rounded-[28px] border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.08] to-white/[0.02] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <MiniIcon>ⓘ</MiniIcon>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                  Administration
                </p>

                <h2 className="mt-1 text-lg font-black">
                  Account controls
                </h2>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p className="text-xs font-black text-white/75">
                  Account access
                </p>

                <p className="mt-1 text-[10px] leading-5 text-white/30">
                  {user.is_active
                    ? "This account currently has access to PayNova."
                    : "This account is currently restricted from accessing PayNova."}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/15 p-4">
                <p className="text-xs font-black text-white/75">
                  Verification
                </p>

                <p className="mt-1 text-[10px] leading-5 text-white/30">
                  {user.is_verified
                    ? "The account is marked as verified."
                    : "The account is not currently marked as verified."}
                </p>
              </div>

              {isOwner && (
                <div className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.06] p-4">
                  <p className="text-xs font-black text-amber-300">
                    Protected owner account
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-amber-200/40">
                    Activation and deactivation controls are
                    unavailable for the owner account.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <section className="mt-7">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black text-white/65">
                User #{user.id}
              </p>

              <p className="mt-1 text-[10px] text-white/25">
                PayNova administrator view
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/users"
                className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-[10px] font-black text-white/55 transition hover:bg-white/[0.07] hover:text-white"
              >
                All users
              </Link>

              <Link
                href="/admin"
                className="rounded-xl bg-violet-500 px-4 py-2.5 text-[10px] font-black text-white transition hover:bg-violet-400"
              >
                Admin dashboard
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}