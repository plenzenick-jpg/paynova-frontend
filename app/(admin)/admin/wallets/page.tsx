"use client";

import { FormEvent, useState } from "react";

import { getToken } from "@/lib/auth";

type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
};

type Wallet = {
  id: number;
  user_id: number;
  main_balance: number;
  task_balance: number;
  investment_balance: number;
  available_balance: number;
};

type AdjustmentType = "credit" | "debit";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

function getInitials(
  firstName: string,
  lastName: string
) {
  return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`
    .toUpperCase();
}

export default function AdminWalletsPage() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] =
    useState<User | null>(null);

  const [wallet, setWallet] =
    useState<Wallet | null>(null);

  const [loadingUsers, setLoadingUsers] =
    useState(false);

  const [loadingWallet, setLoadingWallet] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [adjustmentType, setAdjustmentType] =
    useState<AdjustmentType>("credit");

  const [amount, setAmount] = useState("");
  const [balanceType, setBalanceType] =
    useState("MAIN");

  const [reason, setReason] = useState("");

  async function searchUsers() {
    try {
      setLoadingUsers(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      const query = search.trim()
        ? `?search=${encodeURIComponent(
            search.trim()
          )}`
        : "";

      const response = await fetch(
        `${API_BASE_URL}/admin/users${query}`,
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
        const data = await response
          .json()
          .catch(() => null);

        throw new Error(
          data?.detail ||
            "Unable to search users."
        );
      }

      const data = (await response.json()) as User[];

      setUsers(data);

      if (data.length === 0) {
        setError("No users found.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to search users."
      );
    } finally {
      setLoadingUsers(false);
    }
  }

  async function loadWallet(user: User) {
    try {
      setSelectedUser(user);
      setWallet(null);
      setUsers([]);
      setLoadingWallet(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/wallets/${user.id}`,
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
        const data = await response
          .json()
          .catch(() => null);

        throw new Error(
          data?.detail ||
            "Unable to load user wallet."
        );
      }

      const data = (await response.json()) as Wallet;

      setWallet(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load wallet."
      );
    } finally {
      setLoadingWallet(false);
    }
  }

  async function submitAdjustment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedUser) {
      setError("Select a user first.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError(
        "Enter an amount greater than zero."
      );
      return;
    }

    if (!reason.trim()) {
      setError("A reason is required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/wallets/${selectedUser.id}/${adjustmentType}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: Number(amount),
            balance_type: balanceType,
            reason: reason.trim(),
          }),
        }
      );

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => null);

        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : data?.detail?.message ||
              `Unable to ${adjustmentType} wallet.`;

        throw new Error(detail);
      }

      const updatedWallet =
        (await response.json()) as Wallet;

      setWallet(updatedWallet);
      setAmount("");
      setReason("");

      setSuccess(
        `Wallet ${adjustmentType} completed successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${adjustmentType} wallet.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  function clearSelectedUser() {
    setSelectedUser(null);
    setWallet(null);
    setUsers([]);
    setSearch("");
    setError("");
    setSuccess("");
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc]">
      {/* HEADER */}
      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                    Wallet management
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Admin Wallets
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Review user balances and perform
                  controlled manual wallet adjustments.
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                  Administration
                </p>

                <p className="mt-1 text-sm font-bold text-gray-900">
                  Wallet Control
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* ALERTS */}
          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-sm font-black text-red-800">
                    Action unavailable
                  </p>

                  <p className="mt-1 text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 font-black text-emerald-600">
                  ✓
                </div>

                <div>
                  <p className="text-sm font-black text-emerald-800">
                    Wallet updated
                  </p>

                  <p className="mt-1 text-sm font-medium text-emerald-600">
                    {success}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* USER SEARCH */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                User lookup
              </p>

              <h2 className="mt-2 text-lg font-black text-gray-950">
                Find a user wallet
              </h2>

              <p className="mt-1 text-sm font-medium text-gray-400">
                Search by email, first name, or last name.
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                searchUsers();
              }}
              className="mt-5 flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search users..."
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                />
              </div>

              <button
                type="submit"
                disabled={loadingUsers}
                className="h-12 rounded-xl bg-gray-950 px-6 text-sm font-black text-white transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingUsers
                  ? "Searching..."
                  : "Search users"}
              </button>
            </form>

            {/* SEARCH RESULTS */}
            {users.length > 0 && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200">
                {users.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => loadWallet(user)}
                    className="flex w-full items-center gap-4 border-b border-gray-100 p-4 text-left transition last:border-b-0 hover:bg-gray-50"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-950 text-xs font-black text-white">
                      {getInitials(
                        user.first_name,
                        user.last_name
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black text-gray-950">
                        {user.first_name}{" "}
                        {user.last_name}
                      </p>

                      <p className="truncate text-xs font-medium text-gray-400">
                        {user.email}
                      </p>
                    </div>

                    <div className="hidden text-right sm:block">
                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        Account
                      </p>

                      <p className="mt-1 text-xs font-bold text-gray-700">
                        #{user.id}
                      </p>
                    </div>

                    <span className="text-gray-300">
                      →
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* SELECTED USER */}
          {selectedUser && (
            <section className="mt-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-950 text-sm font-black text-white">
                    {getInitials(
                      selectedUser.first_name,
                      selectedUser.last_name
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-black text-gray-950">
                      {selectedUser.first_name}{" "}
                      {selectedUser.last_name}
                    </p>

                    <p className="text-xs font-medium text-gray-400">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={clearSelectedUser}
                  className="self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-black text-gray-600 transition hover:border-gray-300 hover:bg-gray-50"
                >
                  Change user
                </button>
              </div>

              {loadingWallet ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-[140px] animate-pulse rounded-2xl border border-gray-200 bg-white"
                      />
                    )
                  )}
                </div>
              ) : wallet ? (
                <>
                  {/* BALANCES */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <BalanceCard
                      label="Available Balance"
                      value={wallet.available_balance}
                      description="Currently available"
                      primary
                    />

                    <BalanceCard
                      label="Main Balance"
                      value={wallet.main_balance}
                      description="Primary wallet"
                    />

                    <BalanceCard
                      label="Task Balance"
                      value={wallet.task_balance}
                      description="Task earnings"
                    />

                    <BalanceCard
                      label="Investment Balance"
                      value={wallet.investment_balance}
                      description="Investment funds"
                    />
                  </div>

                  {/* ADJUSTMENT */}
                  <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                        Manual adjustment
                      </p>

                      <h2 className="mt-2 text-lg font-black text-gray-950">
                        Adjust wallet
                      </h2>

                      <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
                        Every manual adjustment creates an
                        administrative transaction record.
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
                        <button
                          type="button"
                          onClick={() =>
                            setAdjustmentType("credit")
                          }
                          className={`rounded-lg px-4 py-2.5 text-xs font-black transition ${
                            adjustmentType === "credit"
                              ? "bg-white text-emerald-600 shadow-sm"
                              : "text-gray-500"
                          }`}
                        >
                          Credit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setAdjustmentType("debit")
                          }
                          className={`rounded-lg px-4 py-2.5 text-xs font-black transition ${
                            adjustmentType === "debit"
                              ? "bg-white text-red-600 shadow-sm"
                              : "text-gray-500"
                          }`}
                        >
                          Debit
                        </button>
                      </div>

                      <form
                        onSubmit={submitAdjustment}
                        className="mt-5 space-y-4"
                      >
                        <div>
                          <label className="mb-2 block text-xs font-black text-gray-700">
                            Balance type
                          </label>

                          <select
                            value={balanceType}
                            onChange={(event) =>
                              setBalanceType(
                                event.target.value
                              )
                            }
                            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-bold text-gray-900 outline-none focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                          >
                            <option value="MAIN">
                              Main Balance
                            </option>

                            <option value="TASK">
                              Task Balance
                            </option>

                            <option value="INVESTMENT">
                              Investment Balance
                            </option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-black text-gray-700">
                            Amount
                          </label>

                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={amount}
                            onChange={(event) =>
                              setAmount(
                                event.target.value
                              )
                            }
                            placeholder="0.00"
                            className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-bold text-gray-900 outline-none focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-black text-gray-700">
                            Reason
                          </label>

                          <textarea
                            value={reason}
                            onChange={(event) =>
                              setReason(
                                event.target.value
                              )
                            }
                            placeholder="Explain why this adjustment is being made..."
                            rows={4}
                            className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-900 outline-none focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className={`w-full rounded-xl px-5 py-3.5 text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            adjustmentType === "credit"
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {submitting
                            ? "Processing..."
                            : adjustmentType ===
                              "credit"
                            ? "Credit wallet"
                            : "Debit wallet"}
                        </button>
                      </form>
                    </div>

                    {/* WALLET SUMMARY */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                        Wallet overview
                      </p>

                      <h2 className="mt-2 text-lg font-black text-gray-950">
                        Account balances
                      </h2>

                      <div className="mt-6 space-y-3">
                        <WalletRow
                          label="Available balance"
                          value={
                            wallet.available_balance
                          }
                        />

                        <WalletRow
                          label="Main balance"
                          value={wallet.main_balance}
                        />

                        <WalletRow
                          label="Task balance"
                          value={wallet.task_balance}
                        />

                        <WalletRow
                          label="Investment balance"
                          value={
                            wallet.investment_balance
                          }
                        />
                      </div>

                      <div className="mt-6 rounded-2xl bg-gray-950 p-5 text-white">
                        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                          Wallet ID
                        </p>

                        <p className="mt-2 text-2xl font-black tracking-tight">
                          #{wallet.id}
                        </p>

                        <p className="mt-1 text-xs font-medium text-gray-400">
                          User ID #{wallet.user_id}
                        </p>
                      </div>

                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <p className="text-xs font-black text-amber-800">
                          Administrative control
                        </p>

                        <p className="mt-1 text-xs font-medium leading-5 text-amber-700">
                          Manual wallet changes should only
                          be performed when properly authorized.
                          The reason is recorded with the
                          transaction.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : null}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function BalanceCard({
  label,
  value,
  description,
  primary = false,
}: {
  label: string;
  value: number;
  description: string;
  primary?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${
        primary
          ? "border-[#635BFF]/20 bg-[#635BFF]"
          : "border-gray-200 bg-white"
      }`}
    >
      <p
        className={`text-[10px] font-black uppercase tracking-[0.14em] ${
          primary
            ? "text-white/60"
            : "text-gray-400"
        }`}
      >
        {label}
      </p>

      <p
        className={`mt-3 text-2xl font-black tracking-tight ${
          primary
            ? "text-white"
            : "text-gray-950"
        }`}
      >
        {formatMoney(value)}
      </p>

      <p
        className={`mt-1 text-xs font-medium ${
          primary
            ? "text-white/60"
            : "text-gray-400"
        }`}
      >
        {description}
      </p>
    </div>
  );
}

function WalletRow({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
      <span className="text-xs font-bold text-gray-500">
        {label}
      </span>

      <span className="text-sm font-black text-gray-950">
        {formatMoney(value)}
      </span>
    </div>
  );
}