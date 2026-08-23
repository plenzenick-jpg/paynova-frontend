"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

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

/* ============================================================
   HELPERS
============================================================ */

function getInitials(user: AdminUser) {
  const first =
    user.first_name?.charAt(0) || "";

  const last =
    user.last_name?.charAt(0) || "";

  return (
    `${first}${last}`.toUpperCase() || "U"
  );
}

function formatDate(value?: string) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(date);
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

function getRoleClasses(role: string) {
  const normalized =
    role.toUpperCase();

  if (normalized === "OWNER") {
    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }

  if (
    normalized === "SUPER_ADMIN"
  ) {
    return "border-violet-400/20 bg-violet-400/10 text-violet-300";
  }

  if (normalized === "ADMIN") {
    return "border-blue-400/20 bg-blue-400/10 text-blue-300";
  }

  return "border-white/10 bg-white/[0.04] text-white/40";
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        "text-[9px] font-black uppercase tracking-[0.09em]",
        active
          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
          : "border-red-400/20 bg-red-400/10 text-red-300",
      ].join(" ")}
    >
      <span
        className={[
          "h-1.5 w-1.5 rounded-full",
          active
            ? "bg-emerald-400"
            : "bg-red-400",
        ].join(" ")}
      />

      {active ? "Active" : "Inactive"}
    </span>
  );
}

/* ============================================================
   VERIFICATION BADGE
============================================================ */

function VerificationBadge({
  verified,
}: {
  verified: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        "text-[9px] font-black uppercase tracking-[0.09em]",
        verified
          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
          : "border-amber-400/20 bg-amber-400/10 text-amber-300",
      ].join(" ")}
    >
      <span>
        {verified ? "✓" : "!"}
      </span>

      {verified
        ? "Verified"
        : "Unverified"}
    </span>
  );
}

/* ============================================================
   ICON BOX
============================================================ */

