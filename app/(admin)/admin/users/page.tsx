"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getToken } from "@/lib/auth";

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

function getInitials(user: AdminUser) {
  const first = user.first_name?.charAt(0) || "";
  const last = user.last_name?.charAt(0) || "";

  return `${first}${last}`.toUpperCase() || "U";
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

function getRoleClasses(role: string) {
  const normalized = role.toUpperCase();

  if (normalized === "ADMIN") {
    return "border-purple-100 bg-purple-50 text-purple-700";
  }

  if (normalized === "SUPER_ADMIN") {
    return "border-[#635BFF]/20 bg-[#635BFF]/10 text-[#635BFF]";
  }

  return "border-gray-200 bg-gray-50 text-gray-600";
}

function StatusBadge({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        "text-[10px] font-black uppercase tracking-[0.08em]",
        active
          ? "border-emerald-100 bg-emerald-50 text-emerald-700"
          : "border-red-100 bg-red-50 text-red-700",
      ].join(" ")}
    >
      <span
        className={[
          "h-1.5 w-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-red-500",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
        "text-[10px] font-black uppercase tracking-[0.08em]",
        verified
          ? "border-emerald-100 bg-emerald-50 text-emerald-700"
          : "border-amber-100 bg-amber-50 text-amber-700",
      ].join(" ")}
    >
      <span>{verified ? "✓" : "!"}</span>
      {verified ? "Verified" : "Unverified"}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
        {label}
      </p>

      <p className="mt-2 text-3xl font-black tracking-tight text-gray-950">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-gray-400">
        {description}
      </p>
    </div>
  );
}

function DesktopSkeleton() {
  return (
    <div className="hidden animate-pulse lg:block">
      <div className="h-14 border-b border-gray-100 bg-gray-50" />

      {Array.from({ length: 7 }).map((_, index) => (
        <div
          key={index}
          className="flex h-[78px] items-center gap-6 border-b border-gray-100 px-5 last:border-0"
        >
          <div className="h-10 w-10 rounded-xl bg-gray-100" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-40 rounded bg-gray-100" />
            <div className="h-2.5 w-56 rounded bg-gray-100" />
          </div>

          <div className="h-6 w-20 rounded-full bg-gray-100" />
          <div className="h-6 w-20 rounded-full bg-gray-100" />
          <div className="h-6 w-20 rounded-full bg-gray-100" />
          <div className="h-9 w-16 rounded-xl bg-gray-100" />
        </div>
      ))}
    </div>
  );
}

function MobileSkeleton() {
  return (
    <div className="space-y-3 p-4 lg:hidden">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-48 animate-pulse rounded-2xl bg-gray-100"
        />
      ))}
    </div>
  );
}

