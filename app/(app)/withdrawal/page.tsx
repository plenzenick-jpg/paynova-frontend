
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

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

/* ============================================================
   TYPES
============================================================ */

type BalanceType = "MAIN" | "TASK" | "INVESTMENT";

type BalanceOption = {
  type: BalanceType;
  title: string;
  description: string;
  icon: string;
};

/* ============================================================
   CONSTANTS
============================================================ */

const BALANCE_OPTIONS: BalanceOption[] = [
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

/* ============================================================
   PAGE
============================================================ */

export default function WithdrawalPage() {
  return (
    <AuthGuard>
      <WithdrawalContent />
    </AuthGuard>
  );
}

/* ============================================================
   CONTENT
============================================================ */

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

  /* ==========================================================
     DERIVED BALANCE
  ========================================================== */

  const selectedBalance = useMemo(() => {
    if (!wallet) {
      return 0;
    }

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

  /*
   * A saved payout account is immediately usable.
   * No verification flag is required here.
   */
  const withdrawalReady = Boolean(account);

  /* ==========================================================
     LOAD
  ========================================================== */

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
      } else {
        clearAccountForm();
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

  /* ==========================================================
     FEEDBACK
  ========================================================== */

  function clearFeedback() {
    setError("");
    setSuccess("");
  }

  /* ==========================================================
     ACCOUNT FORM
  ========================================================== */

  function clearAccountForm() {
    setAccountName("");
    setAccountNumber("");
    setBankName("");
    setBankCode("");
  }

  function populateAccountForm(
    withdrawalAccount: WithdrawalAccount,
  ) {
    setAccountName(withdrawalAccount.account_name);
    setAccountNumber(withdrawalAccount.account_number);
    setBankName(withdrawalAccount.bank_name);
    setBankCode(withdrawalAccount.bank_code || "");
  }

  function openAccountForm() {
    clearFeedback();

    if (account) {
      populateAccountForm(account);
    } else {
      clearAccountForm();
    }

    setShowAccountForm(true);
  }

  function closeAccountForm() {
    if (savingAccount) {
      return;
    }

    setShowAccountForm(false);

    if (account) {
      populateAccountForm(account);
    } else {
      clearAccountForm();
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

      const payload = {
        account_name: cleanAccountName,
        account_number: cleanAccountNumber,
        bank_name: cleanBankName,
        bank_code: cleanBankCode || undefined,
      };

      const savedAccount = account
        ? await updateWithdrawalAccount(payload)
        : await createWithdrawalAccount(payload);

      setAccount(savedAccount);
      populateAccountForm(savedAccount);
      setShowAccountForm(false);

      setSuccess(
        account
          ? "Your withdrawal account was updated successfully and is ready to use."
          : "Your withdrawal account was saved successfully and is ready to use.",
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

  /* ==========================================================
     WITHDRAWAL
  ========================================================== */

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

    if (!amount.trim()) {
      setError("Enter the amount you want to withdraw.");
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
        // The withdrawal was already submitted successfully.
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

  /* ==========================================================
     AMOUNT
  ========================================================== */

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

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#08090d] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[460px] w-[460px] rounded-full bg-violet-600/[0.07] blur-[130px]" />

        <div className="absolute right-[-180px] top-[25%] h-[460px] w-[460px] rounded-full bg-blue-600/[0.045] blur-[130px]" />

        <div className="absolute bottom-[-180px] left-[35%] h-[420px] w-[420px] rounded-full bg-emerald-500/[0.025] blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "46px 46px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1180px] px-4 pb-32 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
        {/* =====================================================
            PAGE HEADER
            Shared AppShell supplies the actual global header.
        ====================================================== */}

        <header className="mb-7">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.8)]" />

            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300">
              PayNova / Withdraw
            </span>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-[32px] font-black tracking-[-0.055em] text-white sm:text-[40px] lg:text-[46px]">
                Withdraw your funds.
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/40 sm:text-[15px]">
                Choose a balance, select your payout account,
                enter the amount and submit your withdrawal
                securely.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-4 py-3">
              <span
                className={`h-2 w-2 rounded-full ${
                  account
                    ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.65)]"
                    : "bg-amber-400"
                }`}
              />

              <span className="text-[10px] font-black uppercase tracking-[0.12em] text-white/40">
                {account
                  ? "Payout ready"
                  : "Account required"}
              </span>
            </div>
          </div>
        </header>

        {/* =====================================================
            FEEDBACK
        ====================================================== */}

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

        {/* =====================================================
            BALANCE SELECTOR
        ====================================================== */}

        <section>
          <SectionHeading
            eyebrow="Step 01"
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
                    loading ||
                    submitting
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

        {/* =====================================================
            MAIN GRID
        ====================================================== */}

        <section className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          {/* ===================================================
              AMOUNT
          ==================================================== */}

          <div className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#11131c] shadow-[0_25px_80px_rgba(0,0,0,0.2)]">
            <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-blue-500" />

            <div className="p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-base font-black text-violet-300">
                  ₦
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                    Step 02
                  </p>

                  <h2 className="mt-1 text-xl font-black tracking-[-0.035em] text-white">
                    Enter withdrawal amount
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-white/35">
                    Withdraw from your selected PayNova
                    balance.
                  </p>
                </div>
              </div>

              {/* Selected balance */}
              <div className="mt-6 rounded-[22px] border border-violet-400/10 bg-violet-500/[0.055] p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                      Selected balance
                    </p>

                    <p className="mt-1 text-sm font-black text-white/80">
                      {formatBalanceType(
                        balanceType,
                      )}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/25">
                      Available
                    </p>

                    <p className="mt-1 text-lg font-black text-violet-300">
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
                    className="text-[9px] font-black uppercase tracking-[0.13em] text-white/45"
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
                    className="rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-wide text-violet-300 transition hover:bg-violet-500/10 disabled:opacity-30"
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
                    className="h-[70px] w-full rounded-[21px] border border-white/[0.08] bg-[#090b10] pl-12 pr-5 text-2xl font-black tracking-[-0.035em] text-white outline-none transition placeholder:text-white/[0.12] focus:border-violet-500/50 focus:bg-[#0d1016] focus:ring-4 focus:ring-violet-500/[0.08] disabled:cursor-not-allowed disabled:opacity-45"
                  />
                </div>

                <div className="mt-2 flex min-h-5 items-center justify-between gap-3">
                  <p className="text-[9px] text-white/25">
                    Available:{" "}
                    <span className="font-black text-white/45">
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
                      <p className="text-[9px] font-black text-red-400">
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
                    !Number.isFinite(
                      numericAmount,
                    ) ||
                    numericAmount <= 0 ||
                    numericAmount >
                      selectedBalance
                  }
                  className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 text-xs font-black text-white shadow-[0_14px_35px_rgba(124,58,237,0.2)] transition hover:-translate-y-0.5 hover:from-violet-500 hover:to-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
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
                  title="Payout account required"
                  description="Add your bank account details before requesting a withdrawal."
                  action="Add account"
                  onAction={
                    openAccountForm
                  }
                />
              )}

              {account && (
                <div className="mt-4 flex items-start gap-3 rounded-[19px] border border-emerald-400/10 bg-emerald-500/[0.055] p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-xs font-black text-emerald-300">
                    ✓
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-black text-emerald-200">
                      Payout account ready
                    </p>

                    <p className="mt-1 text-[9px] leading-5 text-emerald-200/55">
                      Your saved bank details can be used
                      immediately for withdrawal requests.
                      No separate payout verification step is
                      required.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ===================================================
              PAYOUT ACCOUNT
          ==================================================== */}

          <div className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#11131c] shadow-[0_25px_80px_rgba(0,0,0,0.18)]">
            <div className="h-1 w-full bg-white/[0.06]" />

            <div className="p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                    Step 03
                  </p>

                  <h2 className="mt-1 text-xl font-black tracking-[-0.035em] text-white">
                    Withdrawal account
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-white/35">
                    This is where approved withdrawals will
                    be sent.
                  </p>
                </div>

                <AccountStatus account={account} />
              </div>

              {loading ? (
                <AccountSkeleton />
              ) : account ? (
                <div className="mt-5 space-y-2.5">
                  <DarkDetail
                    label="Account name"
                    value={
                      account.account_name
                    }
                  />

                  <DarkDetail
                    label="Bank"
                    value={
                      account.bank_name
                    }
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
                      value={
                        account.bank_code
                      }
                    />
                  )}

                  <button
                    type="button"
                    onClick={
                      openAccountForm
                    }
                    className="mt-2 flex min-h-12 w-full items-center justify-center rounded-[17px] border border-white/[0.08] bg-white/[0.035] px-4 text-[10px] font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    Edit bank account
                  </button>
                </div>
              ) : (
                <div className="mt-5 rounded-[22px] border border-dashed border-white/[0.09] bg-white/[0.025] p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-base">
                    🏦
                  </div>

                  <h3 className="mt-4 text-sm font-black text-white/80">
                    No bank account added
                  </h3>

                  <p className="mt-1 text-[10px] leading-5 text-white/30">
                    Add your bank details so approved
                    withdrawals know where to go.
                  </p>

                  <button
                    type="button"
                    onClick={
                      openAccountForm
                    }
                    className="mt-5 min-h-12 w-full rounded-[17px] bg-white px-4 text-[10px] font-black text-[#10131c] transition hover:bg-violet-100 active:scale-[0.99]"
                  >
                    Add bank account
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* =====================================================
            ACCOUNT FORM
        ====================================================== */}

        {showAccountForm && (
          <section className="mt-4 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#11131c] shadow-[0_25px_80px_rgba(0,0,0,0.18)]">
            <div className="p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                    Payout details
                  </p>

                  <h2 className="mt-1 text-xl font-black tracking-[-0.035em] text-white sm:text-2xl">
                    {account
                      ? "Update bank account"
                      : "Add bank account"}
                  </h2>

                  <p className="mt-1 max-w-2xl text-xs leading-5 text-white/35">
                    Enter the account that should receive
                    your approved PayNova withdrawals.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={
                    closeAccountForm
                  }
                  disabled={
                    savingAccount
                  }
                  aria-label="Close account form"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] text-lg text-white/30 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={
                  handleSaveAccount
                }
                className="mt-6 grid gap-4 sm:grid-cols-2"
              >
                <DarkFormField
                  label="Account name"
                  value={accountName}
                  onChange={
                    setAccountName
                  }
                  placeholder="Account holder name"
                  disabled={
                    savingAccount
                  }
                />

                <DarkFormField
                  label="Account number"
                  value={accountNumber}
                  onChange={(value) =>
                    setAccountNumber(
                      value.replace(
                        /\D/g,
                        "",
                      ),
                    )
                  }
                  placeholder="10-digit account number"
                  inputMode="numeric"
                  disabled={
                    savingAccount
                  }
                />

                <DarkFormField
                  label="Bank name"
                  value={bankName}
                  onChange={setBankName}
                  placeholder="e.g. Access Bank"
                  disabled={
                    savingAccount
                  }
                />

                <DarkFormField
                  label="Bank code"
                  value={bankCode}
                  onChange={
                    setBankCode
                  }
                  placeholder="Optional"
                  inputMode="numeric"
                  disabled={
                    savingAccount
                  }
                />

                <div className="rounded-[19px] border border-amber-400/10 bg-amber-500/[0.045] p-4 sm:col-span-2">
                  <p className="text-[10px] font-black text-amber-200/80">
                    Check your details carefully
                  </p>

                  <p className="mt-1 text-[9px] leading-5 text-amber-200/50">
                    Make sure the account number, account name
                    and bank are correct before saving.
                    Incorrect payout details can delay a
                    withdrawal.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-2.5 sm:col-span-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={
                      closeAccountForm
                    }
                    disabled={
                      savingAccount
                    }
                    className="min-h-12 rounded-[17px] border border-white/[0.08] px-6 text-[10px] font-black text-white/45 transition hover:bg-white/[0.04] hover:text-white disabled:opacity-40"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      savingAccount
                    }
                    className="flex min-h-12 items-center justify-center gap-2 rounded-[17px] bg-violet-600 px-7 text-[10px] font-black text-white shadow-[0_10px_28px_rgba(124,58,237,0.2)] transition hover:bg-violet-500 disabled:opacity-40"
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
            </div>
          </section>
        )}

        {/* =====================================================
            WITHDRAWAL HISTORY
        ====================================================== */}

        <section className="mt-5 overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#11131c] shadow-[0_25px_80px_rgba(0,0,0,0.16)]">
          <div className="border-b border-white/[0.06] p-5 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                  Activity
                </p>

                <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-white sm:text-2xl">
                  Recent withdrawals
                </h2>

                <p className="mt-1 text-xs leading-5 text-white/35">
                  Track your withdrawal requests and their
                  current status.
                </p>
              </div>

              <span className="w-fit rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[9px] font-black text-white/35">
                {withdrawals.length} request
                {withdrawals.length === 1
                  ? ""
                  : "s"}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {loading ? (
              <WithdrawalHistorySkeleton />
            ) : withdrawals.length === 0 ? (
              <EmptyWithdrawals />
            ) : (
              <div className="space-y-2.5">
                {withdrawals
                  .slice(0, 8)
                  .map((withdrawal) => (
                    <WithdrawalRow
                      key={
                        withdrawal.id
                      }
                      withdrawal={
                        withdrawal
                      }
                    />
                  ))}
              </div>
            )}

            <a
              href="/transactions"
              className="mt-4 flex min-h-11 items-center justify-center rounded-[17px] border border-white/[0.08] bg-white/[0.025] text-[10px] font-black text-white/45 transition hover:bg-white/[0.05] hover:text-white"
            >
              View all transactions
            </a>
          </div>
        </section>

        {/* =====================================================
            FOOTER SPACE FOR SHARED APP NAV
        ====================================================== */}

        <div className="h-6" />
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
      <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
        {eyebrow}
      </p>

      <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-white sm:text-2xl">
        {title}
      </h2>

      <p className="mt-1 text-xs leading-5 text-white/35">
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
  option: BalanceOption;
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
      className={`group min-h-[136px] rounded-[23px] border p-4 text-left transition duration-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:p-5 ${
        active
          ? "border-violet-400/20 bg-violet-500/[0.08] shadow-[0_14px_35px_rgba(124,58,237,0.08)]"
          : "border-white/[0.07] bg-[#11131c] hover:border-white/[0.12] hover:bg-[#141721]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${
            active
              ? "bg-violet-500 text-white shadow-lg shadow-violet-500/20"
              : "bg-white/[0.05] text-white/35 group-hover:bg-violet-500/10 group-hover:text-violet-300"
          }`}
        >
          {option.icon}
        </div>

        <span
          className={`mt-1 h-2 w-2 rounded-full ${
            active
              ? "bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]"
              : "bg-white/10"
          }`}
        />
      </div>

      <p className="mt-4 text-[8px] font-black uppercase tracking-[0.13em] text-white/25">
        {option.title}
      </p>

      <p className="mt-1 truncate text-base font-black tracking-tight text-white sm:text-lg">
        {value}
      </p>

      <p className="mt-1 text-[9px] leading-4 text-white/25">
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
  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-5 rounded-[21px] border p-4 ${
        isError
          ? "border-red-500/15 bg-red-500/[0.06]"
          : "border-emerald-500/15 bg-emerald-500/[0.06]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
            isError
              ? "bg-red-500/10 text-red-300"
              : "bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {isError ? "!" : "✓"}
        </div>

        <div className="min-w-0">
          <p
            className={`text-xs font-black ${
              isError
                ? "text-red-200"
                : "text-emerald-200"
            }`}
          >
            {isError
              ? "Withdrawal couldn't be completed"
              : "Withdrawal request submitted"}
          </p>

          <p
            className={`mt-1 break-words text-[10px] leading-5 ${
              isError
                ? "text-red-300/65"
                : "text-emerald-300/65"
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
  title,
  description,
  action,
  onAction,
}: {
  title: string;
  description: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="mt-4 rounded-[19px] border border-amber-400/10 bg-amber-500/[0.055] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-xs font-black text-amber-300">
          !
        </span>

        <div>
          <p className="text-sm font-black text-amber-200">
            {title}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-amber-200/55">
            {description}
          </p>

          <button
            type="button"
            onClick={onAction}
            className="mt-3 rounded-lg px-2 py-1.5 text-[9px] font-black uppercase tracking-wide text-amber-200 transition hover:bg-amber-500/10"
          >
            {action}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   DETAIL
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
      className={`rounded-[18px] border p-4 ${
        highlight
          ? "border-violet-400/15 bg-violet-500/[0.07]"
          : "border-white/[0.07] bg-white/[0.025]"
      }`}
    >
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/25">
        {label}
      </p>

      <p className="mt-1 break-words text-[11px] font-black text-white/75">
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
      <span className="rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[8px] font-black uppercase tracking-wide text-white/30">
        Not added
      </span>
    );
  }

  return (
    <span className="rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-1.5 text-[8px] font-black uppercase tracking-wide text-emerald-300">
      Ready
    </span>
  );
}

/* ============================================================
   FORM FIELD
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
      <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/40">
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
        className="mt-2 h-[52px] w-full rounded-[17px] border border-white/[0.08] bg-[#090b10] px-4 text-[11px] font-semibold text-white outline-none transition placeholder:text-white/[0.14] focus:border-violet-500/45 focus:bg-[#0d1016] focus:ring-4 focus:ring-violet-500/[0.07] disabled:opacity-40"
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
    <div className="rounded-[20px] border border-white/[0.06] bg-white/[0.025] p-4 transition hover:border-white/[0.1] hover:bg-white/[0.035] sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-black text-violet-300">
          ₦
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-black text-white/80">
                {formatNaira(
                  Number(
                    withdrawal.amount,
                  ),
                )}
              </p>

              <p className="mt-1 break-all text-[8px] font-medium text-white/25">
                {withdrawal.reference}
              </p>
            </div>

            <WithdrawalStatus
              status={withdrawal.status}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.05] bg-white/[0.035] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-wide text-white/30">
              {formatBalanceType(
                withdrawal.balance_type,
              )}
            </span>
          </div>

          {withdrawal.rejection_reason && (
            <div className="mt-3 rounded-xl border border-red-400/10 bg-red-500/[0.05] px-3 py-2">
              <p className="text-[9px] leading-5 text-red-300/70">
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
  const normalized = String(
    status || "",
  ).toLowerCase();

  let classes =
    "bg-white/[0.05] text-white/40";

  if (
    normalized.includes("completed") ||
    normalized.includes("processed") ||
    normalized === "success" ||
    normalized === "successful"
  ) {
    classes =
      "bg-emerald-400/10 text-emerald-300";
  } else if (
    normalized.includes("rejected") ||
    normalized.includes("failed") ||
    normalized.includes("cancelled") ||
    normalized.includes("canceled")
  ) {
    classes =
      "bg-red-400/10 text-red-300";
  } else if (
    normalized.includes("approved")
  ) {
    classes =
      "bg-blue-400/10 text-blue-300";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review") ||
    normalized.includes("processing")
  ) {
    classes =
      "bg-amber-400/10 text-amber-300";
  }

  return (
    <span
      className={`inline-flex w-fit shrink-0 rounded-full border border-white/[0.05] px-3 py-1.5 text-[8px] font-black uppercase tracking-wide ${classes}`}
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
    <div className="mt-5 space-y-2.5">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[70px] animate-pulse rounded-[18px] bg-white/[0.045]"
        />
      ))}
    </div>
  );
}

function WithdrawalHistorySkeleton() {
  return (
    <div className="space-y-2.5">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[108px] animate-pulse rounded-[20px] bg-white/[0.04]"
        />
      ))}
    </div>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyWithdrawals() {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-[21px] border border-dashed border-white/[0.08] bg-white/[0.02] px-5">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-violet-500/10 text-lg font-black text-violet-300">
          ₦
        </div>

        <p className="mt-4 text-sm font-black text-white/70">
          No withdrawals yet
        </p>

        <p className="mt-1 text-[10px] leading-5 text-white/25">
          Your withdrawal requests will appear here after
          you make your first request.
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
  if (!wallet) {
    return 0;
  }

  switch (balanceType) {
    case "TASK":
      return toNumber(wallet.task_balance);

    case "INVESTMENT":
      return toNumber(
        wallet.investment_balance,
      );

    case "MAIN":
    default:
      return toNumber(
        wallet.main_balance,
      );
  }
}

function formatNaira(amount: number): string {
  const safeAmount = Number.isFinite(amount)
    ? amount
    : 0;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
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
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase(),
    );
}

function formatStatus(status: string): string {
  return String(status || "Unknown")
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase(),
    );
}

function maskAccountNumber(
  accountNumber: string,
): string {
  const clean = accountNumber.replace(
    /\s/g,
    "",
  );

  if (clean.length <= 4) {
    return "*".repeat(clean.length);
  }

  return (
    "*".repeat(clean.length - 4) +
    clean.slice(-4)
  );
}

