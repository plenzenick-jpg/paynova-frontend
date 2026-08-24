"use client";

import Link from "next/link";
import {
  FormEvent,
  useCallback,
  useMemo,
  useState,
} from "react";

import { getToken } from "@/lib/auth";

/* ============================================================
   TYPES
============================================================ */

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

type BalanceType =
  | "MAIN"
  | "TASK"
  | "INVESTMENT";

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

function formatNumber(
  value: number | string | null | undefined,
) {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-NG").format(
    Number.isFinite(amount) ? amount : 0,
  );
}

function getInitials(
  firstName: string,
  lastName: string,
) {
  return (
    `${firstName?.charAt(0) || ""}${
      lastName?.charAt(0) || ""
    }`.toUpperCase() || "U"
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

function getBalanceLabel(
  balanceType: BalanceType,
) {
  switch (balanceType) {
    case "TASK":
      return "task";

    case "INVESTMENT":
      return "investment";

    default:
      return "main";
  }
}

async function getErrorMessage(
  response: Response,
  fallback: string,
) {
  const data = await response
    .json()
    .catch(() => null);

  if (
    typeof data?.detail ===
    "string"
  ) {
    return data.detail;
  }

  if (
    data?.detail &&
    typeof data.detail.message ===
      "string"
  ) {
    return data.detail.message;
  }

  if (
    typeof data?.message ===
    "string"
  ) {
    return data.message;
  }

  return fallback;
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
    | "red"
    | "blue"
    | "amber";
}) {
  const classes = {
    purple:
      "bg-violet-400/10 text-violet-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    red:
      "bg-red-400/10 text-red-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    amber:
      "bg-amber-400/10 text-amber-300",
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
   PAGE
============================================================ */

export default function AdminWalletsPage() {
  const [search, setSearch] =
    useState("");

  const [users, setUsers] =
    useState<User[]>([]);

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

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [adjustmentType, setAdjustmentType] =
    useState<AdjustmentType>("credit");

  const [balanceType, setBalanceType] =
    useState<BalanceType>("MAIN");

  const [amount, setAmount] =
    useState("");

  const [reason, setReason] =
    useState("");

  /* ==========================================================
     MESSAGE HELPERS
  ========================================================== */

  const clearMessages = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  function showError(message: string) {
    setSuccess("");
    setError(message);
  }

  /* ==========================================================
     SEARCH USERS
  ========================================================== */

  const searchUsers = useCallback(
    async () => {
      const searchValue =
        search.trim();

      if (!searchValue) {
        showError(
          "Enter a name or email address to search.",
        );

        setUsers([]);
        return;
      }

      try {
        setLoadingUsers(true);
        clearMessages();

        const token =
          getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found. Please sign in again.",
          );
        }

        const response =
          await fetch(
            `/api/admin/users?search=${encodeURIComponent(
              searchValue,
            )}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type":
                  "application/json",
              },
              cache: "no-store",
            },
          );

        if (!response.ok) {
          throw new Error(
            await getErrorMessage(
              response,
              "Unable to search users.",
            ),
          );
        }

        const data =
          (await response.json()) as unknown;

        const result =
          Array.isArray(data)
            ? (data as User[])
            : [];

        setUsers(result);

        if (result.length === 0) {
          showError(
            `No users found for "${searchValue}".`,
          );
        }
      } catch (err) {
        showError(
          err instanceof Error
            ? err.message
            : "Unable to search users.",
        );
      } finally {
        setLoadingUsers(false);
      }
    },
    [clearMessages, search],
  );

  /* ==========================================================
     LOAD WALLET
  ========================================================== */

  const loadWallet = useCallback(
    async (user: User) => {
      try {
        setSelectedUser(user);
        setWallet(null);
        setUsers([]);
        setLoadingWallet(true);
        clearMessages();

        const token =
          getToken();

        if (!token) {
          throw new Error(
            "Authentication session not found. Please sign in again.",
          );
        }

        const response =
          await fetch(
            `/api/admin/wallets/${user.id}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type":
                  "application/json",
              },
              cache: "no-store",
            },
          );

        if (!response.ok) {
          throw new Error(
            await getErrorMessage(
              response,
              "Unable to load this user's wallet.",
            ),
          );
        }

        const data =
          (await response.json()) as Wallet;

        setWallet(data);
      } catch (err) {
        showError(
          err instanceof Error
            ? err.message
            : "Unable to load wallet.",
        );
      } finally {
        setLoadingWallet(false);
      }
    },
    [clearMessages],
  );

  /* ==========================================================
     SELECTED BALANCE
  ========================================================== */

  const selectedBalance =
    useMemo(() => {
      if (!wallet) {
        return 0;
      }

      switch (balanceType) {
        case "TASK":
          return Number(
            wallet.task_balance ??
              0,
          );

        case "INVESTMENT":
          return Number(
            wallet.investment_balance ??
              0,
          );

        case "MAIN":
        default:
          return Number(
            wallet.main_balance ??
              0,
          );
      }
    }, [balanceType, wallet]);

  /* ==========================================================
     SUBMIT ADJUSTMENT
  ========================================================== */

  async function submitAdjustment(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!selectedUser || !wallet) {
      showError(
        "Select a valid user wallet first.",
      );
      return;
    }

    const numericAmount =
      Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(
        numericAmount,
      ) ||
      numericAmount <= 0
    ) {
      showError(
        "Enter a valid amount greater than ₦0.00.",
      );
      return;
    }

    if (!reason.trim()) {
      showError(
        "A reason is required for every manual adjustment.",
      );
      return;
    }

    if (
      reason.trim().length < 5
    ) {
      showError(
        "Please provide a more descriptive reason.",
      );
      return;
    }

    if (
      adjustmentType ===
      "debit"
    ) {
      if (
        numericAmount >
        selectedBalance
      ) {
        showError(
          `Insufficient ${getBalanceLabel(
            balanceType,
          )} balance for this debit.`,
        );
        return;
      }
    }

    const actionText =
      adjustmentType ===
      "credit"
        ? "Credit"
        : "Debit";

    const confirmed =
      window.confirm(
        `${actionText} ${formatMoney(
          numericAmount,
        )} to ${
          selectedUser.first_name
        } ${
          selectedUser.last_name
        }'s ${getBalanceLabel(
          balanceType,
        )} balance?\n\nReason: ${reason.trim()}`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setSubmitting(true);
      clearMessages();

      const token =
        getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found. Please sign in again.",
        );
      }

      const response =
        await fetch(
          `/api/admin/wallets/${selectedUser.id}/${adjustmentType}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              amount:
                numericAmount,
              balance_type:
                balanceType,
              reason:
                reason.trim(),
            }),
          },
        );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            `Unable to ${adjustmentType} wallet.`,
          ),
        );
      }

      const updatedWallet =
        (await response.json()) as Wallet;

      setWallet(
        updatedWallet,
      );

      setAmount("");
      setReason("");

      setSuccess(
        `${actionText} of ${formatMoney(
          numericAmount,
        )} completed successfully for ${
          selectedUser.first_name
        } ${
          selectedUser.last_name
        }.`,
      );
    } catch (err) {
      showError(
        err instanceof Error
          ? err.message
          : `Unable to ${adjustmentType} wallet.`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* ==========================================================
     CLEAR USER
  ========================================================== */

  function clearSelectedUser() {
    setSelectedUser(null);
    setWallet(null);
    setUsers([]);
    setSearch("");
    setAmount("");
    setReason("");
    setAdjustmentType(
      "credit",
    );
    setBalanceType("MAIN");
    clearMessages();
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ========================================================
          AMBIENT BACKGROUND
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
            backgroundSize:
              "40px 40px",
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
                  ₦
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="text-[10px] font-bold text-white/25">
                    Financial control
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    Admin wallets
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1.5 text-[9px] font-black text-emerald-300">
                    Controlled access
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Wallet control.
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
                  Search for a user, inspect their wallet
                  balances, and perform controlled manual
                  credits or debits with a recorded reason.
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

              <Link
                href="/admin/users"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Users
              </Link>
            </div>
          </div>
        </header>

        {/* ========================================================
            ALERTS
        ======================================================== */}

        {error && (
          <div className="mb-6 rounded-[22px] border border-red-400/20 bg-red-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <IconBox tone="red">
                !
              </IconBox>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-300">
                  Action unavailable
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

        {success && (
          <div className="mb-6 rounded-[22px] border border-emerald-400/20 bg-emerald-500/[0.07] p-4">
            <div className="flex items-start gap-3">
              <IconBox tone="green">
                ✓
              </IconBox>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-emerald-300">
                  Wallet updated
                </p>

                <p className="mt-1 break-words text-[11px] leading-5 text-emerald-200/55">
                  {success}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSuccess("")
                }
                className="text-lg font-bold text-emerald-300/50 transition hover:text-emerald-300"
                aria-label="Dismiss success"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            LOOKUP
        ======================================================== */}

        {!selectedUser && (
          <section className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] shadow-[0_20px_70px_rgba(0,0,0,0.08)]">
            <div className="p-5 sm:p-6 lg:p-7">
              <div className="flex items-start gap-3">
                <IconBox>
                  U
                </IconBox>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                    User lookup
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    Find a user wallet
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-white/30">
                    Search by first name, last name, or email
                    address.
                  </p>
                </div>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void searchUsers();
                }}
                className="mt-6 flex flex-col gap-3 sm:flex-row"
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
                    autoComplete="off"
                    className="h-12 w-full rounded-xl border border-white/10 bg-black/15 pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-black/20 focus:ring-4 focus:ring-violet-500/10"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    loadingUsers
                  }
                  className="h-12 rounded-xl bg-violet-500 px-6 text-sm font-black text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loadingUsers
                    ? "Searching..."
                    : "Search users"}
                </button>
              </form>
            </div>

            {users.length > 0 && (
              <div className="border-t border-white/[0.07]">
                <div className="flex items-center justify-between px-5 py-4 sm:px-6">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/25">
                      Search results
                    </p>

                    <p className="mt-1 text-xs font-black text-white/65">
                      {users.length}{" "}
                      {users.length ===
                      1
                        ? "user"
                        : "users"}{" "}
                      found
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setUsers([]);
                      setSearch("");
                    }}
                    className="text-[10px] font-black text-white/25 transition hover:text-white/70"
                  >
                    Clear
                  </button>
                </div>

                <div>
                  {users.map(
                    (user) => (
                      <UserSearchResult
                        key={
                          user.id
                        }
                        user={
                          user
                        }
                        onSelect={() =>
                          void loadWallet(
                            user,
                          )
                        }
                      />
                    ),
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ========================================================
            SELECTED USER
        ======================================================== */}

        {selectedUser && (
          <section>
            {/* USER HEADER */}

            <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
              <div className="relative p-5 sm:p-6 lg:p-7">
                <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet-500/[0.06] blur-3xl" />

                <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                      {getInitials(
                        selectedUser.first_name,
                        selectedUser.last_name,
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-xl font-black tracking-tight">
                          {
                            selectedUser.first_name
                          }{" "}
                          {
                            selectedUser.last_name
                          }
                        </p>

                        <span
                          className={
                            selectedUser.is_active
                              ? "rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-emerald-300"
                              : "rounded-full border border-red-400/20 bg-red-400/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-red-300"
                          }
                        >
                          {selectedUser.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-1 truncate text-xs text-white/30">
                        {selectedUser.email}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/25">
                          User #
                          {
                            selectedUser.id
                          }
                        </span>

                        <span className="rounded-full border border-violet-400/15 bg-violet-400/[0.06] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-violet-300/70">
                          {formatRole(
                            selectedUser.role,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Link
                      href={`/admin/users/${selectedUser.id}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-5 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
                    >
                      User details
                      <span className="ml-2">
                        →
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={
                        clearSelectedUser
                      }
                      className="min-h-11 rounded-xl border border-white/10 bg-white/[0.025] px-5 text-xs font-black text-white/40 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      Change user
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* LOADING */}

            {loadingWallet ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({
                  length: 4,
                }).map(
                  (_, index) => (
                    <BalanceSkeleton
                      key={
                        index
                      }
                    />
                  ),
                )}
              </div>
            ) : wallet ? (
              <>
                {/* ==================================================
                    BALANCE OVERVIEW
                ================================================== */}

                <section className="mt-6">
                  <div className="mb-4">
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      Wallet overview
                    </p>

                    <h2 className="mt-1 text-xl font-black">
                      Account balances
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-white/30">
                      Current balances associated with this user's
                      wallet.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <BalanceCard
                      label="Available balance"
                      value={
                        wallet.available_balance
                      }
                      description="Currently available"
                      tone="purple"
                      primary
                    />

                    <BalanceCard
                      label="Main balance"
                      value={
                        wallet.main_balance
                      }
                      description="Primary wallet"
                      tone="green"
                    />

                    <BalanceCard
                      label="Task balance"
                      value={
                        wallet.task_balance
                      }
                      description="Task earnings"
                      tone="purple"
                    />

                    <BalanceCard
                      label="Investment balance"
                      value={
                        wallet.investment_balance
                      }
                      description="Investment funds"
                      tone="blue"
                    />
                  </div>
                </section>

                {/* ==================================================
                    MANAGEMENT
                ================================================== */}

                <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.05fr]">
                  {/* ADJUSTMENT */}

                  <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
                    <div className="border-b border-white/[0.07] p-5 sm:p-6">
                      <div className="flex items-start gap-3">
                        <IconBox
                          tone={
                            adjustmentType ===
                            "credit"
                              ? "green"
                              : "red"
                          }
                        >
                          {adjustmentType ===
                          "credit"
                            ? "+"
                            : "−"}
                        </IconBox>

                        <div>
                          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                            Manual adjustment
                          </p>

                          <h2 className="mt-1 text-lg font-black">
                            Adjust wallet
                          </h2>

                          <p className="mt-1 text-xs leading-5 text-white/30">
                            All manual adjustments require a valid
                            reason and administrator authorization.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div>
                        <p className="mb-2 text-xs font-black text-white/65">
                          Adjustment type
                        </p>

                        <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/15 p-1">
                          <button
                            type="button"
                            onClick={() =>
                              setAdjustmentType(
                                "credit",
                              )
                            }
                            disabled={
                              submitting
                            }
                            className={[
                              "rounded-lg px-4 py-2.5 text-xs font-black transition",
                              adjustmentType ===
                              "credit"
                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                                : "text-white/35 hover:text-white/65",
                            ].join(
                              " ",
                            )}
                          >
                            Credit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setAdjustmentType(
                                "debit",
                              )
                            }
                            disabled={
                              submitting
                            }
                            className={[
                              "rounded-lg px-4 py-2.5 text-xs font-black transition",
                              adjustmentType ===
                              "debit"
                                ? "bg-red-500 text-white shadow-lg shadow-red-500/10"
                                : "text-white/35 hover:text-white/65",
                            ].join(
                              " ",
                            )}
                          >
                            Debit
                          </button>
                        </div>
                      </div>

                      <form
                        onSubmit={
                          submitAdjustment
                        }
                        className="mt-5 space-y-4"
                      >
                        <div>
                          <label
                            htmlFor="balance-type"
                            className="mb-2 block text-xs font-black text-white/65"
                          >
                            Balance type
                          </label>

                          <select
                            id="balance-type"
                            value={
                              balanceType
                            }
                            disabled={
                              submitting
                            }
                            onChange={(
                              event,
                            ) =>
                              setBalanceType(
                                event
                                  .target
                                  .value as BalanceType,
                              )
                            }
                            className="h-12 w-full rounded-xl border border-white/10 bg-[#0b0f0e] px-4 text-sm font-bold text-white outline-none transition focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option
                              value="MAIN"
                              className="bg-[#111514] text-white"
                            >
                              Main Balance
                            </option>

                            <option
                              value="TASK"
                              className="bg-[#111514] text-white"
                            >
                              Task Balance
                            </option>

                            <option
                              value="INVESTMENT"
                              className="bg-[#111514] text-white"
                            >
                              Investment Balance
                            </option>
                          </select>
                        </div>

                        <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[9px] font-black uppercase tracking-[0.13em] text-white/25">
                              Current{" "}
                              {getBalanceLabel(
                                balanceType,
                              )}{" "}
                              balance
                            </span>

                            <span className="text-sm font-black text-white/70">
                              {formatMoney(
                                selectedBalance,
                              )}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="wallet-amount"
                            className="mb-2 block text-xs font-black text-white/65"
                          >
                            Amount
                          </label>

                          <div className="relative">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-white/25">
                              ₦
                            </span>

                            <input
                              id="wallet-amount"
                              type="number"
                              min="0.01"
                              step="0.01"
                              inputMode="decimal"
                              value={
                                amount
                              }
                              disabled={
                                submitting
                              }
                              onChange={(
                                event,
                              ) =>
                                setAmount(
                                  event
                                    .target
                                    .value,
                                )
                              }
                              placeholder="0.00"
                              className="h-12 w-full rounded-xl border border-white/10 bg-[#0b0f0e] pl-9 pr-4 text-sm font-bold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <label
                              htmlFor="wallet-reason"
                              className="text-xs font-black text-white/65"
                            >
                              Reason
                            </label>

                            <span className="text-[9px] font-bold text-white/20">
                              {
                                reason.length
                              }
                              /500
                            </span>
                          </div>

                          <textarea
                            id="wallet-reason"
                            value={
                              reason
                            }
                            disabled={
                              submitting
                            }
                            onChange={(
                              event,
                            ) =>
                              setReason(
                                event
                                  .target
                                  .value,
                              )
                            }
                            placeholder="Explain why this wallet adjustment is being made..."
                            rows={4}
                            maxLength={
                              500
                            }
                            className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0f0e] px-4 py-3 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={
                            submitting ||
                            !selectedUser ||
                            !wallet
                          }
                          className={[
                            "min-h-12 w-full rounded-xl text-sm font-black text-white transition disabled:cursor-not-allowed disabled:opacity-40",
                            adjustmentType ===
                            "credit"
                              ? "bg-emerald-500 shadow-lg shadow-emerald-500/10 hover:bg-emerald-400"
                              : "bg-red-500 shadow-lg shadow-red-500/10 hover:bg-red-400",
                          ].join(
                            " ",
                          )}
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
                  </div>

                  {/* WALLET DETAILS */}

                  <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
                    <div className="border-b border-white/[0.07] p-5 sm:p-6">
                      <div className="flex items-start gap-3">
                        <IconBox tone="purple">
                          ₦
                        </IconBox>

                        <div>
                          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                            Wallet details
                          </p>

                          <h2 className="mt-1 text-lg font-black">
                            Balance breakdown
                          </h2>

                          <p className="mt-1 text-xs leading-5 text-white/30">
                            Full balance distribution for this
                            account.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="space-y-2">
                        <WalletRow
                          label="Available balance"
                          value={
                            wallet.available_balance
                          }
                          accent
                        />

                        <WalletRow
                          label="Main balance"
                          value={
                            wallet.main_balance
                          }
                          tone="green"
                        />

                        <WalletRow
                          label="Task balance"
                          value={
                            wallet.task_balance
                          }
                          tone="purple"
                        />

                        <WalletRow
                          label="Investment balance"
                          value={
                            wallet.investment_balance
                          }
                          tone="blue"
                        />
                      </div>

                      <div className="mt-5 overflow-hidden rounded-[22px] border border-white/[0.07] bg-gradient-to-br from-[#111720] to-[#090c11] p-5">
                        <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
                          Wallet identity
                        </p>

                        <p className="mt-2 text-2xl font-black tracking-[-0.04em]">
                          #{wallet.id}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/25">
                            Wallet ID
                          </span>

                          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-white/25">
                            User #
                            {
                              wallet.user_id
                            }
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 rounded-2xl border border-amber-400/15 bg-amber-400/[0.05] p-4">
                        <div className="flex items-start gap-3">
                          <IconBox tone="amber">
                            !
                          </IconBox>

                          <div>
                            <p className="text-xs font-black text-amber-300">
                              Administrative control
                            </p>

                            <p className="mt-1 text-[10px] font-medium leading-5 text-amber-200/40">
                              Manual wallet changes should only be
                              performed when properly authorized.
                              Every adjustment should have a clear
                              reason and remain auditable.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            ) : (
              <div className="mt-5 rounded-[28px] border border-dashed border-white/10 bg-white/[0.025] p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-xl font-black text-white/25">
                  ₦
                </div>

                <h3 className="mt-4 text-sm font-black text-white/75">
                  Wallet unavailable
                </h3>

                <p className="mx-auto mt-1 max-w-md text-xs font-medium leading-5 text-white/30">
                  This user does not currently have a wallet
                  available for management.
                </p>
              </div>
            )}
          </section>
        )}

        {/* ========================================================
            FOOTER
        ======================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Secure wallet control center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/users"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Users
            </Link>

            <Link
              href="/admin"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Admin dashboard
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

/* ============================================================
   BALANCE CARD
============================================================ */

function BalanceCard({
  label,
  value,
  description,
  tone = "neutral",
  primary = false,
}: {
  label: string;
  value: number;
  description: string;
  tone?:
    | "neutral"
    | "green"
    | "purple"
    | "blue";
  primary?: boolean;
}) {
  const effectiveTone =
    primary
      ? "purple"
      : tone;

  const styles = {
    neutral: {
      wrapper:
        "border-white/10 bg-white/[0.035]",
      label:
        "text-white/30",
      value:
        "text-white",
      description:
        "text-white/25",
      icon:
        "bg-white/[0.06] text-white/50",
    },

    green: {
      wrapper:
        "border-emerald-400/15 bg-emerald-400/[0.045]",
      label:
        "text-emerald-300/60",
      value:
        "text-emerald-200",
      description:
        "text-emerald-200/35",
      icon:
        "bg-emerald-400/10 text-emerald-300",
    },

    purple: {
      wrapper:
        "border-violet-400/20 bg-violet-400/[0.055]",
      label:
        "text-violet-300/70",
      value:
        "text-white",
      description:
        "text-violet-200/35",
      icon:
        "bg-violet-400/10 text-violet-300",
    },

    blue: {
      wrapper:
        "border-blue-400/15 bg-blue-400/[0.045]",
      label:
        "text-blue-300/60",
      value:
        "text-blue-100",
      description:
        "text-blue-100/35",
      icon:
        "bg-blue-400/10 text-blue-300",
    },
  };

  const style =
    styles[effectiveTone];

  return (
    <div
      className={[
        "relative overflow-hidden rounded-[24px] border p-5 shadow-[0_15px_45px_rgba(0,0,0,0.08)] transition duration-200 hover:-translate-y-0.5",
        style.wrapper,
      ].join(" ")}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/[0.02] blur-2xl" />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p
              className={[
                "text-[9px] font-black uppercase tracking-[0.16em]",
                style.label,
              ].join(" ")}
            >
              {label}
            </p>

            <p
              className={[
                "mt-3 break-words text-xl font-black tracking-[-0.04em] sm:text-2xl",
                style.value,
              ].join(" ")}
            >
              {formatMoney(value)}
            </p>

            <p
              className={[
                "mt-1 text-[10px] font-medium leading-5",
                style.description,
              ].join(" ")}
            >
              {description}
            </p>
          </div>

          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${style.icon}`}
          >
            {primary
              ? "₦"
              : tone ===
                "green"
              ? "+"
              : tone ===
                "blue"
              ? "↗"
              : "✓"}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   WALLET ROW
============================================================ */

function WalletRow({
  label,
  value,
  accent = false,
  tone = "neutral",
}: {
  label: string;
  value: number;
  accent?: boolean;
  tone?:
    | "neutral"
    | "green"
    | "purple"
    | "blue";
}) {
  const styles = {
    neutral: {
      wrapper:
        "border-white/[0.06] bg-white/[0.025]",
      label:
        "text-white/35",
      value:
        "text-white/75",
    },

    green: {
      wrapper:
        "border-emerald-400/10 bg-emerald-400/[0.04]",
      label:
        "text-emerald-300/55",
      value:
        "text-emerald-200",
    },

    purple: {
      wrapper:
        "border-violet-400/10 bg-violet-400/[0.04]",
      label:
        "text-violet-300/55",
      value:
        "text-violet-200",
    },

    blue: {
      wrapper:
        "border-blue-400/10 bg-blue-400/[0.04]",
      label:
        "text-blue-300/55",
      value:
        "text-blue-200",
    },
  };

  const effectiveTone =
    accent
      ? "purple"
      : tone;

  const style =
    styles[effectiveTone];

  return (
    <div
      className={[
        "flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5",
        style.wrapper,
      ].join(" ")}
    >
      <span
        className={[
          "text-xs font-bold",
          style.label,
        ].join(" ")}
      >
        {label}
      </span>

      <span
        className={[
          "text-right text-sm font-black",
          style.value,
        ].join(" ")}
      >
        {formatMoney(value)}
      </span>
    </div>
  );
}

/* ============================================================
   USER SEARCH RESULT
============================================================ */

function UserSearchResult({
  user,
  onSelect,
}: {
  user: User;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex w-full items-center gap-4 border-b border-white/[0.06] p-4 text-left transition last:border-b-0 hover:bg-white/[0.025]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-black text-white shadow-lg shadow-violet-500/10">
        {getInitials(
          user.first_name,
          user.last_name,
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-black text-white/80">
            {user.first_name}{" "}
            {user.last_name}
          </p>

          {!user.is_active && (
            <span className="rounded-full border border-red-400/15 bg-red-400/10 px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-red-300">
              Inactive
            </span>
          )}
        </div>

        <p className="mt-0.5 truncate text-xs font-medium text-white/25">
          {user.email}
        </p>

        <div className="mt-1 flex flex-wrap gap-2">
          <span className="text-[9px] font-black uppercase tracking-wider text-white/15">
            User #{user.id}
          </span>

          <span className="text-[9px] font-black uppercase tracking-wider text-violet-300/50">
            {formatRole(
              user.role,
            )}
          </span>
        </div>
      </div>

      <span className="text-lg font-bold text-white/15 transition group-hover:translate-x-0.5 group-hover:text-violet-300">
        →
      </span>
    </button>
  );
}

/* ============================================================
   BALANCE SKELETON
============================================================ */

function BalanceSkeleton() {
  return (
    <div className="h-[140px] animate-pulse rounded-[24px] border border-white/10 bg-white/[0.035]" />
  );
}