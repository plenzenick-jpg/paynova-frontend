"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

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

export default function AdminUserDetailsPage() {
  const params = useParams();
  const router = useRouter();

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

      if (!response.ok) {
        const result = await response
          .json()
          .catch(() => null);

        throw new Error(
          result?.detail ||
            "Unable to load user details."
        );
      }

      const result =
        (await response.json()) as UserDetailsResponse;

      setData(result);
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
    if (!data) {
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

      const action = data.user.is_active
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

      if (!response.ok) {
        const result = await response
          .json()
          .catch(() => null);

        throw new Error(
          result?.detail ||
            `Unable to ${action} user.`
        );
      }

      const updatedUser =
        (await response.json()) as AdminUser;

      setData((current) =>
        current
          ? {
              ...current,
              user: updatedUser,
            }
          : current
      );

      setSuccess(
        data.user.is_active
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

  function formatMoney(value: number) {
    return `₦${Number(value || 0).toLocaleString(
      "en-NG",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  }

  function formatDate(value?: string) {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleDateString(
      "en-NG",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-2xl border border-gray-200 bg-white"
                />
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[800px] rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-lg font-black text-red-800">
            User unavailable
          </h1>

          <p className="mt-2 text-sm text-red-600">
            {error || "Unable to load this user."}
          </p>

          <Link
            href="/admin/users"
            className="mt-5 inline-flex rounded-xl bg-gray-950 px-5 py-3 text-sm font-black text-white"
          >
            Back to users
          </Link>
        </div>
      </div>
    );
  }

  const user = data.user;
  const wallet = data.wallet;

  return (
    <div className="min-h-screen">
      {/* HEADER */}

      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
          <Link
            href="/admin/users"
            className="text-xs font-black text-gray-400 transition hover:text-[#635BFF]"
          >
            ← Back to users
          </Link>

          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-950 text-sm font-black text-white">
                {user.first_name
                  .charAt(0)
                  .toUpperCase()}
                {user.last_name
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight text-gray-950">
                    {user.first_name}{" "}
                    {user.last_name}
                  </h1>

                  <span className="rounded-full bg-[#635BFF]/10 px-3 py-1 text-[10px] font-black uppercase text-[#635BFF]">
                    {user.role}
                  </span>
                </div>

                <p className="mt-1 text-sm font-medium text-gray-400">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={updateUserStatus}
              disabled={
                actionLoading ||
                user.role === "OWNER"
              }
              className={
                user.is_active
                  ? "rounded-xl bg-red-600 px-5 py-3 text-sm font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  : "rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              }
            >
              {actionLoading
                ? "Updating..."
                : user.is_active
                  ? "Deactivate user"
                  : "Activate user"}
            </button>
          </div>
        </div>
      </div>

      {/* CONTENT */}

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
            {success}
          </div>
        )}

        {/* USER INFORMATION */}

        <section>
          <h2 className="mb-4 text-lg font-black text-gray-950">
            Account information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                User ID
              </p>

              <p className="mt-2 text-xl font-black text-gray-950">
                #{user.id}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                Account status
              </p>

              <p
                className={
                  user.is_active
                    ? "mt-2 text-sm font-black text-emerald-600"
                    : "mt-2 text-sm font-black text-red-600"
                }
              >
                {user.is_active
                  ? "Active"
                  : "Inactive"}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                Verification
              </p>

              <p className="mt-2 text-sm font-black text-gray-950">
                {user.is_verified
                  ? "✓ Verified"
                  : "Unverified"}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                Joined
              </p>

              <p className="mt-2 text-sm font-black text-gray-950">
                {formatDate(user.created_at)}
              </p>
            </div>
          </div>
        </section>

        {/* WALLET */}

        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-gray-950">
                Wallet balances
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                Current financial balances for this account.
              </p>
            </div>

            <Link
              href={`/admin/wallets/${user.id}`}
              className="text-xs font-black text-[#635BFF] hover:underline"
            >
              Manage wallet →
            </Link>
          </div>

          {wallet ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Main balance
                </p>

                <p className="mt-2 text-2xl font-black text-gray-950">
                  {formatMoney(wallet.main_balance)}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Available
                </p>

                <p className="mt-2 text-2xl font-black text-emerald-600">
                  {formatMoney(
                    wallet.available_balance
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Task balance
                </p>

                <p className="mt-2 text-2xl font-black text-[#635BFF]">
                  {formatMoney(wallet.task_balance)}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400">
                  Investment balance
                </p>

                <p className="mt-2 text-2xl font-black text-gray-950">
                  {formatMoney(
                    wallet.investment_balance
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm font-bold text-gray-400">
              This user does not have a wallet.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}