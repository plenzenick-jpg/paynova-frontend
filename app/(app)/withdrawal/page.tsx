"use client";

import Link from "next/link";
import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import AuthGuard from "@/components/auth/AuthGuard";

import {
  createWithdrawal,
  createWithdrawalAccount,
  getMyWithdrawals,
  getWallet,
  getWithdrawalAccount,
  updateWithdrawalAccount,
  type Wallet,
  type Withdrawal,
  type WithdrawalAccount,
} from "@/lib/api";

type BalanceType =
  | "MAIN"
  | "TASK"
  | "INVESTMENT";

const BALANCE_OPTIONS: {
  type: BalanceType;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    type: "MAIN",
    title: "Main balance",
    description: "Your primary wallet funds",
    icon: "₦",
  },
  {
    type: "TASK",
    title: "Task earnings",
    description: "Money earned from tasks",
    icon: "✓",
  },
  {
    type: "INVESTMENT",
    title: "Investment balance",
    description: "Funds available from investments",
    icon: "↗",
  },
];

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
  const [savingAccount, setSavingAccount] =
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

  const selectedBalance = useMemo(() => {
    if (!wallet) return 0;

    switch (balanceType) {
      case "TASK":
        return toNumber(wallet.task_balance);

      case "INVESTMENT":
        return toNumber(wallet.investment_balance);

      case "MAIN":
      default:
        return toNumber(wallet.main_balance);
    }
  }, [wallet, balanceType]);

  const numericAmount = Number(amount);

  const withdrawalReady =
    Boolean(account?.is_active) &&
    Boolean(account?.is_verified);

  useEffect(() => {
    void loadWithdrawalData();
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
          : "Unable to load your withdrawal information.",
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

  function clearFeedback() {
    setError("");
    setSuccess("");
  }

  function openAccountForm() {
    clearFeedback();

    if (account) {
      populateAccountForm(account);
    } else {
      setAccountName("");
      setAccountNumber("");
      setBankName("");
      setBankCode("");
    }

    setShowAccountForm(true);
  }

  function closeAccountForm() {
    if (savingAccount) return;

    setShowAccountForm(false);

    if (account) {
      populateAccountForm(account);
    }
  }

  async function handleSaveAccount(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    clearFeedback();

    const cleanAccountName =
      accountName.trim();

    const cleanAccountNumber =
      accountNumber
        .trim()
        .replace(/\s/g, "");

    const cleanBankName =
      bankName.trim();

    const cleanBankCode =
      bankCode.trim();

    if (
      !cleanAccountName ||
      !cleanAccountNumber ||
      !cleanBankName
    ) {
      setError(
        "Please complete your account name, account number and bank name.",
      );

      return;
    }

    if (!/^\d{10}$/.test(cleanAccountNumber)) {
      setError(
        "Enter a valid 10-digit Nigerian bank account number.",
      );

      return;
    }

    try {
      setSavingAccount(true);

      const data = {
        account_name: cleanAccountName,
        account_number: cleanAccountNumber,
        bank_name: cleanBankName,
        bank_code:
          cleanBankCode || undefined,
      };

      const savedAccount = account
        ? await updateWithdrawalAccount(data)
        : await createWithdrawalAccount(data);

      setAccount(savedAccount);

      populateAccountForm(savedAccount);

      setShowAccountForm(false);

      setSuccess(
        account
          ? "Your withdrawal account was updated successfully."
          : "Your withdrawal account was added successfully.",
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

    clearFeedback();

    if (!account) {
      setError(
        "Add a withdrawal account before requesting a withdrawal.",
      );

      openAccountForm();

      return;
    }

    if (!account.is_active) {
      setError(
        "Your withdrawal account is currently inactive. Update your account details before continuing.",
      );

      return;
    }

    if (!account.is_verified) {
      setError(
        "Your withdrawal account must be verified before you can withdraw.",
      );

      return;
    }

    if (!amount.trim()) {
      setError(
        "Enter the amount you want to withdraw.",
      );

      return;
    }

    if (!Number.isFinite(numericAmount)) {
      setError(
        "Enter a valid withdrawal amount.",
      );

      return;
    }

    if (numericAmount <= 0) {
      setError(
        "Withdrawal amount must be greater than ₦0.00.",
      );

      return;
    }

    if (numericAmount > selectedBalance) {
      setError(
        `You only have ${formatNaira(
          selectedBalance,
        )} available in your ${formatBalanceType(
          balanceType,
        ).toLowerCase()}.`,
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

      try {
        const refreshedWallet =
          await getWallet();

        setWallet(refreshedWallet);
      } catch {
        // The withdrawal itself succeeded.
        // A wallet refresh failure should not
        // make the user think the withdrawal failed.
      }

      setSuccess(
        `Your ${formatNaira(
          numericAmount,
        )} withdrawal request has been submitted successfully.`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your withdrawal request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleAmountChange(value: string) {
    if (value === "") {
      setAmount("");
      clearFeedback();
      return;
    }

    /*
     * Accept:
     * 1
     * 100
     * 100.
     * 100.5
     * 100.50
     *
     * Maximum of 2 decimal places.
     */
    if (!/^\d*(?:\.\d{0,2})?$/.test(value)) {
      return;
    }

    setAmount(value);
    clearFeedback();
  }

  function handleMaxAmount() {
    if (
      selectedBalance <= 0 ||
      submitting ||
      loading
    ) {
      return;
    }

    setAmount(
      selectedBalance.toFixed(2),
    );

    clearFeedback();
  }

  return (
    <main className="min-h-screen bg-[#f6faf8] text-[#102019]">
      <div className="mx-auto w-full max-w-[1320px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* HEADER */}
        <header>
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/wallet"
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold text-gray-500 transition hover:bg-white hover:text-emerald-700 sm:px-3"
            >
              <span
                aria-hidden="true"
                className="text-base transition-transform group-hover:-translate-x-0.5"
              >
                ←
              </span>

              Wallet
            </Link>

            <Link
              href="/transactions"
              className="hidden min-h-10 items-center rounded-xl px-3 text-sm font-bold text-gray-500 transition hover:bg-white hover:text-emerald-700 sm:inline-flex"
            >
              Transactions
            </Link>
          </div>

          <div className="mt-5 max-w-3xl">
            <div className="mb-2 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-500"
              />

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-700">
                PayNova withdrawals
              </p>
            </div>

            <h1 className="text-[32px] font-black tracking-[-0.055em] text-[#092116] sm:text-4xl lg:text-[42px]">
              Withdraw your funds.
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-[15px]">
              Choose where your funds should come
              from, enter an amount and send your
              request for processing.
            </p>
          </div>
        </header>

        {/* FEEDBACK */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm font-semibold leading-6 text-red-700 shadow-sm sm:px-5"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black">
                !
              </span>

              <div className="min-w-0">
                <p className="font-black">
                  Withdrawal couldn't be completed
                </p>

                <p className="mt-0.5 break-words text-xs leading-5 text-red-600">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm font-semibold leading-6 text-emerald-700 shadow-sm sm:px-5"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black">
                ✓
              </span>

              <div className="min-w-0">
                <p className="font-black">
                  Withdrawal request submitted
                </p>

                <p className="mt-0.5 break-words text-xs leading-5 text-emerald-600">
                  {success}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* BALANCE SOURCES */}
        <section className="mt-7">
          <div className="mb-3.5">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700">
              Step 1
            </p>

            <h2 className="mt-1 text-lg font-black tracking-tight">
              Choose your balance
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Select which PayNova balance you want to
              withdraw from.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {BALANCE_OPTIONS.map((option) => {
              const value = getBalanceValue(
                wallet,
                option.type,
              );

              const hasFunds =
                value > 0;

              return (
                <BalanceSourceCard
                  key={option.type}
                  title={option.title}
                  description={option.description}
                  value={
                    loading
                      ? "Loading..."
                      : formatNaira(value)
                  }
                  active={
                    balanceType === option.type
                  }
                  disabled={
                    loading ||
                    submitting
                  }
                  onClick={() => {
                    setBalanceType(
                      option.type,
                    );
                    setAmount("");
                    clearFeedback();
                  }}
                  icon={option.icon}
                  hasFunds={hasFunds}
                />
              );
            })}
          </div>
        </section>

        {/* MAIN CONTENT */}
        <section className="mt-5 grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
          {/* WITHDRAWAL FORM */}
          <div className="rounded-[28px] border border-gray-200/80 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-black text-emerald-700">
                ₦
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.17em] text-emerald-600">
                  Step 2
                </p>

                <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em] sm:text-2xl">
                  Enter withdrawal amount
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-500">
                  Request an amount within your
                  selected balance.
                </p>
              </div>
            </div>

            {/* SELECTED BALANCE */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/70">
              <div className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-emerald-700/60">
                    Selected balance
                  </p>

                  <p className="mt-1 truncate text-sm font-black text-emerald-950">
                    {formatBalanceType(
                      balanceType,
                    )}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700/60">
                    Available
                  </p>

                  <p className="mt-1 text-base font-black text-emerald-900 sm:text-lg">
                    {loading
                      ? "Loading..."
                      : formatNaira(
                          selectedBalance,
                        )}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleWithdrawal}
              className="mt-6"
            >
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="withdrawal-amount"
                  className="text-xs font-black uppercase tracking-[0.12em] text-gray-500"
                >
                  Withdrawal amount
                </label>

                <button
                  type="button"
                  onClick={handleMaxAmount}
                  disabled={
                    loading ||
                    selectedBalance <= 0 ||
                    submitting
                  }
                  className="rounded-lg px-2.5 py-1.5 text-xs font-black text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Use maximum
                </button>
              </div>

              <div className="relative mt-2">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-gray-400"
                >
                  ₦
                </span>

                <input
                  id="withdrawal-amount"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) =>
                    handleAmountChange(
                      event.target.value,
                    )
                  }
                  disabled={
                    submitting ||
                    loading ||
                    !withdrawalReady
                  }
                  className="h-16 w-full rounded-2xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-xl font-black text-gray-950 outline-none transition placeholder:text-gray-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div className="mt-2 flex items-start justify-between gap-3">
                <p className="text-xs leading-5 text-gray-400">
                  Available to withdraw:{" "}
                  <span className="font-bold text-gray-500">
                    {formatNaira(
                      selectedBalance,
                    )}
                  </span>
                </p>

                {amount &&
                  Number.isFinite(
                    numericAmount,
                  ) &&
                  numericAmount >
                    selectedBalance && (
                    <p className="text-right text-xs font-bold text-red-600">
                      Amount exceeds balance
                    </p>
                  )}
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loading ||
                  !withdrawalReady ||
                  !amount.trim() ||
                  numericAmount <= 0 ||
                  numericAmount >
                    selectedBalance
                }
                className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Submitting request...
                  </>
                ) : (
                  <>
                    Request withdrawal
                    <span aria-hidden="true">
                      →
                    </span>
                  </>
                )}
              </button>
            </form>

            {!account && (
              <AccountNotice
                type="warning"
                title="Add a withdrawal account"
                description="You need an approved bank account before you can request a withdrawal."
                action="Add bank account"
                onAction={openAccountForm}
              />
            )}

            {account &&
              !account.is_verified && (
                <AccountNotice
                  type="pending"
                  title="Account verification required"
                  description="Your bank account has not been verified yet. Withdrawals will become available after verification."
                  action="Review account"
                  onAction={openAccountForm}
                />
              )}

            {account &&
              account.is_verified &&
              !account.is_active && (
                <AccountNotice
                  type="error"
                  title="Withdrawal account inactive"
                  description="This account cannot currently receive withdrawals. Update your account details or contact support."
                  action="Update account"
                  onAction={openAccountForm}
                />
              )}

            {withdrawalReady && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-700">
                  ✓
                </div>

                <div>
                  <p className="text-xs font-black text-emerald-900">
                    Withdrawal account ready
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-emerald-700">
                    Your verified account is ready to
                    receive approved withdrawals.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* BANK ACCOUNT */}
          <div className="rounded-[28px] bg-[#0b2418] p-5 text-white shadow-xl shadow-emerald-950/10 sm:p-7 lg:p-8">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl"
              />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.17em] text-emerald-300/60">
                    Step 3
                  </p>

                  <h2 className="mt-1.5 text-xl font-black">
                    Withdrawal account
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-white/45">
                    Approved withdrawals will be sent
                    to this account.
                  </p>
                </div>

                <AccountStatus account={account} />
              </div>

              {loading ? (
                <AccountSkeleton />
              ) : account ? (
                <div className="mt-6 space-y-3">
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
                    onClick={openAccountForm}
                    className="mt-2 flex min-h-12 w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] px-4 text-sm font-black transition hover:bg-white/10"
                  >
                    Edit bank account
                  </button>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-xl">
                    🏦
                  </div>

                  <h3 className="mt-4 text-sm font-black">
                    No bank account added
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-white/45">
                    Add your bank details so approved
                    withdrawals know where to go.
                  </p>

                  <button
                    type="button"
                    onClick={openAccountForm}
                    className="mt-5 min-h-12 w-full rounded-2xl bg-white px-4 text-sm font-black text-[#102019] transition hover:bg-emerald-50"
                  >
                    Add bank account
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ACCOUNT FORM */}
        {showAccountForm && (
          <section className="mt-5 rounded-[28px] border border-gray-200 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.17em] text-emerald-600">
                  Withdrawal account
                </p>

                <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em] sm:text-2xl">
                  {account
                    ? "Update bank account"
                    : "Add bank account"}
                </h2>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
                  Make sure the details match the bank
                  account that should receive your
                  withdrawals.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAccountForm}
                disabled={savingAccount}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                aria-label="Close account form"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSaveAccount}
              className="mt-6 grid gap-4 sm:grid-cols-2"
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
                placeholder="10-digit account number"
                inputMode="numeric"
                disabled={savingAccount}
              />

              <FormField
                label="Bank name"
                value={bankName}
                onChange={setBankName}
                placeholder="e.g. Access Bank"
                disabled={savingAccount}
              />

              <FormField
                label="Bank code"
                value={bankCode}
                onChange={setBankCode}
                placeholder="Optional"
                inputMode="numeric"
                disabled={savingAccount}
              />

              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 sm:col-span-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xs font-black text-amber-700">
                    !
                  </span>

                  <p className="text-xs leading-5 text-amber-700">
                    Double-check your account number and
                    bank name before saving. Incorrect
                    details may delay your withdrawal.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeAccountForm}
                  disabled={savingAccount}
                  className="min-h-12 rounded-2xl border border-gray-200 px-6 text-sm font-black text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingAccount}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-7 text-sm font-black text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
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

        {/* WITHDRAWAL HISTORY */}
        <section className="mt-8 rounded-[28px] border border-gray-200 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.17em] text-emerald-600">
                Activity
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em] sm:text-2xl">
                Recent withdrawals
              </h2>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                Track your withdrawal requests and their
                current status.
              </p>
            </div>

            <Link
              href="/transactions"
              className="hidden min-h-10 items-center rounded-xl px-3 text-xs font-black text-emerald-700 transition hover:bg-emerald-50 sm:inline-flex"
            >
              View all →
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

          <Link
            href="/transactions"
            className="mt-4 flex min-h-12 items-center justify-center rounded-2xl border border-gray-200 text-sm font-black text-gray-700 transition hover:bg-gray-50 sm:hidden"
          >
            View all transactions
          </Link>
        </section>

        <div className="h-20 lg:hidden" />
      </div>
    </main>
  );
}

