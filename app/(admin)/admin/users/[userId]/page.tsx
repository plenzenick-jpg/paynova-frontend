"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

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

function formatMoney(value: number | string | null | undefined) {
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
    timeStyle: "short",
  }).format(date);
}

function getInitials(firstName: string, lastName: string) {
  const first = firstName?.charAt(0) ?? "";
  const last = lastName?.charAt(0) ?? "";

  return `${first}${last}`.toUpperCase() || "U";
}

function getErrorMessage(data: unknown, fallback: string) {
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

  return fallback;
}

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
        "text-[10px] font-black uppercase tracking-[0.08em]",
        active
          ? "border-emerald-100 bg-emerald-50 text-emerald-700"
          : "border-gray-200 bg-gray-100 text-gray-500",
      ].join(" ")}
    >
      <span
        className={[
          "h-1.5 w-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-gray-400",
        ].join(" ")}
      />

      {children}
    </span>
  );
}

function InfoCard({
  label,
  value,
  description,
  accent = "default",
}: {
  label: string;
  value: string;
  description?: string;
  accent?: "default" | "purple" | "green" | "red";
}) {
  const valueClass =
    accent === "purple"
      ? "text-[#635BFF]"
      : accent === "green"
        ? "text-emerald-600"
        : accent === "red"
          ? "text-red-600"
          : "text-gray-950";

  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
        {label}
      </p>

      <p
        className={`mt-2 break-words text-xl font-black tracking-tight ${valueClass}`}
      >
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}