function IconBox({
  children,
  tone = "purple",
}: {
  children: React.ReactNode;
  tone?:
    | "purple"
    | "green"
    | "blue"
    | "amber";
}) {
  const toneClasses = {
    purple:
      "bg-violet-400/10 text-violet-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    amber:
      "bg-amber-400/10 text-amber-300",
  }[tone];

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${toneClasses}`}
    >
      {children}
    </div>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  label,
  value,
  description,
  icon,
  tone = "purple",
}: {
  label: string;
  value: number;
  description: string;
  icon: string;
  tone?:
    | "purple"
    | "green"
    | "blue"
    | "amber";
}) {
  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 text-3xl font-black tracking-[-0.05em] text-white">
            {value}
          </p>

          <p className="mt-1 text-[10px] font-medium leading-5 text-white/25">
            {description}
          </p>
        </div>

        <IconBox tone={tone}>
          {icon}
        </IconBox>
      </div>
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function DesktopSkeleton() {
  return (
    <div className="hidden animate-pulse lg:block">
      <div className="h-14 border-b border-white/[0.06] bg-white/[0.015]" />

      {Array.from({
        length: 7,
      }).map((_, index) => (
        <div
          key={index}
          className="flex h-[78px] items-center gap-6 border-b border-white/[0.06] px-5"
        >
          <div className="h-10 w-10 rounded-xl bg-white/[0.05]" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-40 rounded bg-white/[0.05]" />
            <div className="h-2.5 w-56 rounded bg-white/[0.035]" />
          </div>

          <div className="h-6 w-20 rounded-full bg-white/[0.05]" />
          <div className="h-6 w-20 rounded-full bg-white/[0.05]" />
          <div className="h-6 w-20 rounded-full bg-white/[0.05]" />
          <div className="h-9 w-16 rounded-xl bg-white/[0.05]" />
        </div>
      ))}
    </div>
  );
}

function MobileSkeleton() {
  return (
    <div className="space-y-3 p-4 lg:hidden">
      {Array.from({
        length: 5,
      }).map((_, index) => (
        <div
          key={index}
          className="h-48 animate-pulse rounded-[24px] bg-white/[0.04]"
        />
      ))}
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  hasSearch,
  onClear,
}: {
  hasSearch: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.025] px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-400/10 text-xl font-black text-violet-300">
        {hasSearch ? "⌕" : "U"}
      </div>

      <h3 className="mt-5 text-lg font-black tracking-tight text-white">
        {hasSearch
          ? "No matching users"
          : "No users found"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs font-medium leading-6 text-white/30">
        {hasSearch
          ? "Try searching with another name or email address."
          : "There are currently no user accounts available to display."}
      </p>

      {hasSearch && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-xl bg-violet-500 px-5 py-3 text-xs font-black text-white transition hover:bg-violet-400"
        >
          Clear search
        </button>
      )}
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminUsersPage() {
  const [users, setUsers] =
    useState<AdminUser[]>([]);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadUsers = useCallback(
    async (searchValue = "") => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found.",
          );
        }

        const trimmedSearch =
          searchValue.trim();

        const query = trimmedSearch
          ? `?search=${encodeURIComponent(
              trimmedSearch,
            )}`
          : "";

        const response = await fetch(
          `/api/admin/users${query}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          },
        );

        const data = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          const detail =
            typeof data?.detail ===
            "string"
              ? data.detail
              : "Unable to load users.";

          throw new Error(detail);
        }

        setUsers(
          Array.isArray(data)
            ? (data as AdminUser[])
            : [],
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load users.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  function handleSearch(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    void loadUsers(search);
  }

  const stats = useMemo(() => {
    const normalizedUsers =
      users;

    return {
      total: normalizedUsers.length,

      active: normalizedUsers.filter(
        (user) => user.is_active,
      ).length,

      verified:
        normalizedUsers.filter(
          (user) => user.is_verified,
        ).length,

      admins:
        normalizedUsers.filter(
          (user) => {
            const role =
              user.role.toUpperCase();

            return (
              role === "ADMIN" ||
              role === "SUPER_ADMIN" ||
              role === "OWNER"
            );
          },
        ).length,
    };
  }, [users]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ==========================================================
          AMBIENT BACKGROUND
      ========================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[430px] w-[430px] rounded-full bg-violet-600/10 blur-[130px]" />

        <div className="absolute right-[-100px] top-[35%] h-[380px] w-[380px] rounded-full bg-emerald-500/5 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[45%] h-[360px] w-[360px] rounded-full bg-blue-500/5 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.028]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ========================================================
            HEADER
        ======================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                  P
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="text-[10px] font-bold text-white/25">
                    Account management
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    Users
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1.5 text-[9px] font-black text-emerald-300">
                    Account management
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  User directory.
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Manage PayNova accounts, monitor account
                  status, and quickly open individual user
                  management profiles.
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

              <button
                type="button"
                onClick={() =>
                  void loadUsers(search)
                }
                disabled={loading}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Refreshing..."
                  : "Refresh users"}
              </button>
            </div>
          </div>
        </header>

        {/* ========================================================
            ERROR
        ======================================================== */}

        {error && (
          <div className="mb-6 rounded-[22px] border border-red-400/20 bg-red-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <IconBox tone="amber">
                !
              </IconBox>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-300">
                  Unable to load users
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-red-200/55">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                className="text-lg font-bold text-red-300/50 transition hover:text-red-300"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            SUMMARY
        ======================================================== */}

        <section>
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
              Directory overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              Users at a glance
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/30">
              Counts below reflect the current search result set.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Users"
              value={loading ? 0 : stats.total}
              description="Accounts in current view"
              icon="U"
              tone="purple"
            />

            <StatCard
              label="Active"
              value={
                loading ? 0 : stats.active
              }
              description="Currently active accounts"
              icon="✓"
              tone="green"
            />

            <StatCard
              label="Verified"
              value={
                loading ? 0 : stats.verified
              }
              description="Verified accounts"
              icon="✓"
              tone="blue"
            />

            <StatCard
              label="Administrators"
              value={
                loading ? 0 : stats.admins
              }
              description="Privileged accounts"
              icon="A"
              tone="amber"
            />
          </div>
        </section>

        {/* ========================================================
            SEARCH
        ======================================================== */}

        <section className="mt-6 rounded-[26px] border border-white/10 bg-white/[0.035] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <form
              onSubmit={handleSearch}
              className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-white/25">
                  ⌕
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search by name or email..."
                  className="h-12 w-full rounded-xl border border-white/10 bg-black/15 pl-10 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-black/20 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-12 rounded-xl bg-white px-6 text-sm font-black text-[#101414] transition hover:bg-violet-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Searching..."
                  : "Search"}
              </button>
            </form>

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  void loadUsers("");
                }}
                className="h-12 rounded-xl border border-white/10 bg-white/[0.025] px-5 text-sm font-black text-white/45 transition hover:bg-white/[0.06] hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] font-medium leading-5 text-white/25">
              Search across names and email addresses.
            </p>

            {!loading && (
              <p className="text-[10px] font-black text-white/35">
                {users.length}{" "}
                {users.length === 1
                  ? "user"
                  : "users"}{" "}
                found
              </p>
            )}
          </div>
        </section>

        {/* ========================================================
            USER LIST
        ======================================================== */}

        <section className="mt-6">
          {loading ? (
            <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
              <DesktopSkeleton />
              <MobileSkeleton />
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              hasSearch={Boolean(
                search.trim(),
              )}
              onClear={() => {
                setSearch("");
                void loadUsers("");
              }}
            />
          ) : (
            <>
              {/* ==================================================
                  DESKTOP
              ================================================== */}

              <div className="hidden overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] shadow-[0_20px_70px_rgba(0,0,0,0.08)] lg:block">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] p-5">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      User accounts
                    </p>

                    <h2 className="mt-2 text-lg font-black">
                      Account directory
                    </h2>

                    <p className="mt-1 text-xs text-white/25">
                      Review status and open individual management profiles.
                    </p>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-white/35">
                    {users.length}{" "}
                    {users.length === 1
                      ? "account"
                      : "accounts"}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px]">
                    <thead>
                      <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                        <th className="px-5 py-4 text-left text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                          User
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                          Role
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                          Account
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                          Verification
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                          Joined
                        </th>

                        <th className="px-5 py-4 text-right text-[9px] font-black uppercase tracking-[0.14em] text-white/25">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="group border-b border-white/[0.06] transition last:border-0 hover:bg-white/[0.025]"
                        >
                          <td className="px-5 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-black text-white shadow-lg shadow-violet-500/10">
                                {getInitials(user)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-black text-white/80">
                                  {user.first_name}{" "}
                                  {user.last_name}
                                </p>

                                <p className="mt-0.5 truncate text-xs font-medium text-white/25">
                                  {user.email}
                                </p>

                                <p className="mt-1 text-[9px] font-black uppercase tracking-[0.1em] text-white/15">
                                  User #{user.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <span
                              className={[
                                "inline-flex rounded-full border px-2.5 py-1",
                                "text-[9px] font-black uppercase tracking-[0.08em]",
                                getRoleClasses(
                                  user.role,
                                ),
                              ].join(" ")}
                            >
                              {formatRole(
                                user.role,
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <StatusBadge
                              active={
                                user.is_active
                              }
                            />
                          </td>

                          <td className="px-5 py-5">
                            <VerificationBadge
                              verified={
                                user.is_verified
                              }
                            />
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-xs font-bold text-white/45">
                              {formatDate(
                                user.created_at,
                              )}
                            </p>
                          </td>

                          <td className="px-5 py-5 text-right">
                            <Link
                              href={`/admin/users/${user.id}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-xs font-black text-white/55 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-white"
                            >
                              View
                              <span className="transition-transform group-hover:translate-x-0.5">
                                →
                              </span>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ==================================================
                  MOBILE
              ================================================== */}

              <div className="space-y-3 lg:hidden">
                {users.map((user) => (
                  <article
                    key={user.id}
                    className="rounded-[26px] border border-white/10 bg-white/[0.035] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.06)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-black text-white shadow-lg shadow-violet-500/10">
                          {getInitials(user)}
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-black text-white/80">
                            {user.first_name}{" "}
                            {user.last_name}
                          </h2>

                          <p className="mt-0.5 truncate text-xs font-medium text-white/25">
                            {user.email}
                          </p>

                          <p className="mt-1 text-[9px] font-black uppercase tracking-wider text-white/15">
                            User #{user.id}
                          </p>
                        </div>
                      </div>

                      <StatusBadge
                        active={user.is_active}
                      />
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
                          Role
                        </p>

                        <span
                          className={[
                            "mt-2 inline-flex rounded-full border px-2.5 py-1",
                            "text-[9px] font-black uppercase tracking-[0.08em]",
                            getRoleClasses(
                              user.role,
                            ),
                          ].join(" ")}
                        >
                          {formatRole(
                            user.role,
                          )}
                        </span>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
                          Verification
                        </p>

                        <div className="mt-2">
                          <VerificationBadge
                            verified={
                              user.is_verified
                            }
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
                          Account
                        </p>

                        <p
                          className={`mt-1 text-xs font-black ${
                            user.is_active
                              ? "text-emerald-300"
                              : "text-red-300"
                          }`}
                        >
                          {user.is_active
                            ? "Active account"
                            : "Inactive account"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
                          Joined
                        </p>

                        <p className="mt-1 text-xs font-black text-white/55">
                          {formatDate(
                            user.created_at,
                          )}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/admin/users/${user.id}`}
                      className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-black text-white transition hover:bg-violet-400"
                    >
                      Manage user
                      <span>→</span>
                    </Link>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ========================================================
            FOOTER
        ======================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              User management control center
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/admin"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              href="/admin/settings"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Settings
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}