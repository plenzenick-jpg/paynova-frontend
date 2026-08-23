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

type BalanceType = "MAIN" | "TASK" | "INVESTMENT";

const BALANCE_OPTIONS: {
  type: BalanceType;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    type: "MAIN",
    title: "Main balance",
    description: "Primary wallet funds",
    icon: "₦",
  },
  {
    type: "TASK",
    title: "Task earnings",
    description: "Funds earned from tasks",
    icon: "✓",
  },
  {
    type: "INVESTMENT",
    title: "Investment",
    description: "Available investment funds",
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
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [account, setAccount] =
    useState<WithdrawalAccount | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  const [amount, setAmount] = useState("");
  const [balanceType, setBalanceType] =
    useState<BalanceType>("MAIN");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showAccountForm, setShowAccountForm] =
    useState(false);

  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankCode, setBankCode] = useState("");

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
    setAccountName(withdrawalAccount.account_name);
    setAccountNumber(
      withdrawalAccount.account_number,
    );
    setBankName(withdrawalAccount.bank_name);
    setBankCode(withdrawalAccount.bank_code || "");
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

    const cleanAccountName = accountName.trim();

    const cleanAccountNumber = accountNumber
      .trim()
      .replace(/\s/g, "");

    const cleanBankName = bankName.trim();
    const cleanBankCode = bankCode.trim();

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
        bank_code: cleanBankCode || undefined,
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

      const withdrawal = await createWithdrawal(
        numericAmount,
        balanceType,
      );

      setWithdrawals((current) => [
        withdrawal,
        ...current,
      ]);

      setAmount("");

      try {
        const refreshedWallet = await getWallet();
        setWallet(refreshedWallet);
      } catch {
        // Withdrawal succeeded.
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

    setAmount(selectedBalance.toFixed(2));
    clearFeedback();
  }

  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[8%] top-[-10%] h-[420px] w-[420px] rounded-full bg-violet-600/[0.07] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[5%] h-[380px] w-[380px] rounded-full bg-blue-600/[0.05] blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1280px] px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
        {/* HEADER */}
        <header className="mb-7">
          <div className="flex items-center justify-between">
            <Link
              href="/wallet"
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 text-xs font-bold text-white/55 transition hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
            >
              <span className="transition-transform group-hover:-translate-x-0.5">
                ←
              </span>
              Wallet
            </Link>

            <Link
              href="/transactions"
              className="hidden rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-2.5 text-xs font-bold text-white/50 transition hover:bg-white/[0.05] hover:text-white sm:inline-flex"
            >
              Transactions
            </Link>
          </div>

          <div className="mt-7 max-w-3xl">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.8)]" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300">
                PayNova / Withdraw
              </span>
            </div>

            <h1 className="text-[34px] font-black tracking-[-0.055em] text-white sm:text-5xl">
              Withdraw your funds.
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/40 sm:text-[15px]">
              Choose a balance, enter the amount and
              submit your withdrawal request securely.
            </p>
          </div>
        </header>

        {/* FEEDBACK */}
        {error && (
          <Feedback
            type="error"
            message={error}
          />
        )}

        {success && (
          <Feedback
            type="success"
            message={success}
          />
        )}

        {/* BALANCES */}
        <section>
          <SectionHeading
            eyebrow="Step 1"
            title="Choose your balance"
            description="Select the PayNova balance you want to withdraw from."
          />

          <div className="grid gap-3 sm:grid-cols-3">
            {BALANCE_OPTIONS.map((option) => {
              const value = getBalanceValue(
                wallet,
                option.type,
              );

              return (
                <BalanceCard
                  key={option.type}
                  option={option}
                  value={
                    loading
                      ? "Loading..."
                      : formatNaira(value)
                  }
                  active={
                    balanceType === option.type
                  }
                  disabled={
                    loading || submitting
                  }
                  onClick={() => {
                    setBalanceType(option.type);
                    setAmount("");
                    clearFeedback();
                  }}
                />
              );
            })}
          </div>
        </section>

        {/* MAIN GRID */}
        <section className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          {/* AMOUNT CARD */}
          <div className="rounded-[28px] border border-white/[0.07] bg-[#101217] p-5 shadow-2xl shadow-black/20 sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-lg font-black text-violet-300 ring-1 ring-violet-400/10">
                ₦
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
                  Step 2
                </p>

                <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em] sm:text-2xl">
                  Enter withdrawal amount
                </h2>

                <p className="mt-1 text-sm leading-6 text-white/40">
                  Withdraw from your selected PayNova
                  balance.
                </p>
              </div>
            </div>

            {/* SELECTED BALANCE */}
            <div className="mt-6 rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/30">
                    Selected balance
                  </p>

                  <p className="mt-1 text-sm font-black text-white">
                    {formatBalanceType(
                      balanceType,
                    )}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/30">
                    Available
                  </p>

                  <p className="mt-1 text-lg font-black text-violet-200">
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
              <div className="flex items-center justify-between">
                <label
                  htmlFor="withdrawal-amount"
                  className="text-[10px] font-black uppercase tracking-[0.14em] text-white/40"
                >
                  Withdrawal amount
                </label>

                <button
                  type="button"
                  onClick={handleMaxAmount}
                  disabled={
                    loading ||
                    submitting ||
                    selectedBalance <= 0
                  }
                  className="rounded-lg px-2 py-1 text-[10px] font-black uppercase tracking-wide text-violet-300 transition hover:bg-violet-500/10 disabled:opacity-30"
                >
                  Max
                </button>
              </div>

              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl font-black text-white/25">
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
                  className="h-[68px] w-full rounded-2xl border border-white/[0.08] bg-[#0a0b0f] pl-12 pr-5 text-2xl font-black text-white outline-none transition placeholder:text-white/10 focus:border-violet-500/50 focus:ring-4 focus:ring-violet-500/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                />
              </div>

              <div className="mt-2 flex justify-between gap-3">
                <p className="text-[11px] text-white/25">
                  Available:{" "}
                  <span className="font-bold text-white/40">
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
                    <p className="text-[11px] font-bold text-red-400">
                      Exceeds balance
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
                className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-violet-500 px-5 text-sm font-black text-white shadow-xl shadow-violet-500/20 transition hover:-translate-y-0.5 hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Processing...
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
              <AccountNotice
                type="warning"
                title="Bank account required"
                description="Add a verified withdrawal account before requesting funds."
                action="Add account"
                onAction={openAccountForm}
              />
            )}

            {account && !account.is_verified && (
              <AccountNotice
                type="pending"
                title="Verification pending"
                description="Your withdrawal account must be verified before withdrawals are available."
                action="Review account"
                onAction={openAccountForm}
              />
            )}

            {account &&
              account.is_verified &&
              !account.is_active && (
                <AccountNotice
                  type="error"
                  title="Account inactive"
                  description="This account cannot currently receive withdrawals."
                  action="Update account"
                  onAction={openAccountForm}
                />
              )}

            {withdrawalReady && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.05] p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-xs font-black text-emerald-300">
                  ✓
                </div>

                <div>
                  <p className="text-xs font-black text-emerald-200">
                    Account ready
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-emerald-200/50">
                    Your verified account can receive
                    approved withdrawals.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* BANK ACCOUNT */}
          <div className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#0d0f15] p-5 shadow-2xl shadow-black/20 sm:p-7">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-600/[0.09] blur-[80px]" />

            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
                    Step 3
                  </p>

                  <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em]">
                    Withdrawal account
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-white/35">
                    Your approved withdrawals will be
                    sent here.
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
                    className="mt-2 flex min-h-12 w-full items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 text-sm font-black transition hover:bg-white/[0.07]"
                  >
                    Edit bank account
                  </button>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-xl">
                    🏦
                  </div>

                  <h3 className="mt-4 text-sm font-black">
                    No bank account added
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-white/35">
                    Add your bank details so approved
                    withdrawals know where to go.
                  </p>

                  <button
                    type="button"
                    onClick={openAccountForm}
                    className="mt-5 min-h-12 w-full rounded-2xl bg-white px-4 text-sm font-black text-black transition hover:bg-violet-100"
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
          <section className="mt-5 rounded-[28px] border border-white/[0.07] bg-[#101217] p-5 shadow-2xl shadow-black/20 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
                  Withdrawal account
                </p>

                <h2 className="mt-1.5 text-xl font-black sm:text-2xl">
                  {account
                    ? "Update bank account"
                    : "Add bank account"}
                </h2>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-white/35">
                  Make sure these details match the
                  account that should receive your
                  withdrawals.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAccountForm}
                disabled={savingAccount}
                aria-label="Close account form"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] text-xl text-white/30 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSaveAccount}
              className="mt-6 grid gap-4 sm:grid-cols-2"
            >
              <DarkFormField
                label="Account name"
                value={accountName}
                onChange={setAccountName}
                placeholder="Account holder name"
                disabled={savingAccount}
              />

              <DarkFormField
                label="Account number"
                value={accountNumber}
                onChange={setAccountNumber}
                placeholder="10-digit account number"
                inputMode="numeric"
                disabled={savingAccount}
              />

              <DarkFormField
                label="Bank name"
                value={bankName}
                onChange={setBankName}
                placeholder="e.g. Access Bank"
                disabled={savingAccount}
              />

              <DarkFormField
                label="Bank code"
                value={bankCode}
                onChange={setBankCode}
                placeholder="Optional"
                inputMode="numeric"
                disabled={savingAccount}
              />

              <div className="rounded-2xl border border-amber-400/10 bg-amber-400/[0.05] p-4 sm:col-span-2">
                <p className="text-xs leading-5 text-amber-200/70">
                  Double-check your account number and
                  bank name before saving. Incorrect
                  details may delay your withdrawal.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeAccountForm}
                  disabled={savingAccount}
                  className="min-h-12 rounded-2xl border border-white/[0.08] px-6 text-sm font-black text-white/50 transition hover:bg-white/[0.04] disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingAccount}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-500 px-7 text-sm font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:opacity-40"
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
        <section className="mt-8 rounded-[28px] border border-white/[0.07] bg-[#101217] p-5 shadow-2xl shadow-black/20 sm:p-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
                Activity
              </p>

              <h2 className="mt-1.5 text-xl font-black tracking-[-0.03em] sm:text-2xl">
                Recent withdrawals
              </h2>

              <p className="mt-1 text-sm leading-6 text-white/35">
                Track your withdrawal requests and
                their status.
              </p>
            </div>

            <Link
              href="/transactions"
              className="hidden rounded-xl px-3 py-2 text-xs font-black text-violet-300 transition hover:bg-violet-500/10 sm:inline-flex"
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
            className="mt-4 flex min-h-12 items-center justify-center rounded-2xl border border-white/[0.08] text-sm font-black text-white/60 transition hover:bg-white/[0.04] sm:hidden"
          >
            View all transactions
          </Link>
        </section>
      </div>
    </main>
  );
}