function WalletCard({
  label,
  value,
  description,
  accent = "default",
}: {
  label: string;
  value: string;
  description: string;
  accent?: "default" | "purple" | "green";
}) {
  const accentClass =
    accent === "purple"
      ? "text-[#635BFF]"
      : accent === "green"
        ? "text-emerald-600"
        : "text-gray-950";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="absolute right-0 top-0 h-20 w-20 translate-x-8 -translate-y-8 rounded-full bg-[#635BFF]/5" />

      <div className="relative">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
          {label}
        </p>

        <p
          className={`mt-2 text-2xl font-black tracking-tight ${accentClass}`}
        >
          {value}
        </p>

        <p className="mt-1 text-xs font-medium text-gray-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
          <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />

          <div className="mt-6 flex items-center gap-4">
            <div className="h-14 w-14 animate-pulse rounded-2xl bg-gray-200" />

            <div className="space-y-2">
              <div className="h-6 w-48 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-64 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default function AdminUserDetailsPage() {
  const params = useParams();

  const userId = String(params.userId);

  const [data, setData] =
    useState<UserDetailsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadUser = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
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
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            result,
            "Unable to load user details."
          )
        );
      }

      setData(result as UserDetailsResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load user."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  async function updateUserStatus() {
    if (!data || actionLoading) {
      return;
    }

    const currentlyActive = data.user.is_active;

    const confirmed = window.confirm(
      currentlyActive
        ? `Deactivate ${data.user.first_name} ${data.user.last_name}'s account? The user will no longer be able to use the account while it is inactive.`
        : `Activate ${data.user.first_name} ${data.user.last_name}'s account?`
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
          "Authentication session not found."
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
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            result,
            `Unable to ${action} user.`
          )
        );
      }

      const updatedUser = result as AdminUser;

      setData((current) =>
        current
          ? {
              ...current,
              user: updatedUser,
            }
          : current
      );

      setSuccess(
        currentlyActive
          ? "User account deactivated successfully."
          : "User account activated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update user."
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[800px]">
          <div className="overflow-hidden rounded-3xl border border-red-200 bg-white shadow-sm">
            <div className="border-b border-red-100 bg-red-50 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-lg font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-red-500">
                    Account management
                  </p>

                  <h1 className="mt-1 text-xl font-black text-red-900">
                    User unavailable
                  </h1>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-sm font-medium leading-6 text-gray-500">
                {error || "Unable to load this user."}
              </p>

              <Link
                href="/admin/users"
                className="mt-6 inline-flex items-center rounded-xl bg-gray-950 px-5 py-3 text-sm font-black text-white transition hover:bg-[#635BFF]"
              >
                ← Back to users
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const user = data.user;
  const wallet = data.wallet;

  const initials = getInitials(
    user.first_name,
    user.last_name
  );

  const isOwner = user.role.toUpperCase() === "OWNER";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-2 text-xs font-black text-gray-400 transition hover:text-[#635BFF]"
            >
              <span className="text-base">←</span>
              Back to users
            </Link>

            <button
              type="button"
              onClick={loadUser}
              disabled={loading || actionLoading}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-black text-gray-600 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="relative shrink-0">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-950 text-lg font-black text-white shadow-lg sm:h-[72px] sm:w-[72px]">
                  {initials}
                </div>

                <span
                  className={[
                    "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white",
                    user.is_active
                      ? "bg-emerald-500"
                      : "bg-gray-400",
                  ].join(" ")}
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-2xl font-black tracking-[-0.035em] text-gray-950 sm:text-3xl">
                    {user.first_name} {user.last_name}
                  </h1>

                  <span className="rounded-full border border-[#635BFF]/10 bg-[#635BFF]/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-[#635BFF]">
                    {user.role}
                  </span>
                </div>

                <p className="mt-1 truncate text-sm font-medium text-gray-400">
                  {user.email}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusPill active={user.is_active}>
                    {user.is_active ? "Active" : "Inactive"}
                  </StatusPill>

                  <StatusPill active={user.is_verified}>
                    {user.is_verified
                      ? "Verified"
                      : "Unverified"}
                  </StatusPill>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href={`/admin/wallets/${user.id}`}
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-700 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF]"
              >
                Manage wallet
                <span className="ml-2">→</span>
              </Link>

              {!isOwner && (
                <button
                  type="button"
                  onClick={updateUserStatus}
                  disabled={actionLoading}
                  className={[
                    "rounded-xl px-5 py-3 text-sm font-black text-white shadow-sm transition",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    user.is_active
                      ? "bg-red-600 shadow-red-600/10 hover:bg-red-700"
                      : "bg-emerald-600 shadow-emerald-600/10 hover:bg-emerald-700",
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
      </header>

      {/* ================================================== */}
      {/* CONTENT */}
      {/* ================================================== */}

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {/* ALERTS */}

        {error && (
          <div className="mb-5 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm">
            <div className="flex items-start gap-3 border-l-4 border-red-500 bg-red-50 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                !
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-red-900">
                  Something went wrong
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

        {success && (
          <div className="mb-5 overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
            <div className="flex items-start gap-3 border-l-4 border-emerald-500 bg-emerald-50 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 font-black text-emerald-600">
                ✓
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-emerald-900">
                  Action completed
                </p>

                <p className="mt-1 text-sm font-medium leading-5 text-emerald-600">
                  {success}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSuccess("")}
                className="ml-auto text-lg font-bold text-emerald-400 transition hover:text-emerald-600"
                aria-label="Dismiss success"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* ================================================== */}
        {/* ACCOUNT OVERVIEW */}
        {/* ================================================== */}

        <section>
          <div className="mb-4">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
              User overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight text-gray-950">
              Account information
            </h2>

            <p className="mt-1 text-sm font-medium text-gray-400">
              Identity, account state, and verification details.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoCard
              label="User ID"
              value={`#${user.id}`}
              description="Unique PayNova account identifier"
            />

            <InfoCard
              label="Account status"
              value={user.is_active ? "Active" : "Inactive"}
              description={
                user.is_active
                  ? "Account can access PayNova"
                  : "Account access is restricted"
              }
              accent={user.is_active ? "green" : "red"}
            />

            <InfoCard
              label="Verification"
              value={
                user.is_verified
                  ? "Verified"
                  : "Unverified"
              }
              description={
                user.is_verified
                  ? "Account verification completed"
                  : "Verification is still pending"
              }
              accent={
                user.is_verified ? "green" : "default"
              }
            />

            <InfoCard
              label="Joined"
              value={formatDate(user.created_at)}
              description="Account registration date"
            />
          </div>
        </section>

        {/* ================================================== */}
        {/* WALLET */}
        {/* ================================================== */}

        <section className="mt-9">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                Financial overview
              </p>

              <h2 className="mt-1 text-xl font-black tracking-tight text-gray-950">
                Wallet balances
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                Current balances associated with this account.
              </p>
            </div>

            <Link
              href={`/admin/wallets/${user.id}`}
              className="inline-flex items-center text-xs font-black text-[#635BFF] transition hover:text-[#5148e8]"
            >
              Open wallet management
              <span className="ml-1">→</span>
            </Link>
          </div>

          {wallet ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <WalletCard
                  label="Main balance"
                  value={formatMoney(wallet.main_balance)}
                  description="Primary wallet balance"
                />

                <WalletCard
                  label="Available balance"
                  value={formatMoney(
                    wallet.available_balance
                  )}
                  description="Currently available funds"
                  accent="green"
                />

                <WalletCard
                  label="Task balance"
                  value={formatMoney(wallet.task_balance)}
                  description="Task-related earnings"
                  accent="purple"
                />

                <WalletCard
                  label="Investment balance"
                  value={formatMoney(
                    wallet.investment_balance
                  )}
                  description="Investment-related funds"
                />
              </div>

              <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-black text-gray-900">
                      Wallet ID
                    </p>

                    <p className="mt-0.5 text-xs font-medium text-gray-400">
                      #{wallet.id}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-black text-gray-900">
                      User ID
                    </p>

                    <p className="mt-0.5 text-xs font-medium text-gray-400">
                      #{wallet.user_id}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-xl font-black text-gray-400">
                —
              </div>

              <h3 className="mt-4 text-sm font-black text-gray-950">
                No wallet found
              </h3>

              <p className="mx-auto mt-1 max-w-sm text-xs font-medium leading-5 text-gray-400">
                This user does not currently have a wallet
                associated with their account.
              </p>

              <Link
                href={`/admin/wallets/${user.id}`}
                className="mt-5 inline-flex rounded-xl bg-gray-950 px-5 py-3 text-xs font-black text-white transition hover:bg-[#635BFF]"
              >
                Open wallet management
              </Link>
            </div>
          )}
        </section>

        {/* ================================================== */}
        {/* ACCOUNT DETAILS */}
        {/* ================================================== */}

        <section className="mt-9">
          <div className="mb-4">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
              Account details
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight text-gray-950">
              User information
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="grid divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Full name
                </p>

                <p className="mt-2 text-sm font-black text-gray-950">
                  {user.first_name} {user.last_name}
                </p>
              </div>

              <div className="p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Email address
                </p>

                <p className="mt-2 break-all text-sm font-black text-gray-950">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="grid border-t border-gray-100 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Role
                </p>

                <p className="mt-2 text-sm font-black uppercase text-[#635BFF]">
                  {user.role}
                </p>
              </div>

              <div className="p-5">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Account created
                </p>

                <p className="mt-2 text-sm font-black text-gray-950">
                  {formatDate(user.created_at)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================== */}
        {/* ADMIN SAFETY */}
        {/* ================================================== */}

        {isOwner && (
          <section className="mt-9">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-sm font-black text-amber-700">
                  !
                </div>

                <div>
                  <p className="text-sm font-black text-amber-900">
                    Protected account
                  </p>

                  <p className="mt-1 text-sm font-medium leading-6 text-amber-700">
                    This account has the OWNER role. Account
                    activation and deactivation controls are
                    intentionally unavailable from this page.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}