function EmptyState({
  hasSearch,
  onClear,
}: {
  hasSearch: boolean;
  onClear: () => void;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-2xl font-black text-[#635BFF]">
        {hasSearch ? "⌕" : "U"}
      </div>

      <h3 className="mt-5 text-lg font-black tracking-tight text-gray-950">
        {hasSearch
          ? "No matching users"
          : "No users found"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-gray-400">
        {hasSearch
          ? "Try a different name or email address."
          : "There are currently no user accounts available to display."}
      </p>

      {hasSearch && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-xl bg-gray-950 px-5 py-3 text-xs font-black text-white transition hover:bg-[#635BFF]"
        >
          Clear search
        </button>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(
    async (searchValue = "") => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found."
          );
        }

        const trimmedSearch = searchValue.trim();

        const query = trimmedSearch
          ? `?search=${encodeURIComponent(
              trimmedSearch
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
          }
        );

        const data = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.detail ||
              "Unable to load users."
          );
        }

        setUsers(
          Array.isArray(data)
            ? (data as AdminUser[])
            : []
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load users."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function handleSearch(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    loadUsers(search);
  }

  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter(
        (user) => user.is_active
      ).length,
      verified: users.filter(
        (user) => user.is_verified
      ).length,
      admins: users.filter(
        (user) =>
          user.role.toUpperCase() === "ADMIN" ||
          user.role.toUpperCase() === "SUPER_ADMIN"
      ).length,
    };
  }, [users]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                  Account management
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                Users
              </h1>

              <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                Manage PayNova accounts, monitor account
                status, and quickly access individual user
                profiles.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/admin"
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-600 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF]"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={() => loadUsers(search)}
                disabled={loading}
                className="rounded-xl bg-gray-950 px-4 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================================================== */}
      {/* CONTENT */}
      {/* ================================================== */}

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                !
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-red-800">
                  Unable to load users
                </p>

                <p className="mt-1 text-sm font-medium leading-5 text-red-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setError("")}
                className="ml-auto text-lg font-bold text-red-400 transition hover:text-red-600"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* ================================================== */}
        {/* SUMMARY */}
        {/* ================================================== */}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Users"
            value={loading ? 0 : stats.total}
            description="Accounts in current view"
          />

          <StatCard
            label="Active"
            value={loading ? 0 : stats.active}
            description="Currently active accounts"
          />

          <StatCard
            label="Verified"
            value={loading ? 0 : stats.verified}
            description="Verified user accounts"
          />

          <StatCard
            label="Administrators"
            value={loading ? 0 : stats.admins}
            description="Admin accounts in current view"
          />
        </div>

        {/* ================================================== */}
        {/* SEARCH */}
        {/* ================================================== */}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <form
              onSubmit={handleSearch}
              className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">
                  ⌕
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search by name or email..."
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm font-semibold text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-12 rounded-xl bg-gray-950 px-6 text-sm font-black text-white shadow-sm transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Searching..." : "Search"}
              </button>
            </form>

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  loadUsers("");
                }}
                className="h-12 rounded-xl border border-gray-200 bg-white px-5 text-sm font-black text-gray-600 transition hover:bg-gray-50"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-400">
              Search across user names and email addresses.
            </p>

            {!loading && (
              <p className="text-xs font-black text-gray-500">
                {users.length}{" "}
                {users.length === 1 ? "user" : "users"}{" "}
                found
              </p>
            )}
          </div>
        </section>

        {/* ================================================== */}
        {/* USERS */}
        {/* ================================================== */}

        <section className="mt-6">
          {loading ? (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <DesktopSkeleton />
              <MobileSkeleton />
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              hasSearch={Boolean(search.trim())}
              onClear={() => {
                setSearch("");
                loadUsers("");
              }}
            />
          ) : (
            <>
              {/* ================================================== */}
              {/* DESKTOP TABLE */}
              {/* ================================================== */}

              <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:block">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-gray-950">
                      User accounts
                    </h2>

                    <p className="mt-1 text-xs font-medium text-gray-400">
                      Review account status and open a
                      user's management profile.
                    </p>
                  </div>

                  <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-gray-500">
                    {users.length}{" "}
                    {users.length === 1
                      ? "account"
                      : "accounts"}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px]">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/80">
                        <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          User
                        </th>

                        <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Role
                        </th>

                        <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Account status
                        </th>

                        <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Verification
                        </th>

                        <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Joined
                        </th>

                        <th className="px-5 py-4 text-right text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="group border-b border-gray-100 transition last:border-0 hover:bg-gray-50/70"
                        >
                          {/* USER */}

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-xs font-black text-white shadow-sm">
                                {getInitials(user)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-black text-gray-950">
                                  {user.first_name}{" "}
                                  {user.last_name}
                                </p>

                                <p className="mt-0.5 truncate text-xs font-medium text-gray-400">
                                  {user.email}
                                </p>

                                <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-gray-300">
                                  User #{user.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* ROLE */}

                          <td className="px-5 py-5">
                            <span
                              className={[
                                "inline-flex rounded-full border px-2.5 py-1",
                                "text-[10px] font-black uppercase tracking-[0.08em]",
                                getRoleClasses(user.role),
                              ].join(" ")}
                            >
                              {user.role.replace(
                                /_/g,
                                " "
                              )}
                            </span>
                          </td>

                          {/* STATUS */}

                          <td className="px-5 py-5">
                            <StatusBadge
                              active={user.is_active}
                            />
                          </td>

                          {/* VERIFICATION */}

                          <td className="px-5 py-5">
                            <VerificationBadge
                              verified={user.is_verified}
                            />
                          </td>

                          {/* CREATED */}

                          <td className="px-5 py-5">
                            <p className="text-xs font-bold text-gray-600">
                              {formatDate(
                                user.created_at
                              )}
                            </p>
                          </td>

                          {/* ACTION */}

                          <td className="px-5 py-5 text-right">
                            <Link
                              href={`/admin/users/${user.id}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-black text-gray-600 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF]"
                            >
                              View
                              <span className="transition group-hover:translate-x-0.5">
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

              {/* ================================================== */}
              {/* MOBILE CARDS */}
              {/* ================================================== */}

              <div className="space-y-3 lg:hidden">
                {users.map((user) => (
                  <article
                    key={user.id}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-xs font-black text-white">
                          {getInitials(user)}
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-black text-gray-950">
                            {user.first_name}{" "}
                            {user.last_name}
                          </h2>

                          <p className="mt-0.5 truncate text-xs font-medium text-gray-400">
                            {user.email}
                          </p>

                          <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-gray-300">
                            User #{user.id}
                          </p>
                        </div>
                      </div>

                      <StatusBadge
                        active={user.is_active}
                      />
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                          Role
                        </p>

                        <span
                          className={[
                            "mt-2 inline-flex rounded-full border px-2.5 py-1",
                            "text-[10px] font-black uppercase tracking-[0.08em]",
                            getRoleClasses(user.role),
                          ].join(" ")}
                        >
                          {user.role.replace(
                            /_/g,
                            " "
                          )}
                        </span>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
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

                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                          Account
                        </p>

                        <p className="mt-1 text-xs font-bold text-gray-700">
                          {user.is_active
                            ? "Active account"
                            : "Inactive account"}
                        </p>
                      </div>

                      <div className="rounded-xl bg-gray-50 p-3">
                        <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
                          Joined
                        </p>

                        <p className="mt-1 text-xs font-bold text-gray-700">
                          {formatDate(
                            user.created_at
                          )}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/admin/users/${user.id}`}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-950 px-4 py-3 text-sm font-black text-white transition hover:bg-[#635BFF]"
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
      </main>
    </div>
  );
}