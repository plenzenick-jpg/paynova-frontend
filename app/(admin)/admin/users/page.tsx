"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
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

type UserFilter =
  | "ALL"
  | "ACTIVE"
  | "INACTIVE"
  | "VERIFIED"
  | "UNVERIFIED"
  | "ADMINS";

/* ============================================================
   HELPERS
============================================================ */

function getInitials(user: AdminUser): string {
  const first =
    user.first_name?.trim().charAt(0) || "";

  const last =
    user.last_name?.trim().charAt(0) || "";

  return (
    `${first}${last}`.toUpperCase() || "U"
  );
}

function getDisplayName(user: AdminUser): string {
  const fullName =
    `${user.first_name || ""} ${user.last_name || ""}`.trim();

  return fullName || "Unnamed user";
}

function formatDate(value?: string): string {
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
  }).format(date);
}

function formatRole(role: string): string {
  return String(role || "USER")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function normalizeRole(role: string): string {
  return String(role || "")
    .trim()
    .toUpperCase();
}

function isAdminRole(role: string): boolean {
  const normalized = normalizeRole(role);

  return (
    normalized === "ADMIN" ||
    normalized === "SUPER_ADMIN" ||
    normalized === "OWNER"
  );
}

function getRoleClasses(role: string): string {
  const normalized = normalizeRole(role);

  if (normalized === "OWNER") {
    return [
      "border-amber-400/20",
      "bg-amber-400/10",
      "text-amber-300",
    ].join(" ");
  }

  if (normalized === "SUPER_ADMIN") {
    return [
      "border-violet-400/20",
      "bg-violet-400/10",
      "text-violet-300",
    ].join(" ");
  }

  if (normalized === "ADMIN") {
    return [
      "border-blue-400/20",
      "bg-blue-400/10",
      "text-blue-300",
    ].join(" ");
  }

  return [
    "border-white/10",
    "bg-white/[0.04]",
    "text-white/45",
  ].join(" ");
}

function getRoleTone(role: string) {
  const normalized = normalizeRole(role);

  if (normalized === "OWNER") {
    return {
      icon: "bg-amber-400/10 text-amber-300",
      ring: "ring-amber-400/10",
    };
  }

  if (normalized === "SUPER_ADMIN") {
    return {
      icon: "bg-violet-400/10 text-violet-300",
      ring: "ring-violet-400/10",
    };
  }

  if (normalized === "ADMIN") {
    return {
      icon: "bg-blue-400/10 text-blue-300",
      ring: "ring-blue-400/10",
    };
  }

  return {
    icon: "bg-white/[0.05] text-white/50",
    ring: "ring-white/5",
  };
}

function matchesFilter(
  user: AdminUser,
  filter: UserFilter,
): boolean {
  switch (filter) {
    case "ACTIVE":
      return user.is_active;

    case "INACTIVE":
      return !user.is_active;

    case "VERIFIED":
      return user.is_verified;

    case "UNVERIFIED":
      return !user.is_verified;

    case "ADMINS":
      return isAdminRole(user.role);

    case "ALL":
    default:
      return true;
  }
}

function matchesSearch(
  user: AdminUser,
  query: string,
): boolean {
  if (!query) {
    return true;
  }

  const searchable = [
    user.first_name,
    user.last_name,
    `${user.first_name} ${user.last_name}`,
    user.email,
    user.role,
    String(user.id),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchable.includes(query);
}

/* ============================================================
   STATUS BADGES
============================================================ */

function StatusBadge({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5",
        "text-[8px] font-black uppercase tracking-[0.1em]",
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

function VerificationBadge({
  verified,
}: {
  verified: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5",
        "text-[8px] font-black uppercase tracking-[0.1em]",
        verified
          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
          : "border-amber-400/20 bg-amber-400/10 text-amber-300",
      ].join(" ")}
    >
      <span className="text-[9px]">
        {verified ? "✓" : "!"}
      </span>

      {verified ? "Verified" : "Unverified"}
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
    | "amber"
    | "red";
}) {
  const classes = {
    purple:
      "bg-violet-400/10 text-violet-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    amber:
      "bg-amber-400/10 text-amber-300",
    red:
      "bg-red-400/10 text-red-300",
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
  value: number | string;
  description: string;
  icon: string;
  tone?:
    | "purple"
    | "green"
    | "blue"
    | "amber"
    | "red";
}) {
  return (
    <div className="group rounded-[24px] border border-white/[0.08] bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.13] hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-black tracking-[-0.05em] text-white">
            {value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/25">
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
   FILTER BUTTON
============================================================ */

function FilterButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4",
        "text-[9px] font-black transition",
        active
          ? "bg-violet-500 text-white shadow-[0_10px_25px_rgba(139,92,246,0.16)]"
          : "border border-white/[0.07] bg-white/[0.025] text-white/35 hover:bg-white/[0.05] hover:text-white/70",
      ].join(" ")}
    >
      {label}

      <span
        className={[
          "rounded-full px-1.5 py-0.5 text-[8px]",
          active
            ? "bg-white/10 text-white/80"
            : "bg-white/[0.05] text-white/25",
        ].join(" ")}
      >
        {count}
      </span>
    </button>
  );
}

/* ============================================================
   LOADING
============================================================ */

function DesktopSkeleton() {
  return (
    <div className="hidden animate-pulse lg:block">
      <div className="h-14 border-b border-white/[0.06] bg-white/[0.015]" />

      {Array.from({ length: 7 }).map(
        (_, index) => (
          <div
            key={index}
            className="flex h-[82px] items-center gap-6 border-b border-white/[0.06] px-5"
          >
            <div className="h-10 w-10 rounded-xl bg-white/[0.05]" />

            <div className="flex-1 space-y-2">
              <div className="h-3 w-44 rounded bg-white/[0.05]" />
              <div className="h-2.5 w-64 rounded bg-white/[0.035]" />
            </div>

            <div className="h-6 w-20 rounded-full bg-white/[0.05]" />
            <div className="h-6 w-20 rounded-full bg-white/[0.05]" />
            <div className="h-6 w-20 rounded-full bg-white/[0.05]" />
            <div className="h-9 w-16 rounded-xl bg-white/[0.05]" />
          </div>
        ),
      )}
    </div>
  );
}

function MobileSkeleton() {
  return (
    <div className="space-y-3 p-4 lg:hidden">
      {Array.from({ length: 5 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-[24px] bg-white/[0.04]"
          />
        ),
      )}
    </div>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyState({
  hasSearch,
  onClear,
}: {
  hasSearch: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/[0.1] bg-white/[0.025] px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-400/10 text-xl font-black text-violet-300">
        {hasSearch ? "⌕" : "U"}
      </div>

      <p className="mt-5 text-[9px] font-black uppercase tracking-[0.18em] text-violet-300/70">
        User directory
      </p>

      <h3 className="mt-2 text-lg font-black tracking-tight text-white">
        {hasSearch
          ? "No matching users"
          : "No users found"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-white/30">
        {hasSearch
          ? "Try another name, email address, role, or user ID."
          : "There are currently no user accounts available to display."}
      </p>

      {hasSearch && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 min-h-10 rounded-xl bg-violet-500 px-5 text-xs font-black text-white transition hover:bg-violet-400"
        >
          Clear search
        </button>
      )}
    </div>
  );
}

/* ============================================================
   DESKTOP USER ROW
============================================================ */

function DesktopUserRow({
  user,
}: {
  user: AdminUser;
}) {
  const roleTone = getRoleTone(user.role);

  return (
    <tr className="group border-b border-white/[0.06] transition last:border-0 hover:bg-white/[0.02]">
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-black text-white shadow-[0_8px_20px_rgba(139,92,246,0.12)] ring-4 ${roleTone.ring}`}
          >
            {getInitials(user)}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-black text-white/80">
              {getDisplayName(user)}
            </p>

            <p className="mt-0.5 truncate text-xs font-medium text-white/25">
              {user.email}
            </p>

            <p className="mt-1 text-[8px] font-black uppercase tracking-[0.1em] text-white/15">
              User #{user.id}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-5">
        <span
          className={[
            "inline-flex rounded-full border px-2.5 py-1.5",
            "text-[8px] font-black uppercase tracking-[0.08em]",
            getRoleClasses(user.role),
          ].join(" ")}
        >
          {formatRole(user.role)}
        </span>
      </td>

      <td className="px-5 py-5">
        <StatusBadge active={user.is_active} />
      </td>

      <td className="px-5 py-5">
        <VerificationBadge
          verified={user.is_verified}
        />
      </td>

      <td className="px-5 py-5">
        <p className="text-xs font-bold text-white/40">
          {formatDate(user.created_at)}
        </p>
      </td>

      <td className="px-5 py-5 text-right">
        <Link
          href={`/admin/users/${user.id}`}
          className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-[10px] font-black text-white/45 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
        >
          Manage
          <span className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE USER CARD
============================================================ */

function MobileUserCard({
  user,
}: {
  user: AdminUser;
}) {
  return (
    <article className="rounded-[26px] border border-white/[0.08] bg-white/[0.035] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-black text-white shadow-lg shadow-violet-500/10">
            {getInitials(user)}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-black text-white/80">
              {getDisplayName(user)}
            </h2>

            <p className="mt-0.5 truncate text-xs text-white/25">
              {user.email}
            </p>

            <p className="mt-1 text-[8px] font-black uppercase tracking-wider text-white/15">
              User #{user.id}
            </p>
          </div>
        </div>

        <StatusBadge active={user.is_active} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
          <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
            Role
          </p>

          <span
            className={[
              "mt-2 inline-flex rounded-full border px-2.5 py-1",
              "text-[8px] font-black uppercase tracking-[0.08em]",
              getRoleClasses(user.role),
            ].join(" ")}
          >
            {formatRole(user.role)}
          </span>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
          <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
            Verification
          </p>

          <div className="mt-2">
            <VerificationBadge
              verified={user.is_verified}
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
          <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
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
          <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
            Joined
          </p>

          <p className="mt-1 text-xs font-black text-white/50">
            {formatDate(user.created_at)}
          </p>
        </div>
      </div>

      <Link
        href={`/admin/users/${user.id}`}
        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-black text-white transition hover:bg-violet-400"
      >
        Manage user
        <span>→</span>
      </Link>
    </article>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] =
    useState("");
  const [filter, setFilter] =
    useState<UserFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);
  const [error, setError] = useState("");

  /* ==========================================================
     LOAD
  ========================================================== */

  const loadUsers = useCallback(
    async (
      searchValue = "",
      options?: {
        silent?: boolean;
      },
    ) => {
      try {
        if (options?.silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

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
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  /* ==========================================================
     SEARCH
  ========================================================== */

  function handleSearch(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSubmittedSearch(search);

    void loadUsers(search, {
      silent: false,
    });
  }

  function clearSearch() {
    setSearch("");
    setSubmittedSearch("");

    void loadUsers("");
  }

  /* ==========================================================
     DERIVED LIST
  ========================================================== */

  const filteredUsers = useMemo(() => {
    const query =
      submittedSearch.trim().toLowerCase();

    return users.filter((user) => {
      return (
        matchesSearch(user, query) &&
        matchesFilter(user, filter)
      );
    });
  }, [
    users,
    submittedSearch,
    filter,
  ]);

  const counts = useMemo(() => {
    return {
      all: users.length,

      active: users.filter(
        (user) => user.is_active,
      ).length,

      inactive: users.filter(
        (user) => !user.is_active,
      ).length,

      verified: users.filter(
        (user) => user.is_verified,
      ).length,

      unverified: users.filter(
        (user) => !user.is_verified,
      ).length,

      admins: users.filter(
        (user) => isAdminRole(user.role),
      ).length,
    };
  }, [users]);

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ========================================================
          BACKGROUND
      ======================================================== */}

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
        {/* ======================================================
            HEADER
        ====================================================== */}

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
                    User directory
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1.5 text-[9px] font-black text-emerald-300">
                    Account management
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Manage your users.
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
                  Review account status, verification,
                  roles, and individual user activity from
                  one central administration view.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 text-xs font-black text-white/50 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={() =>
                  void loadUsers(
                    submittedSearch,
                    {
                      silent: true,
                    },
                  )
                }
                disabled={
                  loading || refreshing
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span
                  className={
                    refreshing
                      ? "animate-spin"
                      : ""
                  }
                >
                  ↻
                </span>

                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </button>

              <Link
                href="/admin/settings"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 text-xs font-black text-white/50 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Settings
              </Link>
            </div>
          </div>
        </header>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="mb-6 rounded-[22px] border border-red-400/20 bg-red-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <IconBox tone="red">
                !
              </IconBox>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-300">
                  Users could not be loaded
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-red-200/55">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setError("")
                }
                className="text-lg font-bold text-red-300/50 transition hover:text-red-300"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* ======================================================
            SUMMARY
        ====================================================== */}

        <section>
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
              Directory overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              Users at a glance
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/30">
              Platform account counts from the currently
              loaded user directory.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total users"
              value={
                loading
                  ? "—"
                  : counts.all
              }
              description="Loaded user accounts"
              icon="U"
              tone="purple"
            />

            <StatCard
              label="Active users"
              value={
                loading
                  ? "—"
                  : counts.active
              }
              description="Currently active"
              icon="✓"
              tone="green"
            />

            <StatCard
              label="Verified"
              value={
                loading
                  ? "—"
                  : counts.verified
              }
              description="Verified accounts"
              icon="✓"
              tone="blue"
            />

            <StatCard
              label="Administrators"
              value={
                loading
                  ? "—"
                  : counts.admins
              }
              description="Privileged accounts"
              icon="A"
              tone="amber"
            />
          </div>
        </section>

        {/* ======================================================
            SEARCH + FILTERS
        ====================================================== */}

        <section className="mt-6 rounded-[26px] border border-white/[0.08] bg-white/[0.035] p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 lg:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-white/20">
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
                placeholder="Search by name, email, role, or user ID..."
                className="h-12 w-full rounded-xl border border-white/[0.08] bg-black/15 pl-10 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-black/20 focus:ring-4 focus:ring-violet-500/10"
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

            {submittedSearch && (
              <button
                type="button"
                onClick={clearSearch}
                className="h-12 rounded-xl border border-white/[0.08] bg-white/[0.025] px-5 text-sm font-black text-white/40 transition hover:bg-white/[0.06] hover:text-white"
              >
                Clear
              </button>
            )}
          </form>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            <FilterButton
              label="All"
              count={counts.all}
              active={
                filter === "ALL"
              }
              onClick={() =>
                setFilter("ALL")
              }
            />

            <FilterButton
              label="Active"
              count={counts.active}
              active={
                filter === "ACTIVE"
              }
              onClick={() =>
                setFilter("ACTIVE")
              }
            />

            <FilterButton
              label="Inactive"
              count={counts.inactive}
              active={
                filter === "INACTIVE"
              }
              onClick={() =>
                setFilter("INACTIVE")
              }
            />

            <FilterButton
              label="Verified"
              count={counts.verified}
              active={
                filter === "VERIFIED"
              }
              onClick={() =>
                setFilter("VERIFIED")
              }
            />

            <FilterButton
              label="Unverified"
              count={counts.unverified}
              active={
                filter === "UNVERIFIED"
              }
              onClick={() =>
                setFilter("UNVERIFIED")
              }
            />

            <FilterButton
              label="Admins"
              count={counts.admins}
              active={
                filter === "ADMINS"
              }
              onClick={() =>
                setFilter("ADMINS")
              }
            />
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] font-medium leading-5 text-white/25">
              Use search and filters together to narrow the
              directory quickly.
            </p>

            {!loading && (
              <p className="text-[10px] font-black text-white/35">
                {filteredUsers.length}{" "}
                {filteredUsers.length ===
                1
                  ? "user"
                  : "users"}{" "}
                shown
              </p>
            )}
          </div>
        </section>

        {/* ======================================================
            USER DIRECTORY
        ====================================================== */}

        <section className="mt-6">
          {loading ? (
            <div className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.035]">
              <DesktopSkeleton />
              <MobileSkeleton />
            </div>
          ) : filteredUsers.length === 0 ? (
            <EmptyState
              hasSearch={
                Boolean(
                  submittedSearch.trim(),
                ) || filter !== "ALL"
              }
              onClear={() => {
                setSearch("");
                setSubmittedSearch("");
                setFilter("ALL");
                void loadUsers("");
              }}
            />
          ) : (
            <>
              {/* ==================================================
                  DESKTOP
              ================================================== */}

              <div className="hidden overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.035] shadow-[0_20px_70px_rgba(0,0,0,0.08)] lg:block">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-6">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      User accounts
                    </p>

                    <h2 className="mt-2 text-lg font-black">
                      Account directory
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-white/25">
                      Review account state and open individual
                      management profiles.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-white/30">
                      {filteredUsers.length}{" "}
                      shown
                    </span>

                    {submittedSearch && (
                      <span className="rounded-full border border-violet-400/15 bg-violet-400/10 px-3 py-1.5 text-[9px] font-black text-violet-300">
                        Search active
                      </span>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px]">
                    <thead>
                      <tr className="border-b border-white/[0.06] bg-white/[0.015]">
                        <th className="px-5 py-4 text-left text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                          User
                        </th>

                        <th className="px-5 py-4 text-left text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                          Role
                        </th>

                        <th className="px-5 py-4 text-left text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                          Account
                        </th>

                        <th className="px-5 py-4 text-left text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                          Verification
                        </th>

                        <th className="px-5 py-4 text-left text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                          Joined
                        </th>

                        <th className="px-5 py-4 text-right text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map(
                        (user) => (
                          <DesktopUserRow
                            key={
                              user.id
                            }
                            user={
                              user
                            }
                          />
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ==================================================
                  MOBILE
              ================================================== */}

              <div className="space-y-3 lg:hidden">
                {filteredUsers.map(
                  (user) => (
                    <MobileUserCard
                      key={user.id}
                      user={user}
                    />
                  ),
                )}
              </div>
            </>
          )}
        </section>

        {/* ======================================================
            FOOTER
        ====================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              User management control center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin"
              className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              href="/admin/wallet"
              className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Wallet
            </Link>

            <Link
              href="/admin/tasks"
              className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Tasks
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