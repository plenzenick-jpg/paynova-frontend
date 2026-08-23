"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Copy,
  CreditCard,
  ExternalLink,
  Landmark,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
  Zap,
} from "lucide-react";

import {
  confirmDeposit,
  createDeposit,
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

const QUICK_AMOUNTS = [5000, 10000, 20000];

const STEP_ORDER: DepositStep[] = [
  "amount",
  "payment",
  "confirmation",
  "success",
];

export default function DepositPage() {
  const [account, setAccount] =
    useState<DepositAccount | null>(null);

  const [deposits, setDeposits] =
    useState<Deposit[]>([]);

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
    let mounted = true;

    async function loadDepositData() {
      try {
        setLoading(true);
        setError("");

        const [accountData, depositsData] =
          await Promise.all([
            getDepositAccount(),
            getMyDeposits(),
          ]);

        if (!mounted) return;

        setAccount(accountData);
        setDeposits(depositsData);
      } catch (err) {
        if (!mounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load deposit information.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadDepositData();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleCreateDeposit() {
    setError("");
    setSuccess("");

    const trimmedAmount = amount.trim();

    if (!trimmedAmount) {
      setError(
        "Enter the amount you want to deposit.",
      );
      return;
    }

    const numericAmount = Number(trimmedAmount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      setError(
        "Enter a valid deposit amount greater than ₦0.",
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

    const reference =
      paymentReference.trim();

    if (!reference) {
      setError(
        "Enter the payment reference from your transfer.",
      );
      return;
    }

    try {
      setSubmitting(true);

      const deposit = await confirmDeposit(
        currentDeposit.id,
        reference,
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

  const latestDeposits = deposits.slice(0, 4);

  const pendingCount = useMemo(() => {
    return deposits.filter((deposit) => {
      const status =
        deposit.status.toLowerCase();

      return (
        status.includes("pending") ||
        status.includes("review")
      );
    }).length;
  }, [deposits]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#08070d] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#8b5cf6]/[0.08] blur-[120px]" />

        <div className="absolute right-[-180px] top-[20%] h-[500px] w-[500px] rounded-full bg-[#3b82f6]/[0.045] blur-[120px]" />

        <div className="absolute bottom-[-220px] left-[35%] h-[500px] w-[500px] rounded-full bg-[#22c55e]/[0.035] blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pb-12 sm:pt-7 lg:px-8 lg:pt-9">
        {/* HEADER */}
        <header className="mb-7">
          <Link
            href="/wallet"
            className="group inline-flex min-h-10 items-center gap-2 rounded-xl text-xs font-bold text-white/45 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" />
            Back to wallet
          </Link>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#8b5cf6]/20 bg-[#8b5cf6]/[0.08] px-3.5 py-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8b5cf6]/15">
                  <Wallet className="h-3 w-3 text-[#b794ff]" />
                </span>

                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#b794ff]">
                  Wallet funding
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-[48px]">
                Add money to your wallet.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/40 sm:text-[15px]">
                Fund your PayNova wallet securely and keep
                your balance ready for payments, services,
                investments and more.
              </p>
            </div>

            <SecurityHero />
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() => setError("")}
          />
        )}

        {/* SUCCESS */}
        {success && step !== "success" && (
          <Alert
            type="success"
            message={success}
            onClose={() => setSuccess("")}
          />
        )}

        {/* STEPPER */}
        <DepositStepper step={step} />

        {/* MAIN */}
        <section className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_360px] lg:items-start">
          <div className="overflow-hidden rounded-[30px] border border-white/[0.08] bg-[#111017]/90 shadow-[0_30px_100px_rgba(0,0,0,0.28)] backdrop-blur-xl">
            <div className="h-[2px] w-full bg-gradient-to-r from-[#8b5cf6] via-[#a78bfa] to-[#60a5fa]" />

            {step === "amount" && (
              <AmountStep
                amount={amount}
                submitting={submitting}
                onAmountChange={setAmount}
                onContinue={handleCreateDeposit}
              />
            )}

            {step === "payment" && (
              <PaymentStep
                amount={Number(
                  currentDeposit?.amount ?? amount,
                )}
                deposit={currentDeposit}
                account={account}
                loading={loading}
                submitting={submitting}
                copiedField={copiedField}
                onCopy={copyValue}
                onContinue={() =>
                  setStep("confirmation")
                }
                onCancel={resetDeposit}
              />
            )}

            {step === "confirmation" && (
              <ConfirmationStep
                amount={Number(
                  currentDeposit?.amount ?? amount,
                )}
                deposit={currentDeposit}
                paymentReference={paymentReference}
                submitting={submitting}
                onReferenceChange={
                  setPaymentReference
                }
                onConfirm={handleConfirmPayment}
                onBack={() =>
                  setStep("payment")
                }
              />
            )}

            {step === "success" && (
              <SuccessStep
                deposit={currentDeposit}
                onReset={resetDeposit}
              />
            )}
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-5">
            <WalletSnapshot
              total={deposits.length}
              pending={pendingCount}
            />

            <SecurityCard />

            <RecentDeposits
              deposits={latestDeposits}
              total={deposits.length}
            />

            <SupportCard />
          </aside>
        </section>

        {/* MOBILE BOTTOM SPACE */}
        <div className="h-8 lg:hidden" />
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* SECURITY HERO */
/* -------------------------------------------------------------------------- */

function SecurityHero() {
  return (
    <div className="hidden min-w-[270px] overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.035] p-4 backdrop-blur-xl sm:block">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8b5cf6]/10">
          <ShieldCheck className="h-5 w-5 text-[#b794ff]" />
        </div>

        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/30">
            Protected funding
          </p>

          <p className="mt-1 text-sm font-black text-white/85">
            Secure PayNova flow
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3">
        <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />

        <span className="text-[10px] font-bold text-white/35">
          Payment verification enabled
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ALERT */
/* -------------------------------------------------------------------------- */

function Alert({
  type,
  message,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  onClose: () => void;
}) {
  const error = type === "error";

  return (
    <div
      role={error ? "alert" : "status"}
      className={`mb-5 flex items-start gap-3 rounded-[20px] border px-4 py-4 ${
        error
          ? "border-red-500/15 bg-red-500/[0.055]"
          : "border-emerald-500/15 bg-emerald-500/[0.055]"
      }`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          error
            ? "bg-red-500/10"
            : "bg-emerald-500/10"
        }`}
      >
        {error ? (
          <X className="h-4 w-4 text-red-400" />
        ) : (
          <Check className="h-4 w-4 text-emerald-400" />
        )}
      </div>

      <p
        className={`flex-1 pt-1 text-xs font-bold leading-5 ${
          error
            ? "text-red-300"
            : "text-emerald-300"
        }`}
      >
        {message}
      </p>

      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 text-white/25 transition hover:bg-white/5 hover:text-white/60"
        aria-label="Close alert"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* AMOUNT STEP */
/* -------------------------------------------------------------------------- */

function AmountStep({
  amount,
  submitting,
  onAmountChange,
  onContinue,
}: {
  amount: string;
  submitting: boolean;
  onAmountChange: (value: string) => void;
  onContinue: () => void;
}) {
  return (
    <div className="p-5 sm:p-8 lg:p-9">
      <SectionHeading
        eyebrow="Step 01 · Amount"
        title="How much are you adding?"
        description="Choose the amount you want to add to your PayNova wallet."
      />

      <div className="mt-8 rounded-[26px] border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
              Deposit amount
            </p>

            <p className="mt-1 text-xs font-semibold text-white/25">
              Nigerian Naira
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8b5cf6]/10">
            <Wallet className="h-5 w-5 text-[#b794ff]" />
          </div>
        </div>

        <div className="relative mt-5">
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-white/35">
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
              onAmountChange(
                event.target.value,
              )
            }
            placeholder="0.00"
            disabled={submitting}
            className="h-[76px] w-full rounded-[21px] border border-white/[0.08] bg-[#09080d] py-4 pl-12 pr-5 text-3xl font-black tracking-[-0.04em] text-white outline-none transition placeholder:text-white/[0.12] focus:border-[#8b5cf6]/60 focus:ring-4 focus:ring-[#8b5cf6]/10 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
              Quick amount
            </p>

            <span className="text-[9px] font-bold text-white/20">
              NGN
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {QUICK_AMOUNTS.map((preset) => {
              const active =
                amount === String(preset);

              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    onAmountChange(
                      String(preset),
                    )
                  }
                  disabled={submitting}
                  className={`min-h-11 rounded-xl border px-2 text-xs font-black transition ${
                    active
                      ? "border-[#8b5cf6]/40 bg-[#8b5cf6]/10 text-[#c4a7ff]"
                      : "border-white/[0.07] bg-white/[0.025] text-white/45 hover:border-[#8b5cf6]/25 hover:bg-[#8b5cf6]/[0.06] hover:text-white"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  ₦
                  {preset.toLocaleString(
                    "en-NG",
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <InfoNotice>
        Your deposit will remain pending until your payment
        is confirmed and reviewed.
      </InfoNotice>

      <PrimaryButton
        onClick={onContinue}
        disabled={submitting}
        loading={submitting}
        loadingText="Creating deposit..."
        icon={
          <ArrowRight className="h-4 w-4" />
        }
      >
        Continue to payment
      </PrimaryButton>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PAYMENT STEP */
/* -------------------------------------------------------------------------- */

function PaymentStep({
  amount,
  deposit,
  account,
  loading,
  submitting,
  copiedField,
  onCopy,
  onContinue,
  onCancel,
}: {
  amount: number;
  deposit: Deposit | null;
  account: DepositAccount | null;
  loading: boolean;
  submitting: boolean;
  copiedField: string | null;
  onCopy: (
    value: string,
    field: string,
  ) => void;
  onContinue: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="p-5 sm:p-8 lg:p-9">
      <SectionHeading
        eyebrow="Step 02 · Payment"
        title="Make your transfer"
        description="Transfer the exact amount to the PayNova deposit account below."
      />

      <div className="relative mt-7 overflow-hidden rounded-[26px] border border-white/[0.08] bg-gradient-to-br from-[#171324] to-[#0d0c12] p-5 text-white sm:p-6">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#8b5cf6]/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/30">
                Amount to transfer
              </p>

              <p className="mt-2 break-words text-3xl font-black tracking-[-0.05em] sm:text-[38px]">
                {formatNaira(amount)}
              </p>
            </div>

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#8b5cf6]/10">
              <Landmark className="h-5 w-5 text-[#b794ff]" />
            </div>
          </div>

          {deposit?.reference && (
            <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
                  Deposit reference
                </p>

                <p className="mt-1 break-all text-xs font-bold text-white/50">
                  {deposit.reference}
                </p>
              </div>

              <StatusBadge
                status={deposit.status}
              />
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
          onCopy={onCopy}
        />
      ) : (
        <div className="mt-5 rounded-[22px] border border-amber-500/15 bg-amber-500/[0.055] p-5">
          <div className="flex gap-3">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />

            <div>
              <p className="font-black text-amber-200">
                Deposit account unavailable
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-200/55">
                The deposit account details are currently
                unavailable. Please try again shortly.
              </p>
            </div>
          </div>
        </div>
      )}

      <InfoNotice title="Before you transfer">
        Verify the bank name, account name and account number
        carefully before sending money.
      </InfoNotice>

      <PrimaryButton
        onClick={onContinue}
        disabled={submitting || !account}
        icon={
          <ArrowRight className="h-4 w-4" />
        }
      >
        I have made the payment
      </PrimaryButton>

      <SecondaryButton
        onClick={onCancel}
        disabled={submitting}
      >
        Cancel deposit
      </SecondaryButton>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CONFIRMATION STEP */
/* -------------------------------------------------------------------------- */

function ConfirmationStep({
  amount,
  deposit,
  paymentReference,
  submitting,
  onReferenceChange,
  onConfirm,
  onBack,
}: {
  amount: number;
  deposit: Deposit | null;
  paymentReference: string;
  submitting: boolean;
  onReferenceChange: (
    value: string,
  ) => void;
  onConfirm: () => void;
  onBack: () => void;
}) {
  return (
    <div className="p-5 sm:p-8 lg:p-9">
      <SectionHeading
        eyebrow="Step 03 · Confirmation"
        title="Confirm your payment"
        description="Enter the payment reference from your transfer so your deposit can be reviewed."
      />

      <div className="mt-7 rounded-[24px] border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
              Deposit amount
            </p>

            <p className="mt-1 text-xl font-black text-white">
              {formatNaira(amount)}
            </p>
          </div>

          <StatusBadge status="Pending confirmation" />
        </div>

        {deposit?.reference && (
          <div className="mt-5 border-t border-white/[0.07] pt-4">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
              Deposit reference
            </p>

            <p className="mt-1 break-all text-xs font-bold text-white/45">
              {deposit.reference}
            </p>
          </div>
        )}
      </div>

      <div className="mt-7">
        <label
          htmlFor="payment-reference"
          className="text-xs font-black uppercase tracking-[0.12em] text-white/55"
        >
          Payment reference
        </label>

        <div className="relative mt-2">
          <CreditCard className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

          <input
            id="payment-reference"
            type="text"
            value={paymentReference}
            onChange={(event) =>
              onReferenceChange(
                event.target.value,
              )
            }
            placeholder="Enter your transfer reference"
            disabled={submitting}
            autoComplete="off"
            className="h-14 w-full rounded-[18px] border border-white/[0.08] bg-[#0b0a0f] pl-11 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/[0.18] focus:border-[#8b5cf6]/60 focus:ring-4 focus:ring-[#8b5cf6]/10 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <p className="mt-2 text-xs leading-5 text-white/25">
          Use the exact reference provided by your bank or
          payment provider.
        </p>
      </div>

      <PrimaryButton
        onClick={onConfirm}
        disabled={submitting}
        loading={submitting}
        loadingText="Confirming payment..."
        icon={
          <Check className="h-4 w-4" />
        }
      >
        Confirm payment
      </PrimaryButton>

      <SecondaryButton
        onClick={onBack}
        disabled={submitting}
        icon={
          <ArrowLeft className="h-3.5 w-3.5" />
        }
      >
        Back to payment details
      </SecondaryButton>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SUCCESS STEP */
/* -------------------------------------------------------------------------- */

function SuccessStep({
  deposit,
  onReset,
}: {
  deposit: Deposit | null;
  onReset: () => void;
}) {
  return (
    <div className="relative overflow-hidden px-5 py-12 text-center sm:px-8 sm:py-16">
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-[#8b5cf6]/[0.08] blur-[100px]" />

      <div className="relative">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[30px] border border-[#22c55e]/15 bg-[#22c55e]/[0.07]">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#22c55e]/10">
            <CheckCircle2 className="h-8 w-8 text-[#4ade80]" />
          </div>
        </div>

        <p className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-[#4ade80]">
          Deposit submitted
        </p>

        <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] text-white sm:text-4xl">
          Payment sent for review.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/40">
          Your deposit confirmation has been submitted
          successfully. Your wallet will be updated once
          the payment has been reviewed and approved.
        </p>

        {deposit && (
          <div className="mx-auto mt-8 max-w-md overflow-hidden rounded-[24px] border border-white/[0.07] bg-white/[0.025] p-5 text-left">
            <InfoRow
              label="Amount"
              value={formatNaira(
                Number(deposit.amount),
              )}
            />

            <InfoRow
              label="Reference"
              value={deposit.reference}
            />

            <InfoRow
              label="Status"
              value={deposit.status}
            />
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/wallet"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[17px] bg-[#8b5cf6] px-6 py-3.5 text-xs font-black text-white shadow-[0_12px_35px_rgba(139,92,246,0.22)] transition hover:-translate-y-0.5 hover:bg-[#7c3aed]"
          >
            Back to wallet
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={onReset}
            className="min-h-12 rounded-[17px] border border-white/[0.08] bg-white/[0.025] px-6 py-3.5 text-xs font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white"
          >
            Make another deposit
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STEPPER */
/* -------------------------------------------------------------------------- */

function DepositStepper({
  step,
}: {
  step: DepositStep;
}) {
  const currentIndex =
    STEP_ORDER.indexOf(step);

  const steps = [
    {
      key: "amount" as const,
      number: "01",
      label: "Amount",
    },
    {
      key: "payment" as const,
      number: "02",
      label: "Payment",
    },
    {
      key: "confirmation" as const,
      number: "03",
      label: "Confirm",
    },
    {
      key: "success" as const,
      number: "04",
      label: "Complete",
    },
  ];

  return (
    <div className="rounded-[22px] border border-white/[0.07] bg-[#111017]/80 p-3 shadow-[0_15px_50px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:p-4">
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
                  className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[9px] font-black transition ${
                    active
                      ? "bg-[#8b5cf6] text-white shadow-[0_8px_25px_rgba(139,92,246,0.25)]"
                      : completed
                        ? "bg-[#22c55e]/10 text-[#4ade80]"
                        : "bg-white/[0.045] text-white/25"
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
                      ? "text-white"
                      : completed
                        ? "text-[#4ade80]"
                        : "text-white/25"
                  }`}
                >
                  {item.label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`mx-2 h-px min-w-3 flex-1 sm:mx-4 ${
                    currentIndex > index
                      ? "bg-[#22c55e]/40"
                      : "bg-white/[0.07]"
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
/* BANK ACCOUNT */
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
    <div className="mt-5 overflow-hidden rounded-[24px] border border-white/[0.07] bg-white/[0.02]">
      <div className="relative overflow-hidden border-b border-white/[0.07] bg-gradient-to-r from-[#171324] to-[#101016] px-5 py-4">
        <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-[#8b5cf6]/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8b5cf6]/10">
            <Landmark className="h-4 w-4 text-[#b794ff]" />
          </div>

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
              PayNova deposit account
            </p>

            <p className="mt-0.5 text-xs font-semibold text-white/50">
              Transfer funds to this account
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-white/[0.06]">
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
    <div className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.018]">
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
          {label}
        </p>

        <p className="mt-1 break-all text-sm font-black text-white/80">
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
            ? "bg-[#22c55e]/10 text-[#4ade80]"
            : "bg-white/[0.045] text-white/40 hover:bg-[#8b5cf6]/10 hover:text-[#b794ff]"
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
/* WALLET SNAPSHOT */
/* -------------------------------------------------------------------------- */

function WalletSnapshot({
  total,
  pending,
}: {
  total: number;
  pending: number;
}) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-br from-[#171324] to-[#0f0e14] p-5 shadow-[0_25px_70px_rgba(0,0,0,0.22)] sm:p-6">
      <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#8b5cf6]/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#8b5cf6]/10">
            <Wallet className="h-5 w-5 text-[#b794ff]" />
          </div>

          <span className="rounded-full border border-white/[0.07] bg-white/[0.035] px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-white/30">
            Wallet
          </span>
        </div>

        <p className="mt-6 text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
          Deposit activity
        </p>

        <div className="mt-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-black tracking-[-0.04em]">
              {total}
            </p>

            <p className="mt-1 text-[10px] font-semibold text-white/30">
              Total deposits
            </p>
          </div>

          <div className="text-right">
            <p className="text-lg font-black text-[#b794ff]">
              {pending}
            </p>

            <p className="text-[10px] font-semibold text-white/30">
              Pending
            </p>
          </div>
        </div>

        <div className="mt-5 h-px bg-white/[0.07]" />

        <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-white/30">
          <ShieldCheck className="h-3.5 w-3.5 text-[#4ade80]" />
          Secure transaction processing
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SECURITY CARD */
/* -------------------------------------------------------------------------- */

function SecurityCard() {
  return (
    <div className="rounded-[28px] border border-white/[0.07] bg-[#111017]/90 p-5 shadow-[0_20px_55px_rgba(0,0,0,0.12)] sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#22c55e]/10">
          <LockKeyhole className="h-5 w-5 text-[#4ade80]" />
        </div>

        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
            Security
          </p>

          <h3 className="mt-0.5 text-lg font-black tracking-tight text-white">
            Deposit securely
          </h3>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-white/35">
        Always verify every payment detail before sending
        money to the deposit account.
      </p>

      <div className="mt-5 space-y-3">
        <SecurityItem text="Verify the bank name" />
        <SecurityItem text="Verify the account number" />
        <SecurityItem text="Transfer the exact amount" />
        <SecurityItem text="Keep your payment reference" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* RECENT DEPOSITS */
/* -------------------------------------------------------------------------- */

function RecentDeposits({
  deposits,
  total,
}: {
  deposits: Deposit[];
  total: number;
}) {
  return (
    <div className="rounded-[28px] border border-white/[0.07] bg-[#111017]/90 p-5 shadow-[0_20px_55px_rgba(0,0,0,0.12)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
            Activity
          </p>

          <h3 className="mt-1 text-lg font-black tracking-tight text-white">
            Recent deposits
          </h3>

          <p className="mt-1 text-xs text-white/25">
            Your latest funding activity.
          </p>
        </div>

        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-white/[0.045] px-2 text-[10px] font-black text-white/35">
          {total}
        </span>
      </div>

      <div className="mt-5 space-y-2.5">
        {deposits.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-white/[0.08] px-4 py-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.035]">
              <Wallet className="h-4 w-4 text-white/25" />
            </div>

            <p className="mt-3 text-xs font-bold text-white/35">
              No deposits yet.
            </p>

            <p className="mt-1 text-[10px] text-white/20">
              Your activity will appear here.
            </p>
          </div>
        ) : (
          deposits.map((deposit) => (
            <Link
              key={deposit.id}
              href={`/deposit/${deposit.id}`}
              className="group block rounded-[18px] border border-transparent bg-white/[0.025] p-3.5 transition hover:border-white/[0.08] hover:bg-white/[0.045]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8b5cf6]/10">
                    <ArrowRight className="h-4 w-4 -rotate-45 text-[#b794ff]" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-white/75">
                      {formatNaira(
                        Number(
                          deposit.amount,
                        ),
                      )}
                    </p>

                    <p className="mt-0.5 truncate text-[9px] font-semibold text-white/20">
                      {deposit.reference}
                    </p>
                  </div>
                </div>

                <StatusBadge
                  status={deposit.status}
                />
              </div>
            </Link>
          ))
        )}
      </div>

      {total > 5 && (
        <Link
          href="/transactions"
          className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.035] py-3 text-[10px] font-black text-[#b794ff] transition hover:bg-[#8b5cf6]/10"
        >
          View all activity
          <ExternalLink className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SUPPORT CARD */
/* -------------------------------------------------------------------------- */

function SupportCard() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#8b5cf6]/15 bg-[#8b5cf6]/[0.055] p-5 sm:p-6">
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#8b5cf6]/10 blur-2xl" />

      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#8b5cf6]/10">
            <Sparkles className="h-4 w-4 text-[#b794ff]" />
          </div>

          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/25">
              Support
            </p>

            <p className="mt-0.5 text-sm font-black text-white">
              Need help?
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-white/35">
          If you experience an issue with your deposit,
          contact PayNova support before making another
          transfer.
        </p>

        <Link
          href="/support"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-3.5 py-2.5 text-[10px] font-black text-[#c4a7ff] transition hover:bg-white/[0.12]"
        >
          Contact support
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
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
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#b794ff]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] text-white sm:text-[30px]">
        {title}
      </h2>

      <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
        {description}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* INFO NOTICE */
/* -------------------------------------------------------------------------- */

function InfoNotice({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#b794ff]" />

      <div>
        {title && (
          <p className="text-xs font-black text-white/65">
            {title}
          </p>
        )}

        <p
          className={`text-xs leading-5 text-white/30 ${
            title ? "mt-1" : ""
          }`}
        >
          {children}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PRIMARY BUTTON */
/* -------------------------------------------------------------------------- */

function PrimaryButton({
  children,
  onClick,
  disabled,
  loading = false,
  loadingText,
  icon,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-7 flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-[#8b5cf6] px-5 py-4 text-sm font-black text-white shadow-[0_14px_35px_rgba(139,92,246,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#7c3aed] hover:shadow-[0_18px_45px_rgba(139,92,246,0.27)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[58px]"
    >
      {loading ? (
        <>
          <Spinner />
          {loadingText ??
            "Processing..."}
        </>
      ) : (
        <>
          {children}
          {icon}
        </>
      )}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* SECONDARY BUTTON */
/* -------------------------------------------------------------------------- */

function SecondaryButton({
  children,
  onClick,
  disabled,
  icon,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-[17px] border border-white/[0.08] bg-white/[0.025] px-5 py-3 text-xs font-black text-white/45 transition-all duration-200 hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
    >
      {icon}
      {children}
    </button>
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
    <div className="flex items-center gap-2.5 text-xs font-semibold text-white/40">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#22c55e]/10">
        <Check className="h-3.5 w-3.5 text-[#4ade80]" />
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
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-3 last:border-0 last:pb-0 first:pt-0">
      <span className="text-xs font-bold text-white/25">
        {label}
      </span>

      <span className="max-w-[65%] break-all text-right text-xs font-black text-white/70">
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
    "bg-white/[0.06] text-white/40";

  if (
    normalized.includes("approved") ||
    normalized.includes("completed") ||
    normalized.includes("success")
  ) {
    className =
      "bg-emerald-500/10 text-emerald-300";
  } else if (
    normalized.includes("pending") ||
    normalized.includes("review")
  ) {
    className =
      "bg-amber-500/10 text-amber-300";
  } else if (
    normalized.includes("reject") ||
    normalized.includes("fail")
  ) {
    className =
      "bg-red-500/10 text-red-300";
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
    <div className="mt-5 overflow-hidden rounded-[24px] border border-white/[0.07]">
      <div className="h-[76px] animate-pulse bg-white/[0.04]" />

      <div className="space-y-px bg-white/[0.04]">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex h-[78px] animate-pulse items-center justify-between bg-[#111017] px-5"
          >
            <div className="space-y-2">
              <div className="h-2.5 w-20 rounded bg-white/[0.06]" />

              <div className="h-3.5 w-40 rounded bg-white/[0.045]" />
            </div>

            <div className="h-9 w-14 rounded-xl bg-white/[0.045]" />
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
  const safeAmount =
    Number.isFinite(amount)
      ? amount
      : 0;

  return new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(safeAmount);
}