/* ============================================================
   SECTION HEADING
============================================================ */

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-3.5">
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-300">
        {eyebrow}
      </p>

      <h2 className="mt-1 text-lg font-black tracking-tight text-white">
        {title}
      </h2>

      <p className="mt-1 text-xs text-white/30">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   BALANCE CARD
============================================================ */

function BalanceCard({
  option,
  value,
  active,
  disabled,
  onClick,
}: {
  option: (typeof BALANCE_OPTIONS)[number];
  value: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      disabled={disabled}
      className={`group min-h-[138px] rounded-[22px] border p-4 text-left transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:p-5 ${
        active
          ? "border-violet-400/25 bg-violet-500/[0.09] shadow-lg shadow-violet-950/10"
          : "border-white/[0.07] bg-[#101217] hover:border-white/[0.12] hover:bg-[#13151b]"
      }`}
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black transition ${
            active
              ? "bg-violet-500 text-white shadow-lg shadow-violet-500/20"
              : "bg-white/[0.05] text-white/35 group-hover:bg-violet-500/10 group-hover:text-violet-300"
          }`}
        >
          {option.icon}
        </div>

        <span
          className={`mt-1.5 h-2 w-2 rounded-full ${
            active
              ? "bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]"
              : "bg-white/10"
          }`}
        />
      </div>

      <p className="mt-4 text-[9px] font-black uppercase tracking-[0.14em] text-white/30">
        {option.title}
      </p>

      <p className="mt-1 truncate text-lg font-black tracking-tight text-white sm:text-xl">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-white/25">
        {option.description}
      </p>
    </button>
  );
}

/* ============================================================
   FEEDBACK
============================================================ */

function Feedback({
  type,
  message,
}: {
  type: "error" | "success";
  message: string;
}) {
  const error = type === "error";

  return (
    <div
      role={error ? "alert" : "status"}
      className={`mb-6 rounded-2xl border px-4 py-4 ${
        error
          ? "border-red-400/10 bg-red-500/[0.06]"
          : "border-emerald-400/10 bg-emerald-500/[0.06]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
            error
              ? "bg-red-500/10 text-red-300"
              : "bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {error ? "!" : "✓"}
        </div>

        <div className="min-w-0">
          <p
            className={`text-xs font-black ${
              error
                ? "text-red-200"
                : "text-emerald-200"
            }`}
          >
            {error
              ? "Withdrawal couldn't be completed"
              : "Withdrawal request submitted"}
          </p>

          <p
            className={`mt-1 break-words text-[11px] leading-5 ${
              error
                ? "text-red-200/55"
                : "text-emerald-200/55"
            }`}
          >
            {message}
          </p>
        </div>
      </div>
    </div>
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
        "border-amber-400/10 bg-amber-400/[0.05]",
      icon:
        "bg-amber-400/10 text-amber-300",
      title:
        "text-amber-200",
      text:
        "text-amber-200/50",
      button:
        "text-amber-200 hover:bg-amber-400/10",
    },
    pending: {
      wrapper:
        "border-blue-400/10 bg-blue-400/[0.05]",
      icon:
        "bg-blue-400/10 text-blue-300",
      title:
        "text-blue-200",
      text:
        "text-blue-200/50",
      button:
        "text-blue-200 hover:bg-blue-400/10",
    },
    error: {
      wrapper:
        "border-red-400/10 bg-red-400/[0.05]",
      icon:
        "bg-red-400/10 text-red-300",
      title:
        "text-red-200",
      text:
        "text-red-200/50",
      button:
        "text-red-200 hover:bg-red-400/10",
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

        <div>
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
            className={`mt-3 rounded-lg px-2 py-1.5 text-[10px] font-black uppercase tracking-wide transition ${styles.button}`}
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
          ? "border-violet-400/15 bg-violet-400/[0.07]"
          : "border-white/[0.07] bg-white/[0.03]"
      }`}
    >
      <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-white/25">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-black text-white/85">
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
      <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-white/30">
        Not added
      </span>
    );
  }

  if (!account.is_active) {
    return (
      <span className="rounded-full border border-red-400/10 bg-red-400/[0.07] px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-red-300">
        Inactive
      </span>
    );
  }

  if (!account.is_verified) {
    return (
      <span className="rounded-full border border-amber-400/10 bg-amber-400/[0.07] px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-amber-300">
        Pending
      </span>
    );
  }

  return (
    <span className="rounded-full border border-emerald-400/10 bg-emerald-400/[0.07] px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-emerald-300">
      Verified
    </span>
  );
}

/* ============================================================
   DARK FORM FIELD
============================================================ */

function DarkFormField({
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
      <span className="text-[10px] font-black uppercase tracking-[0.13em] text-white/35">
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
        className="mt-2 h-[52px] w-full rounded-2xl border border-white/[0.08] bg-[#0a0b0f] px-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/15 focus:border-violet-500/40 focus:ring-4 focus:ring-violet-500/[0.07] disabled:opacity-40"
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
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 transition hover:border-white/[0.1] hover:bg-white/[0.035]">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-black text-violet-300">
          ₦
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black text-white">
                {formatNaira(
                  Number(withdrawal.amount),
                )}
              </p>

              <p className="mt-1 break-all text-[10px] text-white/25">
                {withdrawal.reference}
              </p>
            </div>

            <WithdrawalStatus
              status={withdrawal.status}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.05] bg-white/[0.03] px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wide text-white/30">
              {formatBalanceType(
                withdrawal.balance_type,
              )}
            </span>
          </div>

          {withdrawal.rejection_reason && (
            <div className="mt-3 rounded-xl border border-red-400/10 bg-red-400/[0.05] px-3 py-2">
              <p className="text-[11px] leading-5 text-red-300/70">
                <span className="font-black text-red-300">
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
  const normalized = status.toLowerCase();

  let classes =
    "border-white/10 bg-white/[0.04] text-white/40";

  if (
    normalized.includes("completed") ||
    normalized.includes("processed") ||
    normalized === "success" ||
    normalized === "successful"
  ) {
    classes =
      "border-emerald-400/10 bg-emerald-400/[0.07] text-emerald-300";
  } else if (
    normalized.includes("rejected") ||
    normalized.includes("failed") ||
    normalized.includes("cancelled") ||
    normalized.includes("canceled")
  ) {
    classes =
      "border-red-400/10 bg-red-400/[0.07] text-red-300";
  } else if (
    normalized.includes("approved")
  ) {
    classes =
      "border-blue-400/10 bg-blue-400/[0.07] text-blue-300";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review") ||
    normalized.includes("processing")
  ) {
    classes =
      "border-amber-400/10 bg-amber-400/[0.07] text-amber-300";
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
          className="h-[73px] animate-pulse rounded-2xl bg-white/[0.05]"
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
          className="h-[110px] animate-pulse rounded-2xl bg-white/[0.04]"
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
    <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-5">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-xl font-black text-white/15">
          ₦
        </div>

        <p className="mt-4 text-sm font-black text-white/70">
          No withdrawals yet
        </p>

        <p className="mt-1 text-xs leading-5 text-white/25">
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
    .replace(/\_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatStatus(status: string): string {
  return status
    .replace(/\_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function maskAccountNumber(
  accountNumber: string,
): string {
  const clean = accountNumber.replace(/\s/g, "");

  if (clean.length <= 4) {
    return "*".repeat(clean.length);
  }

  return (
    "*".repeat(clean.length - 4) +
    clean.slice(-4)
  );
}