/* ============================================================
   BALANCE SOURCE CARD
============================================================ */

function BalanceSourceCard({
  title,
  description,
  value,
  active,
  disabled,
  onClick,
  icon,
  hasFunds,
}: {
  title: string;
  description: string;
  value: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  icon: string;
  hasFunds: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      disabled={disabled}
      className={`group min-h-[132px] rounded-[22px] border p-4 text-left transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:p-5 ${
        active
          ? "border-emerald-300 bg-emerald-50/80 shadow-sm shadow-emerald-100"
          : "border-gray-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/20"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black transition ${
            active
              ? "bg-emerald-600 text-white"
              : "bg-gray-100 text-gray-500 group-hover:bg-emerald-50 group-hover:text-emerald-700"
          }`}
        >
          {icon}
        </div>

        <span
          className={`mt-1 h-2.5 w-2.5 rounded-full ${
            active
              ? "bg-emerald-500 shadow-sm shadow-emerald-500/40"
              : hasFunds
                ? "bg-gray-300"
                : "bg-gray-200"
          }`}
        />
      </div>

      <p className="mt-4 text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
        {title}
      </p>

      <p className="mt-1 truncate text-lg font-black tracking-tight text-gray-950 sm:text-xl">
        {value}
      </p>

      <p className="mt-1 text-[11px] text-gray-400">
        {description}
      </p>
    </button>
  );
}

