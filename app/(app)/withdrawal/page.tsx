"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import AuthGuard from "@/components/auth/AuthGuard";

import {
  createWithdrawal,
  createWithdrawalAccount,
  getWallet,
  getWithdrawalAccount,
  getMyWithdrawals,
  updateWithdrawalAccount,
  Withdrawal,
  WithdrawalAccount,
  Wallet,
} from "@/lib/api";

type BalanceType =
  | "MAIN"
  | "TASK"
  | "INVESTMENT";

export default function WithdrawalPage() {
  return (
    <AuthGuard>
      <WithdrawalContent />
    </AuthGuard>
  );
}

function WithdrawalContent() {
  const [wallet, setWallet] =
    useState<Wallet | null>(null);

  const [account, setAccount] =
    useState<WithdrawalAccount | null>(null);

  const [withdrawals, setWithdrawals] =
    useState<Withdrawal[]>([]);

  const [amount, setAmount] = useState("");

  const [balanceType, setBalanceType] =
    useState<BalanceType>("MAIN");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showAccountForm, setShowAccountForm] =
    useState(false);

  const [accountName, setAccountName] =
    useState("");

  const [accountNumber, setAccountNumber] =
    useState("");

  const [bankName, setBankName] =
    useState("");

  const [bankCode, setBankCode] =
    useState("");

  const [savingAccount, setSavingAccount] =
    useState(false);

  const selectedBalance = useMemo(() => {
    if (!wallet) {
      return 0;
    }

    if (balanceType === "TASK") {
      return Number(wallet.task_balance ?? 0);
    }

    if (balanceType === "INVESTMENT") {
      return Number(
        wallet.investment_balance ?? 0,
      );
    }

    return Number(wallet.main_balance ?? 0);
  }, [wallet, balanceType]);

  useEffect(() => {
    loadWithdrawalData();
  }, []);

  async function loadWithdrawalData() {
    try {
      setLoading(true);
      setError("");

      const [
        walletData,
        withdrawalAccount,
        withdrawalHistory,
      ] = await Promise.all([
        getWallet(),
        getWithdrawalAccount(),
        getMyWithdrawals(),
      ]);

      setWallet(walletData);
      setAccount(withdrawalAccount);
      setWithdrawals(withdrawalHistory);

      if (withdrawalAccount) {
        populateAccountForm(withdrawalAccount);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load withdrawal information.",
      );
    } finally {
      setLoading(false);
    }
  }

  function populateAccountForm(
    withdrawalAccount: WithdrawalAccount,
  ) {
    setAccountName(
      withdrawalAccount.account_name,
    );

    setAccountNumber(
      withdrawalAccount.account_number,
    );

    setBankName(
      withdrawalAccount.bank_name,
    );

    setBankCode(
      withdrawalAccount.bank_code || "",
    );
  }

  async function handleSaveAccount(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !accountName.trim() ||
      !accountNumber.trim() ||
      !bankName.trim()
    ) {
      setError(
        "Please complete all required bank account fields.",
      );
      return;
    }

    try {
      setSavingAccount(true);

      const data = {
        account_name: accountName.trim(),
        account_number: accountNumber.trim(),
        bank_name: bankName.trim(),
        bank_code: bankCode.trim() || undefined,
      };

      let savedAccount: WithdrawalAccount;

      if (account) {
        savedAccount =
          await updateWithdrawalAccount(data);
      } else {
        savedAccount =
          await createWithdrawalAccount(data);
      }

      setAccount(savedAccount);

      populateAccountForm(savedAccount);

      setShowAccountForm(false);

      setSuccess(
        account
          ? "Your withdrawal account has been updated. It must be verified again before use."
          : "Your withdrawal account has been saved successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your withdrawal account.",
      );
    } finally {
      setSavingAccount(false);
    }
  }

  async function handleWithdrawal(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!account) {
      setError(
        "Add a withdrawal account before requesting a withdrawal.",
      );
      setShowAccountForm(true);
      return;
    }

    if (!account.is_active) {
      setError(
        "Your withdrawal account is currently inactive.",
      );
      return;
    }

    if (!account.is_verified) {
      setError(
        "Your withdrawal account must be verified before you can withdraw.",
      );
      return;
    }

    const numericAmount = Number(amount);

    if (!amount.trim()) {
      setError(
        "Enter the amount you want to withdraw.",
      );
      return;
    }

    if (!Number.isFinite(numericAmount)) {
      setError("Enter a valid withdrawal amount.");
      return;
    }

    if (numericAmount <= 0) {
      setError(
        "Withdrawal amount must be greater than ₦0.",
      );
      return;
    }

    if (numericAmount > selectedBalance) {
      setError(
        `Insufficient ${formatBalanceType(
          balanceType,
        ).toLowerCase()} balance.`,
      );
      return;
    }

    try {
      setSubmitting(true);

      const withdrawal =
        await createWithdrawal(
          numericAmount,
          balanceType,
        );

      setWithdrawals((current) => [
        withdrawal,
        ...current,
      ]);

      setAmount("");

      setSuccess(
        "Withdrawal request submitted successfully. It is now awaiting review.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your withdrawal.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0a1020]">
      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 lg:py-10">
        {/* HEADER */}

        <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 transition hover:text-[#635BFF]"
            >
              <span>←</span>
              Dashboard
            </Link>

            <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-[#635BFF]">
              Wallet
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
              Withdraw funds
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
              Withdraw available funds to your saved
              bank account and track every request from
              one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/deposit"
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-black text-gray-700 transition hover:border-[#635BFF]/20 hover:text-[#635BFF]"
            >
              Deposit
            </Link>

            <Link
              href="/transactions"
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-black text-gray-700 transition hover:border-[#635BFF]/20 hover:text-[#635BFF]"
            >
              Transactions
            </Link>
          </div>
        </section>

        {/* FEEDBACK */}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium leading-6 text-emerald-700"
          >
            {success}
          </div>
        )}

        {/* BALANCES */}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <BalanceSourceCard
            title="Main balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    Number(
                      wallet?.main_balance ?? 0,
                    ),
                  )
            }
            active={balanceType === "MAIN"}
            onClick={() =>
              setBalanceType("MAIN")
            }
          />

          <BalanceSourceCard
            title="Task balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    Number(
                      wallet?.task_balance ?? 0,
                    ),
                  )
            }
            active={balanceType === "TASK"}
            onClick={() =>
              setBalanceType("TASK")
            }
          />

          <BalanceSourceCard
            title="Investment balance"
            value={
              loading
                ? "Loading..."
                : formatNaira(
                    Number(
                      wallet?.investment_balance ??
                        0,
                    ),
                  )
            }
            active={
              balanceType === "INVESTMENT"
            }
            onClick={() =>
              setBalanceType("INVESTMENT")
            }
          />
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          {/* WITHDRAWAL FORM */}

          <section className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                  Withdrawal request
                </p>

                <h2 className="mt-2 text-xl font-black">
                  Choose amount
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-400">
                  Funds will be deducted according to
                  the withdrawal status and your backend
                  processing rules.
                </p>
              </div>

              <div className="hidden h-11 w-11 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-lg font-black text-[#635BFF] sm:flex">
                ₦
              </div>
            </div>

            <form
              onSubmit={handleWithdrawal}
              className="mt-7"
            >
              <div className="flex items-center justify-between">
                <label
                  htmlFor="withdrawal-amount"
                  className="text-xs font-black uppercase tracking-[0.12em] text-gray-500"
                >
                  Amount
                </label>

                <span className="text-xs font-bold text-gray-400">
                  Available:{" "}
                  {formatNaira(selectedBalance)}
                </span>
              </div>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-gray-400">
                  ₦
                </span>

                <input
                  id="withdrawal-amount"
                  type="number"
                  min="1"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) =>
                    setAmount(event.target.value)
                  }
                  disabled={submitting}
                  className="h-14 w-full rounded-2xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-lg font-black outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Selected balance:{" "}
                <span className="font-bold text-gray-600">
                  {formatBalanceType(
                    balanceType,
                  )}
                </span>
              </p>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loading ||
                  !account?.is_verified ||
                  !account?.is_active
                }
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gray-950 text-sm font-black text-white shadow-lg shadow-gray-950/10 transition hover:-translate-y-0.5 hover:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Submitting withdrawal...
                  </>
                ) : (
                  <>
                    Request withdrawal
                    <span>→</span>
                  </>
                )}
              </button>
            </form>

            {!account && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs font-black text-amber-800">
                  Withdrawal account required
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Add your bank account details before
                  requesting a withdrawal.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowAccountForm(true)
                  }
                  className="mt-3 text-xs font-black text-amber-800 underline underline-offset-2"
                >
                  Add account
                </button>
              </div>
            )}

            {account &&
              !account.is_verified && (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-black text-amber-800">
                    Account verification required
                  </p>

                  <p className="mt-1 text-xs leading-5 text-amber-700">
                    Your withdrawal account has not been
                    verified yet. Withdrawal requests are
                    disabled until verification is complete.
                  </p>
                </div>
              )}
          </section>

          {/* WITHDRAWAL ACCOUNT */}

          <section className="rounded-[28px] bg-gray-950 p-6 text-white shadow-xl shadow-gray-950/10 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/35">
                  Withdrawal account
                </p>

                <h2 className="mt-2 text-xl font-black">
                  Bank details
                </h2>
              </div>

              <AccountStatus
                account={account}
              />
            </div>

            {loading ? (
              <AccountSkeleton />
            ) : account ? (
              <div className="mt-7 space-y-3">
                <DarkDetail
                  label="Account name"
                  value={account.account_name}
                />

                <DarkDetail
                  label="Bank"
                  value={account.bank_name}
                />

                <DarkDetail
                  label="Account number"
                  value={maskAccountNumber(
                    account.account_number,
                  )}
                  highlight
                />

                {account.bank_code && (
                  <DarkDetail
                    label="Bank code"
                    value={account.bank_code}
                  />
                )}

                <button
                  type="button"
                  onClick={() => {
                    populateAccountForm(account);
                    setShowAccountForm(true);
                  }}
                  className="mt-3 w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-xs font-black text-white transition hover:bg-white/10"
                >
                  Edit bank account
                </button>
              </div>
            ) : (
              <div className="mt-7">
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-lg">
                    🏦
                  </div>

                  <p className="mt-4 text-sm font-black">
                    No withdrawal account
                  </p>

                  <p className="mt-1 text-xs leading-5 text-white/40">
                    Add a bank account so PayNova knows
                    where to send approved withdrawals.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setShowAccountForm(true)
                    }
                    className="mt-5 rounded-xl bg-white px-4 py-3 text-xs font-black text-gray-950 transition hover:bg-gray-100"
                  >
                    Add bank account
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* ACCOUNT FORM */}

        {showAccountForm && (
          <section className="mt-5 rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                  Bank account
                </p>

                <h2 className="mt-2 text-xl font-black">
                  {account
                    ? "Update withdrawal account"
                    : "Add withdrawal account"}
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-400">
                  Enter the bank details that should receive
                  your approved withdrawals.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowAccountForm(false)
                }
                className="rounded-xl px-3 py-2 text-xs font-black text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleSaveAccount}
              className="mt-7 grid gap-4 sm:grid-cols-2"
            >
              <FormField
                label="Account name"
                value={accountName}
                onChange={setAccountName}
                placeholder="Account holder name"
                disabled={savingAccount}
              />

              <FormField
                label="Account number"
                value={accountNumber}
                onChange={setAccountNumber}
                placeholder="Bank account number"
                inputMode="numeric"
                disabled={savingAccount}
              />

              <FormField
                label="Bank name"
                value={bankName}
                onChange={setBankName}
                placeholder="Bank name"
                disabled={savingAccount}
              />

              <FormField
                label="Bank code"
                value={bankCode}
                onChange={setBankCode}
                placeholder="Optional"
                disabled={savingAccount}
              />

              <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setShowAccountForm(false)
                  }
                  disabled={savingAccount}
                  className="rounded-2xl border border-gray-200 px-6 py-3 text-xs font-black text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingAccount}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#635BFF] px-6 py-3 text-xs font-black text-white shadow-lg shadow-[#635BFF]/20 transition hover:bg-[#554de8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingAccount ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    "Save account"
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* HISTORY */}

        <section className="mt-8 rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                History
              </p>

              <h2 className="mt-2 text-xl font-black">
                Recent withdrawals
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Track your withdrawal requests and their
                current status.
              </p>
            </div>

            <Link
              href="/transactions"
              className="hidden text-xs font-black text-[#635BFF] sm:block"
            >
              Transactions →
            </Link>
          </div>

          <div className="mt-6">
            {loading ? (
              <WithdrawalHistorySkeleton />
            ) : withdrawals.length === 0 ? (
              <EmptyWithdrawals />
            ) : (
              <div className="space-y-3">
                {withdrawals
                  .slice(0, 8)
                  .map((withdrawal) => (
                    <WithdrawalRow
                      key={withdrawal.id}
                      withdrawal={withdrawal}
                    />
                  ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

/* ============================================================
   BALANCE CARD
============================================================ */

function BalanceSourceCard({
  title,
  value,
  active,
  onClick,
}: {
  title: string;
  value: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[22px] border p-5 text-left transition ${
        active
          ? "border-[#635BFF]/25 bg-[#635BFF]/5 shadow-sm"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {title}
        </p>

        <span
          className={`h-2.5 w-2.5 rounded-full ${
            active
              ? "bg-[#635BFF] shadow-[0_0_10px_rgba(99,91,255,.6)]"
              : "bg-gray-200"
          }`}
        />
      </div>

      <p className="mt-3 text-2xl font-black tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-gray-400">
        {active
          ? "Selected for withdrawal"
          : "Click to select"}
      </p>
    </button>
  );
}

/* ============================================================
   DARK DETAIL
============================================================ */

function DarkDetail({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight
          ? "border-[#635BFF]/30 bg-[#635BFF]/10"
          : "border-white/10 bg-white/[0.05]"
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/35">
        {label}
      </p>

      <p className="mt-1 break-all text-sm font-black text-white/85">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   ACCOUNT STATUS
============================================================ */

function AccountStatus({
  account,
}: {
  account: WithdrawalAccount | null;
}) {
  if (!account) {
    return (
      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-white/40">
        Not added
      </span>
    );
  }

  if (!account.is_active) {
    return (
      <span className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-red-300">
        Inactive
      </span>
    );
  }

  if (!account.is_verified) {
    return (
      <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-amber-300">
        Pending
      </span>
    );
  }

  return (
    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-emerald-300">
      Verified
    </span>
  );
}

/* ============================================================
   FORM FIELD
============================================================ */

function FormField({
  label,
  value,
  onChange,
  placeholder,
  inputMode,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  inputMode?: "numeric" | "text";
  disabled?: boolean;
}) {
  return (
    <label>
      <span className="text-xs font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </span>

      <input
        type="text"
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        inputMode={inputMode}
        disabled={disabled}
        className="mt-2 h-13 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 text-sm font-semibold outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </label>
  );
}

/* ============================================================
   WITHDRAWAL ROW
============================================================ */

function WithdrawalRow({
  withdrawal,
}: {
  withdrawal: Withdrawal;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-[#635BFF] shadow-sm">
          ₦
        </div>

        <div className="min-w-0">
          <p className="text-sm font-black text-gray-900">
            {formatNaira(
              Number(withdrawal.amount),
            )}
          </p>

          <p className="mt-1 truncate text-xs text-gray-400">
            {withdrawal.reference}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span className="text-xs font-bold uppercase text-gray-400">
          {formatBalanceType(
            withdrawal.balance_type,
          )}
        </span>

        <WithdrawalStatus
          status={withdrawal.status}
        />
      </div>

      {withdrawal.rejection_reason && (
        <p className="text-xs leading-5 text-red-600 sm:hidden">
          Reason: {withdrawal.rejection_reason}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   STATUS
============================================================ */

function WithdrawalStatus({
  status,
}: {
  status: string;
}) {
  const normalized = status.toLowerCase();

  let classes =
    "border-gray-200 bg-gray-100 text-gray-600";

  if (
    normalized.includes("approved") ||
    normalized.includes("completed") ||
    normalized.includes("processed")
  ) {
    classes =
      "border-emerald-200 bg-emerald-50 text-emerald-700";
  } else if (
    normalized.includes("rejected") ||
    normalized.includes("failed")
  ) {
    classes =
      "border-red-200 bg-red-50 text-red-700";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    classes =
      "border-amber-200 bg-amber-50 text-amber-700";
  }

  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-wide ${classes}`}
    >
      {formatStatus(status)}
    </span>
  );
}

/* ============================================================
   SKELETONS
============================================================ */

function AccountSkeleton() {
  return (
    <div className="mt-7 space-y-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[73px] animate-pulse rounded-2xl bg-white/10"
        />
      ))}
    </div>
  );
}

function WithdrawalHistorySkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[76px] animate-pulse rounded-2xl bg-gray-100"
        />
      ))}
    </div>
  );
}

function EmptyWithdrawals() {
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-lg font-black text-gray-300 shadow-sm">
          ₦
        </div>

        <p className="mt-4 text-sm font-black text-gray-700">
          No withdrawals yet
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Your withdrawal requests will appear here.
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatBalanceType(
  balanceType: string,
) {
  if (balanceType === "MAIN") {
    return "Main balance";
  }

  if (balanceType === "TASK") {
    return "Task balance";
  }

  if (balanceType === "INVESTMENT") {
    return "Investment balance";
  }

  return balanceType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function maskAccountNumber(
  accountNumber: string,
) {
  if (accountNumber.length <= 4) {
    return "*".repeat(accountNumber.length);
  }

  return (
    "*".repeat(accountNumber.length - 4) +
    accountNumber.slice(-4)
  );
}