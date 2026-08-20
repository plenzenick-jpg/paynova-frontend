"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  createDeposit,
  confirmDeposit,
  getDepositAccount,
  getMyDeposits,
  Deposit,
  DepositAccount,
} from "@/lib/api";

type DepositStep =
  | "amount"
  | "payment"
  | "confirmation"
  | "success";

export default function DepositPage() {
  const [account, setAccount] =
    useState<DepositAccount | null>(null);

  const [deposits, setDeposits] = useState<Deposit[]>(
    [],
  );

  const [amount, setAmount] = useState("");
  const [paymentReference, setPaymentReference] =
    useState("");

  const [currentDeposit, setCurrentDeposit] =
    useState<Deposit | null>(null);

  const [step, setStep] =
    useState<DepositStep>("amount");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [copiedField, setCopiedField] =
    useState<string | null>(null);

  useEffect(() => {
    async function loadDepositData() {
      try {
        setLoading(true);
        setError("");

        const [
          accountData,
          depositsData,
        ] = await Promise.all([
          getDepositAccount(),
          getMyDeposits(),
        ]);

        setAccount(accountData);
        setDeposits(depositsData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load deposit information.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadDepositData();
  }, []);

  async function handleCreateDeposit() {
    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    if (!amount.trim()) {
      setError("Enter the amount you want to deposit.");
      return;
    }

    if (!Number.isFinite(numericAmount)) {
      setError("Enter a valid deposit amount.");
      return;
    }

    if (numericAmount <= 0) {
      setError("Deposit amount must be greater than ₦0.");
      return;
    }

    try {
      setSubmitting(true);

      const deposit = await createDeposit(
        numericAmount,
      );

      setCurrentDeposit(deposit);
      setStep("payment");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your deposit.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmPayment() {
    setError("");
    setSuccess("");

    if (!currentDeposit) {
      setError(
        "No active deposit was found.",
      );
      return;
    }

    if (!paymentReference.trim()) {
      setError(
        "Enter the payment reference used for the transfer.",
      );
      return;
    }

    try {
      setSubmitting(true);

      const deposit = await confirmDeposit(
        currentDeposit.id,
        paymentReference.trim(),
      );

      setCurrentDeposit(deposit);

      setDeposits((previous) => {
        const exists = previous.some(
          (item) => item.id === deposit.id,
        );

        if (exists) {
          return previous.map((item) =>
            item.id === deposit.id
              ? deposit
              : item,
          );
        }

        return [deposit, ...previous];
      });

      setStep("success");
      setSuccess(
        "Your payment confirmation has been submitted successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to confirm your payment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetDeposit() {
    setAmount("");
    setPaymentReference("");
    setCurrentDeposit(null);
    setError("");
    setSuccess("");
    setStep("amount");
  }

  async function copyValue(
    value: string,
    field: string,
  ) {
    try {
      await navigator.clipboard.writeText(value);

      setCopiedField(field);

      window.setTimeout(() => {
        setCopiedField(null);
      }, 1800);
    } catch {
      setError(
        "Unable to copy this value. Please copy it manually.",
      );
    }
  }

  const latestDeposits = deposits.slice(0, 5);

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#0a1020]">
      <div className="mx-auto max-w-[1180px] px-5 py-7 sm:px-8 lg:py-10">

        {/* HEADER */}

        <section>
          <Link
            href="/wallet"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 transition hover:text-gray-900"
          >
            <span>←</span>
            Back to wallet
          </Link>

          <div className="mt-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#635BFF]">
              Fund your wallet
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
              Deposit funds
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
              Add money to your PayNova wallet using the
              provided bank account details.
            </p>
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            <span className="font-black">!</span>

            <p>{error}</p>
          </div>
        )}

        {/* SUCCESS */}

        {success && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
            <span className="font-black">✓</span>

            <p>{success}</p>
          </div>
        )}

        {/* PROGRESS */}

        <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2">
          <StepIndicator
            number="1"
            label="Amount"
            active={step === "amount"}
            completed={
              step !== "amount"
            }
          />

          <StepLine />

          <StepIndicator
            number="2"
            label="Payment"
            active={step === "payment"}
            completed={
              step === "confirmation" ||
              step === "success"
            }
          />

          <StepLine />

          <StepIndicator
            number="3"
            label="Confirm"
            active={step === "confirmation"}
            completed={step === "success"}
          />

          <StepLine />

          <StepIndicator
            number="4"
            label="Complete"
            active={step === "success"}
            completed={false}
          />
        </div>

        {/* MAIN */}

        <section className="mt-7 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">

          {/* PRIMARY CARD */}

          <div className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

            {/* AMOUNT */}

            {step === "amount" && (
              <>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#635BFF]">
                    Step 1
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-tight">
                    How much would you like to deposit?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    Enter the amount you intend to transfer
                    into your PayNova deposit account.
                  </p>
                </div>

                <div className="mt-8">
                  <label
                    htmlFor="deposit-amount"
                    className="text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    Deposit amount
                  </label>

                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-gray-400">
                      ₦
                    </span>

                    <input
                      id="deposit-amount"
                      type="number"
                      inputMode="decimal"
                      min="1"
                      step="0.01"
                      value={amount}
                      onChange={(event) =>
                        setAmount(
                          event.target.value,
                        )
                      }
                      placeholder="0.00"
                      disabled={submitting}
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-4 pl-10 pr-4 text-xl font-black outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-2">
                  {[5000, 10000, 20000].map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setAmount(
                            String(preset),
                          )
                        }
                        disabled={submitting}
                        className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-xs font-black text-gray-600 transition hover:border-[#635BFF]/30 hover:bg-[#635BFF]/5 hover:text-[#635BFF] disabled:opacity-50"
                      >
                        ₦
                        {preset.toLocaleString(
                          "en-NG",
                        )}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCreateDeposit}
                  disabled={submitting}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#635BFF] px-5 py-4 text-sm font-black text-white shadow-lg shadow-[#635BFF]/20 transition hover:-translate-y-0.5 hover:bg-[#554ce8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Spinner />
                      Creating deposit...
                    </>
                  ) : (
                    <>
                      Continue to payment
                      <span>→</span>
                    </>
                  )}
                </button>
              </>
            )}

            {/* PAYMENT */}

            {step === "payment" && (
              <>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#635BFF]">
                    Step 2
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-tight">
                    Make your payment
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    Transfer the exact amount below to the
                    PayNova deposit account.
                  </p>
                </div>

                <div className="mt-7 rounded-2xl bg-gray-950 p-5 text-white">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/40">
                    Amount to transfer
                  </p>

                  <p className="mt-2 text-3xl font-black">
                    {formatNaira(
                      Number(
                        currentDeposit?.amount ??
                          amount,
                      ),
                    )}
                  </p>

                  {currentDeposit?.reference && (
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p className="text-[10px] font-black uppercase tracking-wider text-white/40">
                        Deposit reference
                      </p>

                      <p className="mt-1 break-all text-sm font-bold text-white/80">
                        {currentDeposit.reference}
                      </p>
                    </div>
                  )}
                </div>

                {loading ? (
                  <div className="mt-5 h-52 animate-pulse rounded-2xl bg-gray-100" />
                ) : account ? (
                  <BankAccountCard
                    account={account}
                    copiedField={copiedField}
                    onCopy={copyValue}
                  />
                ) : (
                  <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-700">
                    Deposit account details are currently
                    unavailable.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setStep("confirmation")
                  }
                  disabled={submitting}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#635BFF] px-5 py-4 text-sm font-black text-white shadow-lg shadow-[#635BFF]/20 transition hover:bg-[#554ce8] disabled:opacity-60"
                >
                  I have made the payment
                  <span>→</span>
                </button>

                <button
                  type="button"
                  onClick={resetDeposit}
                  className="mt-3 w-full rounded-2xl px-5 py-3 text-xs font-bold text-gray-400 transition hover:bg-gray-50 hover:text-gray-700"
                >
                  Cancel deposit
                </button>
              </>
            )}

            {/* CONFIRMATION */}

            {step === "confirmation" && (
              <>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#635BFF]">
                    Step 3
                  </p>

                  <h2 className="mt-2 text-2xl font-black tracking-tight">
                    Confirm your payment
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    Enter the payment reference from your
                    transfer so the deposit can be reviewed.
                  </p>
                </div>

                <div className="mt-7 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400">
                      Deposit amount
                    </span>

                    <span className="text-sm font-black">
                      {formatNaira(
                        Number(
                          currentDeposit?.amount ??
                            amount,
                        ),
                      )}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400">
                      Status
                    </span>

                    <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-black text-amber-600">
                      Pending confirmation
                    </span>
                  </div>
                </div>

                <div className="mt-7">
                  <label
                    htmlFor="payment-reference"
                    className="text-xs font-black uppercase tracking-wider text-gray-500"
                  >
                    Payment reference
                  </label>

                  <input
                    id="payment-reference"
                    type="text"
                    value={paymentReference}
                    onChange={(event) =>
                      setPaymentReference(
                        event.target.value,
                      )
                    }
                    placeholder="Enter your transfer reference"
                    disabled={submitting}
                    className="mt-2 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-4 text-sm font-semibold outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10 disabled:opacity-60"
                  />

                  <p className="mt-2 text-xs leading-5 text-gray-400">
                    Use the exact reference provided by your
                    bank or payment provider.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  disabled={submitting}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#635BFF] px-5 py-4 text-sm font-black text-white shadow-lg shadow-[#635BFF]/20 transition hover:bg-[#554ce8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Spinner />
                      Confirming payment...
                    </>
                  ) : (
                    <>
                      Confirm payment
                      <span>→</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStep("payment")
                  }
                  disabled={submitting}
                  className="mt-3 w-full rounded-2xl px-5 py-3 text-xs font-bold text-gray-400 transition hover:bg-gray-50 hover:text-gray-700"
                >
                  ← Back to payment details
                </button>
              </>
            )}

            {/* SUCCESS */}

            {step === "success" && (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-3xl font-black text-emerald-600">
                  ✓
                </div>

                <p className="mt-6 text-xs font-black uppercase tracking-[0.18em] text-emerald-600">
                  Deposit submitted
                </p>

                <h2 className="mt-2 text-3xl font-black tracking-[-0.04em]">
                  Payment received for review
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
                  Your deposit confirmation has been
                  submitted. Your wallet will be updated once
                  the payment has been reviewed and approved.
                </p>

                {currentDeposit && (
                  <div className="mx-auto mt-7 max-w-md rounded-2xl bg-gray-50 p-5 text-left">
                    <InfoRow
                      label="Amount"
                      value={formatNaira(
                        Number(
                          currentDeposit.amount,
                        ),
                      )}
                    />

                    <InfoRow
                      label="Reference"
                      value={
                        currentDeposit.reference
                      }
                    />

                    <InfoRow
                      label="Status"
                      value={
                        currentDeposit.status
                      }
                    />
                  </div>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Link
                    href="/wallet"
                    className="rounded-2xl bg-gray-950 px-6 py-3.5 text-xs font-black text-white transition hover:bg-gray-800"
                  >
                    Back to wallet
                  </Link>

                  <button
                    type="button"
                    onClick={resetDeposit}
                    className="rounded-2xl border border-gray-200 bg-white px-6 py-3.5 text-xs font-black text-gray-700 transition hover:bg-gray-50"
                  >
                    Make another deposit
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SIDEBAR */}

          <aside className="space-y-5">

            {/* SECURITY */}

            <div className="rounded-[26px] border border-gray-200 bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#635BFF]/10 text-lg font-black text-[#635BFF]">
                ✓
              </div>

              <h3 className="mt-4 text-lg font-black">
                Deposit securely
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                Always verify the account details displayed
                in PayNova before making a transfer.
              </p>

              <div className="mt-5 space-y-3">
                <SecurityItem text="Check the bank name" />
                <SecurityItem text="Check the account number" />
                <SecurityItem text="Transfer the exact amount" />
                <SecurityItem text="Keep your payment reference" />
              </div>
            </div>

            {/* RECENT DEPOSITS */}

            <div className="rounded-[26px] border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black">
                    Recent deposits
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    Your latest deposit activity.
                  </p>
                </div>

                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-black text-gray-500">
                  {deposits.length}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {latestDeposits.length === 0 ? (
                  <p className="py-5 text-center text-xs text-gray-400">
                    No deposits yet.
                  </p>
                ) : (
                  latestDeposits.map((deposit) => (
                    <Link
                      key={deposit.id}
                      href={`/deposit/${deposit.id}`}
                      className="block rounded-xl border border-gray-100 bg-gray-50 p-3 transition hover:border-[#635BFF]/20 hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-black">
                          {formatNaira(
                            Number(
                              deposit.amount,
                            ),
                          )}
                        </span>

                        <StatusBadge
                          status={
                            deposit.status
                          }
                        />
                      </div>

                      <p className="mt-1 truncate text-[10px] text-gray-400">
                        {deposit.reference}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function BankAccountCard({
  account,
  copiedField,
  onCopy,
}: {
  account: DepositAccount;
  copiedField: string | null;
  onCopy: (
    value: string,
    field: string,
  ) => void;
}) {
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200">
      <div className="bg-gray-50 px-5 py-4">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
          PayNova deposit account
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        <CopyRow
          label="Bank name"
          value={account.bank_name}
          field="bank"
          copiedField={copiedField}
          onCopy={onCopy}
        />

        <CopyRow
          label="Account name"
          value={account.account_name}
          field="name"
          copiedField={copiedField}
          onCopy={onCopy}
        />

        <CopyRow
          label="Account number"
          value={account.account_number}
          field="number"
          copiedField={copiedField}
          onCopy={onCopy}
        />
      </div>
    </div>
  );
}

function CopyRow({
  label,
  value,
  field,
  copiedField,
  onCopy,
}: {
  label: string;
  value: string;
  field: string;
  copiedField: string | null;
  onCopy: (
    value: string,
    field: string,
  ) => void;
}) {
  const copied = copiedField === field;

  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-all text-sm font-black text-gray-900">
          {value}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onCopy(value, field)}
        className="shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-[10px] font-black text-gray-600 transition hover:bg-[#635BFF]/10 hover:text-[#635BFF]"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function StepIndicator({
  number,
  label,
  active,
  completed,
}: {
  number: string;
  label: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <div
        className={`flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-black ${
          active
            ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
            : completed
              ? "bg-emerald-500 text-white"
              : "bg-gray-200 text-gray-500"
        }`}
      >
        {completed ? "✓" : number}
      </div>

      <span
        className={`text-xs font-bold ${
          active
            ? "text-gray-900"
            : "text-gray-400"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function StepLine() {
  return (
    <div className="h-px min-w-5 flex-1 bg-gray-200" />
  );
}

function SecurityItem({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-black text-emerald-600">
        ✓
      </span>

      {text}
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-200 py-3 last:border-0 last:pb-0 first:pt-0">
      <span className="text-xs font-bold text-gray-400">
        {label}
      </span>

      <span className="max-w-[65%] break-all text-right text-xs font-black text-gray-800">
        {value}
      </span>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized = status.toLowerCase();

  let className =
    "bg-gray-100 text-gray-500";

  if (
    normalized.includes("approved") ||
    normalized.includes("completed") ||
    normalized.includes("success")
  ) {
    className =
      "bg-emerald-50 text-emerald-600";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    className =
      "bg-amber-50 text-amber-600";
  } else if (
    normalized.includes("reject") ||
    normalized.includes("fail")
  ) {
    className =
      "bg-red-50 text-red-600";
  }

  return (
    <span
      className={`rounded-full px-2 py-1 text-[9px] font-black ${className}`}
    >
      {status}
    </span>
  );
}

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
  );
}

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}