/* ============================================================
   ACCOUNT NOTICE
============================================================ */

function AccountNotice({
  type,
  title,
  description,
  action,
  onAction,
}: {
  type: "warning" | "pending" | "error";
  title: string;
  description: string;
  action: string;
  onAction: () => void;
}) {
  const styles = {
    warning: {
      wrapper:
        "border-amber-200 bg-amber-50",
      icon:
        "bg-amber-100 text-amber-700",
      title:
        "text-amber-900",
      text:
        "text-amber-700",
      button:
        "text-amber-900 hover:bg-amber-100",
    },
    pending: {
      wrapper:
        "border-blue-200 bg-blue-50",
      icon:
        "bg-blue-100 text-blue-700",
      title:
        "text-blue-900",
      text:
        "text-blue-700",
      button:
        "text-blue-900 hover:bg-blue-100",
    },
    error: {
      wrapper:
        "border-red-200 bg-red-50",
      icon:
        "bg-red-100 text-red-700",
      title:
        "text-red-900",
      text:
        "text-red-700",
      button:
        "text-red-900 hover:bg-red-100",
    },
  }[type];

  return (
    <div
      className={`mt-5 rounded-2xl border p-4 ${styles.wrapper}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${styles.icon}`}
        >
          {type === "pending" ? "…" : "!"}
        </span>

        <div className="min-w-0">
          <p
            className={`text-sm font-black ${styles.title}`}
          >
            {title}
          </p>

          <p
            className={`mt-1 text-xs leading-5 ${styles.text}`}
          >
            {description}
          </p>

          <button
            type="button"
            onClick={onAction}
            className={`mt-3 min-h-9 rounded-lg px-2 text-xs font-black transition ${styles.button}`}
          >
            {action}
          </button>
        </div>
      </div>
    </div>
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
          ? "border-emerald-400/20 bg-emerald-400/10"
          : "border-white/10 bg-white/[0.05]"
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/35">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-black text-white/90">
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
      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-white/40">
        Not added
      </span>
    );
  }

  if (!account.is_active) {
    return (
      <span className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-red-300">
        Inactive
      </span>
    );
  }

  if (!account.is_verified) {
    return (
      <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-amber-300">
        Pending
      </span>
    );
  }

  return (
    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-emerald-300">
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
    <label className="block">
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
        autoComplete="off"
        className="mt-2 h-[52px] w-full min-w-0 rounded-2xl border border-gray-200 bg-gray-50 px-4 text-sm font-semibold text-gray-950 outline-none transition placeholder:text-gray-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-60"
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
    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 transition hover:border-gray-200 hover:bg-white">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-black text-emerald-700">
          ₦
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black text-gray-950">
                {formatNaira(
                  Number(withdrawal.amount),
                )}
              </p>

              <p className="mt-1 break-all text-xs text-gray-400">
                {withdrawal.reference}
              </p>
            </div>

            <WithdrawalStatus
              status={withdrawal.status}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wide text-gray-500">
              {formatBalanceType(
                withdrawal.balance_type,
              )}
            </span>
          </div>

          {withdrawal.rejection_reason && (
            <div className="mt-3 rounded-xl bg-red-50 px-3 py-2">
              <p className="text-xs leading-5 text-red-700">
                <span className="font-black">
                  Rejection reason:
                </span>{" "}
                {withdrawal.rejection_reason}
              </p>
            </div>
          )}
        </div>
      </div>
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
  const normalized =
    status.toLowerCase();

  let classes =
    "border-gray-200 bg-gray-100 text-gray-600";

  if (
    normalized.includes("completed") ||
    normalized.includes("processed") ||
    normalized === "success" ||
    normalized === "successful"
  ) {
    classes =
      "border-emerald-200 bg-emerald-50 text-emerald-700";
  } else if (
    normalized.includes("rejected") ||
    normalized.includes("failed") ||
    normalized.includes("cancelled") ||
    normalized.includes("canceled")
  ) {
    classes =
      "border-red-200 bg-red-50 text-red-700";
  } else if (
    normalized.includes("approved")
  ) {
    classes =
      "border-blue-200 bg-blue-50 text-blue-700";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review") ||
    normalized.includes("processing")
  ) {
    classes =
      "border-amber-200 bg-amber-50 text-amber-700";
  }

  return (
    <span
      className={`inline-flex w-fit shrink-0 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-wide ${classes}`}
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
    <div className="mt-6 space-y-3">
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
          className="h-[112px] animate-pulse rounded-2xl bg-gray-100"
        />
      ))}
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyWithdrawals() {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-5">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-xl font-black text-gray-300 shadow-sm">
          ₦
        </div>

        <p className="mt-4 text-sm font-black text-gray-800">
          No withdrawals yet
        </p>

        <p className="mt-1 text-xs leading-5 text-gray-400">
          Your withdrawal requests will appear here
          after you make your first request.
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function toNumber(value: unknown): number {
  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function getBalanceValue(
  wallet: Wallet | null,
  balanceType: BalanceType,
): number {
  if (!wallet) return 0;

  switch (balanceType) {
    case "TASK":
      return toNumber(wallet.task_balance);

    case "INVESTMENT":
      return toNumber(
        wallet.investment_balance,
      );

    case "MAIN":
    default:
      return toNumber(wallet.main_balance);
  }
}

function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) {
    amount = 0;
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatBalanceType(
  balanceType: string,
): string {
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

function formatStatus(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function maskAccountNumber(
  accountNumber: string,
): string {
  const clean =
    accountNumber.replace(/\s/g, "");

  if (clean.length <= 4) {
    return "*".repeat(clean.length);
  }

  return (
    "*".repeat(clean.length - 4) +
    clean.slice(-4)
  );
}