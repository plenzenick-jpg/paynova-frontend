"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Landmark,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
  CreditCard,
  CircleDollarSign,
  Clock3,
  ExternalLink,
} from "lucide-react";

import {
  createDeposit,
  confirmDeposit,
  getDepositAccount,
  getMyDeposits,
  type Deposit,
  type DepositAccount,
} from "@/lib/api";

type DepositStep =
  | "amount"
  | "payment"
  | "confirmation"
  | "success";

export default function DepositPage() {
  const [account, setAccount] =
    useState<DepositAccount | null>(null);

  const [deposits, setDeposits] = useState<Deposit[]>([]);

  const [amount, setAmount] = useState("");
  const [paymentReference, setPaymentReference] =
    useState("");

  const [currentDeposit, setCurrentDeposit] =
    useState<Deposit | null>(null);

  const [step, setStep] =
    useState<DepositStep>("amount");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] =
    useState(false);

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
      setError(
        "Enter the amount you want to deposit.",
      );
      return;
    }

    if (!Number.isFinite(numericAmount)) {
      setError("Enter a valid deposit amount.");
      return;
    }

    if (numericAmount <= 0) {
      setError(
        "Deposit amount must be greater than ₦0.",
      );
      return;
    }

    try {
      setSubmitting(true);

      const deposit =
        await createDeposit(numericAmount);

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
      setError("No active deposit was found.");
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

      const deposit =
        await confirmDeposit(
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

  const pendingCount = useMemo(
    () =>
      deposits.filter((deposit) => {
        const status =
          deposit.status.toLowerCase();

        return (
          status.includes("pending") ||
          status.includes("review")
        );
      }).length,
    [deposits],
  );

  return (
    <main className="min-h-screen bg-[#f4f8f6] text-[#102018]">
      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#0ca968]/[0.035] blur-3xl" />
        <div className="absolute -right-40 top-40 h-96 w-96 rounded-full bg-[#087f4e]/[0.025] blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* HEADER */}
        <header className="mb-7">
          <Link
            href="/wallet"
            className="group inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold text-[#6d7d75] transition hover:bg-white hover:text-[#087f4e]"
          >
            <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />
            Back to wallet
          </Link>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#0ca968]/15 bg-[#0ca968]/[0.07] px-3.5 py-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0ca968]/10">
                  <Wallet className="h-3 w-3 text-[#07894f]" />
                </span>

                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#07894f]">
                  Wallet funding
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.05em] text-[#102018] sm:text-4xl lg:text-[44px]">
                Deposit funds
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#718078] sm:text-[15px]">
                Fund your PayNova wallet securely and
                continue using your balance across the
                platform.
              </p>
            </div>

            {/* PREMIUM SECURITY HEADER CARD */}
            <div className="hidden min-w-[260px] overflow-hidden rounded-[24px] border border-[#dbe8e1] bg-white shadow-[0_18px_50px_rgba(16,40,28,0.06)] sm:block">
              <div className="relative p-4">
                <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-[#0ca968]/10 blur-2xl" />

                <div className="relative flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5f8ed]">
                    <ShieldCheck className="h-5 w-5 text-[#07894f]" />
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#98a69f]">
                      Secure funding
                    </p>

                    <p className="mt-1 text-sm font-black text-[#23372d]">
                      Protected by PayNova
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#edf2ef] pt-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0ca968]" />

                  <span className="text-[10px] font-bold text-[#77867f]">
                    Secure deposit verification
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-[20px] border border-[#f2cecc] bg-white px-4 py-4 shadow-[0_10px_35px_rgba(180,35,24,0.045)] sm:px-5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#fee7e5]">
              <X className="h-4 w-4 text-[#b42318]" />
            </div>

            <div className="pt-0.5">
              <p className="text-sm font-black text-[#9f241b]">
                Something went wrong
              </p>

              <p className="mt-0.5 text-xs leading-5 text-[#b42318]/75">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* SUCCESS */}
        {success && step !== "success" && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-[20px] border border-[#bde6ce] bg-white px-4 py-4 shadow-[0_10px_35px_rgba(8,127,78,0.04)] sm:px-5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#dff7e9]">
              <Check className="h-4 w-4 text-[#07894f]" />
            </div>

            <p className="pt-1 text-xs font-bold text-[#087443] sm:text-sm">
              {success}
            </p>
          </div>
        )}

        {/* PREMIUM STEPPER */}
        <DepositStepper step={step} />

        {/* MAIN GRID */}
        <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(310px,0.65fr)] lg:items-start">
          {/* MAIN DASHBOARD CARD */}
          <div className="overflow-hidden rounded-[30px] border border-[#dbe7e0] bg-white shadow-[0_20px_65px_rgba(16,40,28,0.065)]">
            {/* TOP ACCENT */}
            <div className="h-1 w-full bg-gradient-to-r from-[#087f4e] via-[#0ca968] to-[#55d79b]" />

            {/* AMOUNT */}
            {step === "amount" && (
              <div className="p-5 sm:p-8 lg:p-9">
                <SectionHeading
                  eyebrow="Step 1 · Deposit amount"
                  title="How much would you like to deposit?"
                  description="Choose the amount you want to add to your PayNova wallet."
                />

                {/* PREMIUM AMOUNT CARD */}
                <div className="mt-8 rounded-[26px] border border-[#dfe9e3] bg-gradient-to-br from-[#fbfdfc] to-[#f4f9f6] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#829089]">
                        Deposit amount
                      </p>

                      <p className="mt-1 text-xs font-semibold text-[#a0aca6]">
                        Enter your transfer amount
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                      <CircleDollarSign className="h-5 w-5 text-[#07894f]" />
                    </div>
                  </div>

                  <div className="relative mt-5">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-[#7d8c84]">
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
                        setAmount(event.target.value)
                      }
                      placeholder="0.00"
                      disabled={submitting}
                      className="h-[72px] w-full rounded-[20px] border border-[#d9e4de] bg-white py-4 pl-11 pr-5 text-2xl font-black tracking-tight text-[#102018] outline-none transition placeholder:text-[#d0d8d4] focus:border-[#0ca968] focus:ring-4 focus:ring-[#0ca968]/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>

                  {/* PRESETS */}
                  <div className="mt-5">
                    <div className="mb-2.5 flex items-center justify-between">
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a69f]">
                        Quick select
                      </p>

                      <span className="text-[9px] font-semibold text-[#a6b0ab]">
                        NGN
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[5000, 10000, 20000].map(
                        (preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              setAmount(String(preset))
                            }
                            disabled={submitting}
                            className="min-h-11 rounded-xl border border-[#dce6e1] bg-white px-2 text-xs font-black text-[#52635a] transition hover:-translate-y-0.5 hover:border-[#0ca968]/30 hover:bg-[#ecfaf3] hover:text-[#07894f] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            ₦
                            {preset.toLocaleString(
                              "en-NG",
                            )}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>

                {/* INFO */}
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e1ebe5] bg-[#f8faf9] p-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#07894f]" />

                  <p className="text-xs leading-5 text-[#718078]">
                    Your deposit will remain pending until
                    your payment is confirmed and reviewed.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCreateDeposit}
                  disabled={submitting}
                  className="mt-7 flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-[#087f4e] px-5 py-4 text-sm font-black text-white shadow-[0_12px_28px_rgba(8,127,78,0.2)] transition hover:-translate-y-0.5 hover:bg-[#066d43] hover:shadow-[0_16px_35px_rgba(8,127,78,0.24)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 sm:max-w-md"
                >
                  {submitting ? (
                    <>
                      <Spinner />
                      Creating deposit...
                    </>
                  ) : (
                    <>
                      Continue to payment
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* PAYMENT */}
            {step === "payment" && (
              <div className="p-5 sm:p-8 lg:p-9">
                <SectionHeading
                  eyebrow="Step 2 · Payment"
                  title="Make your payment"
                  description="Transfer the exact amount to the PayNova deposit account below."
                />

                {/* PREMIUM PAYMENT HERO */}
                <div className="relative mt-7 overflow-hidden rounded-[26px] bg-[#0b2118] p-5 text-white sm:p-6">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#0ca968]/15 blur-3xl" />

                  <div className="absolute bottom-0 left-1/3 h-24 w-24 rounded-full bg-[#0ca968]/10 blur-3xl" />

                  <div className="relative">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/40">
                          Amount to transfer
                        </p>

                        <p className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-[36px]">
                          {formatNaira(
                            Number(
                              currentDeposit?.amount ??
                                amount,
                            ),
                          )}
                        </p>
                      </div>

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]">
                        <Landmark className="h-5 w-5 text-[#54d99a]" />
                      </div>
                    </div>

                    {currentDeposit?.reference && (
                      <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/35">
                            Deposit reference
                          </p>

                          <p className="mt-1 break-all text-xs font-bold text-white/70">
                            {currentDeposit.reference}
                          </p>
                        </div>

                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0ca968]/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-[#55d99b]">
                          <Clock3 className="h-3 w-3" />
                          Pending
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {loading ? (
                  <DepositAccountSkeleton />
                ) : account ? (
                  <BankAccountCard
                    account={account}
                    copiedField={copiedField}
                    onCopy={copyValue}
                  />
                ) : (
                  <div className="mt-5 rounded-[22px] border border-[#f0d99a] bg-[#fffaf0] p-5 text-sm text-[#8a6500]">
                    <div className="flex gap-3">
                      <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />

                      <div>
                        <p className="font-black">
                          Deposit account unavailable
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#8a6500]/80">
                          The deposit account details are
                          currently unavailable. Please try
                          again shortly.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-5 rounded-[20px] border border-[#dce9e2] bg-[#f7faf8] p-4">
                  <div className="flex gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#07894f]" />

                    <div>
                      <p className="text-xs font-black text-[#34483d]">
                        Before you transfer
                      </p>

                      <p className="mt-1 text-xs leading-5 text-[#78867f]">
                        Verify the bank name, account name and
                        account number carefully.
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setStep("confirmation")
                  }
                  disabled={submitting}
                  className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-[#087f4e] px-5 py-4 text-sm font-black text-white shadow-[0_12px_28px_rgba(8,127,78,0.18)] transition hover:-translate-y-0.5 hover:bg-[#066d43] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  I have made the payment
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={resetDeposit}
                  disabled={submitting}
                  className="mt-3 flex min-h-11 w-full items-center justify-center rounded-2xl px-5 py-3 text-xs font-bold text-[#7b8982] transition hover:bg-[#f5f8f6] hover:text-[#34483d]"
                >
                  Cancel deposit
                </button>
              </div>
            )}

            {/* CONFIRMATION */}
            {step === "confirmation" && (
              <div className="p-5 sm:p-8 lg:p-9">
                <SectionHeading
                  eyebrow="Step 3 · Confirmation"
                  title="Confirm your payment"
                  description="Enter the payment reference from your transfer so your deposit can be reviewed."
                />

                {/* SUMMARY CARD */}
                <div className="mt-7 rounded-[24px] border border-[#dce8e2] bg-gradient-to-br from-[#f8fbf9] to-[#f1f7f4] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a69f]">
                        Deposit amount
                      </p>

                      <p className="mt-1 text-xl font-black text-[#102018]">
                        {formatNaira(
                          Number(
                            currentDeposit?.amount ??
                              amount,
                          ),
                        )}
                      </p>
                    </div>

                    <StatusBadge status="Pending confirmation" />
                  </div>

                  {currentDeposit?.reference && (
                    <div className="mt-5 border-t border-[#dce7e1] pt-4">
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a69f]">
                        Deposit reference
                      </p>

                      <p className="mt-1 break-all text-xs font-bold text-[#34483d]">
                        {currentDeposit.reference}
                      </p>
                    </div>
                  )}
                </div>

                {/* REFERENCE INPUT */}
                <div className="mt-7">
                  <label
                    htmlFor="payment-reference"
                    className="text-xs font-black uppercase tracking-[0.12em] text-[#596a61]"
                  >
                    Payment reference
                  </label>

                  <div className="relative mt-2">
                    <CreditCard className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa7a0]" />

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
                      autoComplete="off"
                      className="h-14 w-full rounded-[18px] border border-[#dce6e1] bg-[#f8faf9] pl-11 pr-4 text-sm font-semibold text-[#102018] outline-none transition placeholder:text-[#b7c2bc] focus:border-[#0ca968] focus:bg-white focus:ring-4 focus:ring-[#0ca968]/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>

                  <p className="mt-2 text-xs leading-5 text-[#98a69f]">
                    Use the exact reference provided by your
                    bank or payment provider.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  disabled={submitting}
                  className="mt-7 flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-[#087f4e] px-5 py-4 text-sm font-black text-white shadow-[0_12px_28px_rgba(8,127,78,0.18)] transition hover:-translate-y-0.5 hover:bg-[#066d43] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Spinner />
                      Confirming payment...
                    </>
                  ) : (
                    <>
                      Confirm payment
                      <Check className="h-4 w-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStep("payment")
                  }
                  disabled={submitting}
                  className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold text-[#7b8982] transition hover:bg-[#f5f8f6] hover:text-[#34483d]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to payment details
                </button>
              </div>
            )}

            {/* SUCCESS */}
            {step === "success" && (
              <div className="relative overflow-hidden px-5 py-12 text-center sm:px-8 sm:py-16">
                <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-[#0ca968]/[0.06] blur-3xl" />

                <div className="relative">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[30px] bg-[#e6f8ee] shadow-[0_15px_45px_rgba(8,127,78,0.08)]">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#d7f4e4]">
                      <CheckCircle2 className="h-8 w-8 text-[#07894f]" />
                    </div>
                  </div>

                  <p className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-[#07894f]">
                    Deposit submitted
                  </p>

                  <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#102018] sm:text-4xl">
                    Payment received for review
                  </h2>

                  <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#718078]">
                    Your deposit confirmation has been
                    submitted successfully. Your wallet will
                    be updated once the payment has been
                    reviewed and approved.
                  </p>

                  {currentDeposit && (
                    <div className="mx-auto mt-8 max-w-md overflow-hidden rounded-[24px] border border-[#dce8e2] bg-[#f7faf8] p-5 text-left">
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

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Link
                      href="/wallet"
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[17px] bg-[#087f4e] px-6 py-3.5 text-xs font-black text-white shadow-[0_12px_28px_rgba(8,127,78,0.16)] transition hover:-translate-y-0.5 hover:bg-[#066d43]"
                    >
                      Back to wallet
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={resetDeposit}
                      className="min-h-12 rounded-[17px] border border-[#dce6e1] bg-white px-6 py-3.5 text-xs font-black text-[#52635a] transition hover:bg-[#f5f8f6]"
                    >
                      Make another deposit
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-5">
            {/* PREMIUM WALLET SNAPSHOT */}
            <div className="relative overflow-hidden rounded-[28px] bg-[#0b2118] p-5 text-white shadow-[0_20px_55px_rgba(16,40,28,0.12)] sm:p-6">
              <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#0ca968]/15 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.07]">
                    <Wallet className="h-5 w-5 text-[#55d99b]" />
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-white/50">
                    Wallet
                  </span>
                </div>

                <p className="mt-6 text-[9px] font-black uppercase tracking-[0.17em] text-white/35">
                  Deposit activity
                </p>

                <div className="mt-2 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-3xl font-black tracking-[-0.04em]">
                      {deposits.length}
                    </p>

                    <p className="mt-1 text-[10px] font-semibold text-white/40">
                      Total deposits
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-black text-[#55d99b]">
                      {pendingCount}
                    </p>

                    <p className="text-[10px] font-semibold text-white/40">
                      Pending
                    </p>
                  </div>
                </div>

                <div className="mt-5 h-px bg-white/10" />

                <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-white/45">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#55d99b]" />
                  Secure transaction processing
                </div>
              </div>
            </div>

            {/* SECURITY CARD */}
            <div className="rounded-[28px] border border-[#dce8e2] bg-white p-5 shadow-[0_15px_45px_rgba(16,40,28,0.045)] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5f8ed]">
                  <LockKeyhole className="h-5 w-5 text-[#07894f]" />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a69f]">
                    Security
                  </p>

                  <h3 className="mt-0.5 text-lg font-black tracking-tight text-[#102018]">
                    Deposit securely
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-[#829089]">
                Protect your funds by checking every payment
                detail before making a transfer.
              </p>

              <div className="mt-5 space-y-3">
                <SecurityItem text="Verify the bank name" />
                <SecurityItem text="Verify the account number" />
                <SecurityItem text="Transfer the exact amount" />
                <SecurityItem text="Keep your payment reference" />
              </div>
            </div>

            {/* RECENT DEPOSITS */}
            <div className="rounded-[28px] border border-[#dce8e2] bg-white p-5 shadow-[0_15px_45px_rgba(16,40,28,0.045)] sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a69f]">
                    Activity
                  </p>

                  <h3 className="mt-1 text-lg font-black tracking-tight text-[#102018]">
                    Recent deposits
                  </h3>

                  <p className="mt-1 text-xs text-[#98a69f]">
                    Your latest deposit activity.
                  </p>
                </div>

                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#eef5f1] px-2 text-[10px] font-black text-[#607168]">
                  {deposits.length}
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                {latestDeposits.length === 0 ? (
                  <div className="rounded-[20px] border border-dashed border-[#dfe8e3] px-4 py-8 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1f5f3]">
                      <Wallet className="h-4 w-4 text-[#94a29b]" />
                    </div>

                    <p className="mt-3 text-xs font-bold text-[#829089]">
                      No deposits yet.
                    </p>

                    <p className="mt-1 text-[10px] text-[#a4afa9]">
                      Your activity will appear here.
                    </p>
                  </div>
                ) : (
                  latestDeposits.map(
                    (deposit) => (
                      <Link
                        key={deposit.id}
                        href={`/deposit/${deposit.id}`}
                        className="group block rounded-[18px] border border-transparent bg-[#f7faf8] p-3.5 transition hover:border-[#c6e8d5] hover:bg-white hover:shadow-[0_8px_25px_rgba(16,40,28,0.04)]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e4f7ec]">
                              <ArrowRight className="h-4 w-4 -rotate-45 text-[#07894f]" />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-black text-[#25372e]">
                                {formatNaira(
                                  Number(
                                    deposit.amount,
                                  ),
                                )}
                              </p>

                              <p className="mt-0.5 truncate text-[9px] font-semibold text-[#9aa69f]">
                                {deposit.reference}
                              </p>
                            </div>
                          </div>

                          <StatusBadge
                            status={
                              deposit.status
                            }
                          />
                        </div>
                      </Link>
                    ),
                  )
                )}
              </div>

              {deposits.length > 5 && (
                <Link
                  href="/transactions"
                  className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-[#f5f8f6] py-3 text-[10px] font-black text-[#07894f] transition hover:bg-[#e9f7ef]"
                >
                  View all activity
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>

            {/* HELP CARD */}
            <div className="relative overflow-hidden rounded-[28px] border border-[#ccebd9] bg-[#edfaf3] p-5 sm:p-6">
              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#0ca968]/10 blur-2xl" />

              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm">
                    <Sparkles className="h-4 w-4 text-[#07894f]" />
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#6d8c7c]">
                      Support
                    </p>

                    <p className="mt-0.5 text-sm font-black text-[#174a34]">
                      Need help?
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-5 text-[#527263]">
                  If you experience an issue with your deposit,
                  contact PayNova support before making another
                  transfer.
                </p>

                <Link
                  href="/support"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-[10px] font-black text-[#07894f] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  Contact support
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* STEP INDICATOR */
/* -------------------------------------------------------------------------- */

function DepositStepper({
  step,
}: {
  step: DepositStep;
}) {
  const steps = [
    {
      key: "amount",
      number: "1",
      label: "Amount",
    },
    {
      key: "payment",
      number: "2",
      label: "Payment",
    },
    {
      key: "confirmation",
      number: "3",
      label: "Confirm",
    },
    {
      key: "success",
      number: "4",
      label: "Complete",
    },
  ] as const;

  const currentIndex = steps.findIndex(
    (item) => item.key === step,
  );

  return (
    <div className="rounded-[22px] border border-[#dce8e2] bg-white p-3 shadow-[0_10px_35px_rgba(16,40,28,0.04)] sm:p-4">
      <div className="flex items-center">
        {steps.map((item, index) => {
          const active =
            currentIndex === index;

          const completed =
            currentIndex > index;

          return (
            <div
              key={item.key}
              className="flex min-w-0 flex-1 items-center"
            >
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-black transition ${
                    active
                      ? "bg-[#087f4e] text-white shadow-[0_7px_18px_rgba(8,127,78,0.2)]"
                      : completed
                        ? "bg-[#dff7e9] text-[#07894f]"
                        : "bg-[#f0f4f2] text-[#91a098]"
                  }`}
                >
                  {completed ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    item.number
                  )}
                </div>

                <span
                  className={`hidden truncate text-xs font-bold sm:block ${
                    active
                      ? "text-[#24372d]"
                      : completed
                        ? "text-[#07894f]"
                        : "text-[#98a69f]"
                  }`}
                >
                  {item.label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`mx-2 h-px min-w-3 flex-1 sm:mx-4 ${
                    currentIndex > index
                      ? "bg-[#9ed9b9]"
                      : "bg-[#e5ebe7]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SECTION HEADING */
/* -------------------------------------------------------------------------- */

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
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#07894f]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#102018] sm:text-[29px]">
        {title}
      </h2>

      <p className="mt-2 max-w-xl text-sm leading-6 text-[#829089]">
        {description}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BANK ACCOUNT CARD */
/* -------------------------------------------------------------------------- */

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
    <div className="mt-5 overflow-hidden rounded-[24px] border border-[#dce8e2] bg-white shadow-[0_8px_30px_rgba(16,40,28,0.025)]">
      <div className="relative overflow-hidden border-b border-[#e7eeea] bg-gradient-to-r from-[#f5faf7] to-[#eef8f3] px-5 py-4">
        <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-[#0ca968]/[0.06] blur-2xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
            <Landmark className="h-4 w-4 text-[#07894f]" />
          </div>

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.17em] text-[#7f8e86]">
              PayNova deposit account
            </p>

            <p className="mt-0.5 text-xs font-semibold text-[#52635a]">
              Transfer funds to this account
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-[#edf1ef]">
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

/* -------------------------------------------------------------------------- */
/* COPY ROW */
/* -------------------------------------------------------------------------- */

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
  const copied =
    copiedField === field;

  return (
    <div className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#fbfdfc]">
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#98a69f]">
          {label}
        </p>

        <p className="mt-1 break-all text-sm font-black text-[#1d3026]">
          {value}
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          onCopy(value, field)
        }
        className={`flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[10px] font-black transition ${
          copied
            ? "bg-[#dff7e9] text-[#07894f]"
            : "bg-[#f0f4f2] text-[#607168] hover:bg-[#e3f6eb] hover:text-[#07894f]"
        }`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}

        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SECURITY ITEM */
/* -------------------------------------------------------------------------- */

function SecurityItem({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-xs font-semibold text-[#5f7067]">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#e5f8ed]">
        <Check className="h-3.5 w-3.5 text-[#07894f]" />
      </span>

      <span>{text}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* INFO ROW */
/* -------------------------------------------------------------------------- */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#e0e9e4] py-3 last:border-0 last:pb-0 first:pt-0">
      <span className="text-xs font-bold text-[#8a9991]">
        {label}
      </span>

      <span className="max-w-[65%] break-all text-right text-xs font-black text-[#26392f]">
        {value}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STATUS BADGE */
/* -------------------------------------------------------------------------- */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized =
    status.toLowerCase();

  let className =
    "bg-[#f0f4f2] text-[#63736b]";

  if (
    normalized.includes("approved") ||
    normalized.includes("completed") ||
    normalized.includes("success")
  ) {
    className =
      "bg-[#e4f8ed] text-[#07894f]";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    className =
      "bg-[#fff6dc] text-[#9a6b00]";
  } else if (
    normalized.includes("reject") ||
    normalized.includes("fail")
  ) {
    className =
      "bg-[#ffebeb] text-[#c43232]";
  }

  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wide ${className}`}
    >
      {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* LOADING SKELETON */
/* -------------------------------------------------------------------------- */

function DepositAccountSkeleton() {
  return (
    <div className="mt-5 overflow-hidden rounded-[24px] border border-[#dfe8e3]">
      <div className="h-[76px] animate-pulse bg-[#eef3f0]" />

      <div className="space-y-px bg-[#edf1ef]">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex h-[78px] animate-pulse items-center justify-between bg-white px-5"
          >
            <div className="space-y-2">
              <div className="h-2.5 w-20 rounded bg-[#e8eeeb]" />
              <div className="h-3.5 w-40 rounded bg-[#edf2ef]" />
            </div>

            <div className="h-9 w-14 rounded-xl bg-[#edf2ef]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SPINNER */
/* -------------------------------------------------------------------------- */

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
  );
}

/* -------------------------------------------------------------------------- */
/* CURRENCY */
/* -------------------------------------------------------------------------- */

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}