"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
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

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(value: unknown): string {
  const amount = Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

/* ============================================================
   PAGE
============================================================ */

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

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [copiedField, setCopiedField] =
    useState<string | null>(null);

  /* ==========================================================
     LOAD
  ========================================================== */

  useEffect(() => {
    let mounted = true;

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

        if (!mounted) {
          return;
        }

        setAccount(accountData);
        setDeposits(
          Array.isArray(depositsData)
            ? depositsData
            : [],
        );
      } catch (err) {
        if (!mounted) {
          return;
        }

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

  /* ==========================================================
     CREATE DEPOSIT
  ========================================================== */

  async function handleCreateDeposit() {
    setError("");
    setSuccess("");

    const trimmedAmount =
      amount.trim();

    if (!trimmedAmount) {
      setError(
        "Enter the amount you want to deposit.",
      );
      return;
    }

    const numericAmount =
      Number(trimmedAmount);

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
        await createDeposit(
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

  /* ==========================================================
     CONFIRM PAYMENT
  ========================================================== */

  async function handleConfirmPayment() {
    setError("");
    setSuccess("");

    if (!currentDeposit) {
      setError(
        "No active deposit was found.",
      );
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

      const deposit =
        await confirmDeposit(
          currentDeposit.id,
          reference,
        );

      setCurrentDeposit(deposit);

      setDeposits((previous) => {
        const exists =
          previous.some(
            (item) =>
              item.id === deposit.id,
          );

        if (exists) {
          return previous.map(
            (item) =>
              item.id === deposit.id
                ? deposit
                : item,
          );
        }

        return [
          deposit,
          ...previous,
        ];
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

  /* ==========================================================
     RESET
  ========================================================== */

  function resetDeposit() {
    setAmount("");
    setPaymentReference("");
    setCurrentDeposit(null);
    setError("");
    setSuccess("");
    setStep("amount");
  }

  /* ==========================================================
     COPY
  ========================================================== */

  async function copyValue(
    value: string,
    field: string,
  ) {
    try {
      await navigator.clipboard.writeText(
        value,
      );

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

  /* ==========================================================
     SUMMARY
  ========================================================== */

  const latestDeposits =
    deposits.slice(0, 4);

  const pendingCount = useMemo(() => {
    return deposits.filter(
      (deposit) => {
        const status =
          String(
            deposit.status || "",
          ).toLowerCase();

        return (
          status.includes(
            "pending",
          ) ||
          status.includes(
            "review",
          ) ||
          status.includes(
            "processing",
          )
        );
      },
    ).length;
  }, [deposits]);

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[620px] px-4 pb-24 pt-5 sm:px-5 sm:pt-6">
        {/* ==================================================
            PAGE INTRO
        ================================================== */}

        <header className="mb-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/wallet"
              className="group inline-flex min-h-9 items-center gap-2 rounded-xl text-[10px] font-black text-[#8190a0] transition hover:text-[#285b8f]"
            >
              <span className="transition-transform group-hover:-translate-x-0.5">
                ←
              </span>

              Wallet
            </Link>

            <div className="flex items-center gap-1.5 rounded-full bg-[#eef3f8] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#285b8f]" />

              <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#718296]">
                Secure funding
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#285b8f]" />

              <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
                Wallet funding
              </p>
            </div>

            <div className="mt-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a] sm:text-[31px]">
                  Add money to your wallet.
                </h1>

                <p className="mt-2 max-w-[500px] text-[11px] leading-5 text-[#8795a4]">
                  Fund your PayNova wallet securely and keep
                  your balance ready for payments, services,
                  investments and more.
                </p>
              </div>

              <div className="hidden shrink-0 items-center justify-center rounded-2xl bg-white p-3 shadow-sm sm:flex">
                <ShieldCheck
                  size={19}
                  className="text-[#285b8f]"
                />
              </div>
            </div>
          </div>
        </header>

        {/* ==================================================
            FEEDBACK
        ================================================== */}

        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() =>
              setError("")
            }
          />
        )}

        {success &&
          step !== "success" && (
            <Alert
              type="success"
              message={success}
              onClose={() =>
                setSuccess("")
              }
            />
          )}

        {/* ==================================================
            STEPPER
        ================================================== */}

        <DepositStepper
          step={step}
        />

        {/* ==================================================
            PRIMARY CONTENT
        ================================================== */}

        <section className="mt-4 space-y-4">
          <div className="overflow-hidden rounded-[28px] border border-[#dfe5eb] bg-white shadow-[0_10px_35px_rgba(15,35,58,.055)]">
            <div className="h-1 w-full bg-[#285b8f]" />

            {step === "amount" && (
              <AmountStep
                amount={amount}
                submitting={
                  submitting
                }
                onAmountChange={
                  setAmount
                }
                onContinue={
                  handleCreateDeposit
                }
              />
            )}

            {step === "payment" && (
              <PaymentStep
                amount={Number(
                  currentDeposit?.amount ??
                    amount,
                )}
                deposit={
                  currentDeposit
                }
                account={account}
                loading={loading}
                submitting={
                  submitting
                }
                copiedField={
                  copiedField
                }
                onCopy={
                  copyValue
                }
                onContinue={() =>
                  setStep(
                    "confirmation",
                  )
                }
                onCancel={
                  resetDeposit
                }
              />
            )}

            {step ===
              "confirmation" && (
              <ConfirmationStep
                amount={Number(
                  currentDeposit?.amount ??
                    amount,
                )}
                deposit={
                  currentDeposit
                }
                paymentReference={
                  paymentReference
                }
                submitting={
                  submitting
                }
                onReferenceChange={
                  setPaymentReference
                }
                onConfirm={
                  handleConfirmPayment
                }
                onBack={() =>
                  setStep(
                    "payment",
                  )
                }
              />
            )}

            {step === "success" && (
              <SuccessStep
                deposit={
                  currentDeposit
                }
                onReset={
                  resetDeposit
                }
              />
            )}
          </div>

          <WalletSnapshot
            total={
              deposits.length
            }
            pending={
              pendingCount
            }
          />

          <SecurityCard />

          <RecentDeposits
            deposits={
              latestDeposits
            }
            total={
              deposits.length
            }
          />

          <SupportCard />
        </section>
      </div>
    </div>
  );
}

/* ============================================================
   ALERT
============================================================ */

function Alert({
  type,
  message,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  onClose: () => void;
}) {
  const isError =
    type === "error";

  return (
    <div
      role={
        isError
          ? "alert"
          : "status"
      }
      className={`mb-4 flex items-start gap-3 rounded-[20px] border p-4 ${
        isError
          ? "border-red-200 bg-red-50"
          : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          isError
            ? "bg-red-100"
            : "bg-emerald-100"
        }`}
      >
        {isError ? (
          <X
            size={15}
            className="text-red-600"
          />
        ) : (
          <Check
            size={15}
            className="text-emerald-600"
          />
        )}
      </div>

      <p
        className={`flex-1 pt-1 text-[10px] font-bold leading-5 ${
          isError
            ? "text-red-700"
            : "text-emerald-700"
        }`}
      >
        {message}
      </p>

      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 text-gray-400 transition hover:bg-black/[0.03] hover:text-gray-700"
        aria-label="Close alert"
      >
        <X size={14} />
      </button>
    </div>
  );
}

/* ============================================================
   AMOUNT STEP
============================================================ */

function AmountStep({
  amount,
  submitting,
  onAmountChange,
  onContinue,
}: {
  amount: string;
  submitting: boolean;
  onAmountChange: (
    value: string,
  ) => void;
  onContinue: () => void;
}) {
  return (
    <div className="p-5 sm:p-6">
      <SectionHeading
        eyebrow="Step 01 · Amount"
        title="How much are you adding?"
        description="Choose the amount you want to add to your PayNova wallet."
      />

      <div className="mt-6 rounded-[23px] border border-[#e2e7ed] bg-[#f8fafc] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#9aa6b2]">
              Deposit amount
            </p>

            <p className="mt-1 text-[9px] font-bold text-[#9aa6b2]">
              Nigerian Naira
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf3fb]">
            <Wallet
              size={17}
              className="text-[#285b8f]"
            />
          </div>
        </div>

        <div className="relative mt-4">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-[#8291a2]">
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
            className="h-[70px] w-full rounded-[20px] border border-[#dfe5eb] bg-white py-4 pl-11 pr-4 text-[28px] font-black tracking-[-0.04em] text-[#0b1f3a] outline-none transition placeholder:text-[#c7ced6] focus:border-[#285b8f] focus:ring-4 focus:ring-[#285b8f]/10 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9aa6b2]">
              Quick amount
            </p>

            <span className="text-[8px] font-bold text-[#a3adb8]">
              NGN
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {QUICK_AMOUNTS.map(
              (preset) => {
                const active =
                  amount ===
                  String(preset);

                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      onAmountChange(
                        String(
                          preset,
                        ),
                      )
                    }
                    disabled={
                      submitting
                    }
                    className={`min-h-11 rounded-xl border px-2 text-[9px] font-black transition ${
                      active
                        ? "border-[#285b8f]/30 bg-[#eaf3fb] text-[#285b8f]"
                        : "border-[#dfe5eb] bg-white text-[#667789] hover:border-[#bfd1e1] hover:bg-[#f5f8fb]"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    ₦
                    {preset.toLocaleString(
                      "en-NG",
                    )}
                  </button>
                );
              },
            )}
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
          <ArrowRight size={15} />
        }
      >
        Continue to payment
      </PrimaryButton>
    </div>
  );
}

/* ============================================================
   PAYMENT STEP
============================================================ */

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
    <div className="p-5 sm:p-6">
      <SectionHeading
        eyebrow="Step 02 · Payment"
        title="Make your transfer"
        description="Transfer the exact amount to the PayNova deposit account below."
      />

      <div className="relative mt-6 overflow-hidden rounded-[24px] bg-[#0b1f3a] p-5 text-white shadow-[0_12px_30px_rgba(11,31,58,.12)]">
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#285b8f]/25 blur-3xl" />

        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[8px] font-black uppercase tracking-[0.17em] text-white/45">
                Amount to transfer
              </p>

              <p className="mt-2 break-words text-[30px] font-black tracking-[-0.05em]">
                {formatNaira(
                  amount,
                )}
              </p>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <Landmark
                size={18}
                className="text-[#a8c9e8]"
              />
            </div>
          </div>

          {deposit?.reference && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-[8px] font-black uppercase tracking-[0.14em] text-white/35">
                Deposit reference
              </p>

              <p className="mt-1 break-all text-[10px] font-bold text-white/60">
                {deposit.reference}
              </p>

              <div className="mt-3">
                <StatusBadge
                  status={
                    deposit.status
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <DepositAccountSkeleton />
      ) : account ? (
        <BankAccountCard
          account={account}
          copiedField={
            copiedField
          }
          onCopy={onCopy}
        />
      ) : (
        <div className="mt-5 rounded-[22px] border border-amber-200 bg-amber-50 p-4">
          <div className="flex gap-3">
            <Clock3
              size={16}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <p className="text-xs font-black text-amber-800">
                Deposit account unavailable
              </p>

              <p className="mt-1 text-[10px] leading-5 text-amber-700">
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
        disabled={
          submitting ||
          !account
        }
        icon={
          <ArrowRight size={15} />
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

/* ============================================================
   CONFIRMATION STEP
============================================================ */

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
    <div className="p-5 sm:p-6">
      <SectionHeading
        eyebrow="Step 03 · Confirmation"
        title="Confirm your payment"
        description="Enter the payment reference from your transfer so your deposit can be reviewed."
      />

      <div className="mt-6 rounded-[23px] border border-[#dfe5eb] bg-[#f8fafc] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9aa6b2]">
              Deposit amount
            </p>

            <p className="mt-1 text-xl font-black text-[#0b1f3a]">
              {formatNaira(
                amount,
              )}
            </p>
          </div>

          <StatusBadge
            status="Pending confirmation"
          />
        </div>

        {deposit?.reference && (
          <div className="mt-5 border-t border-[#e7ebef] pt-4">
            <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9aa6b2]">
              Deposit reference
            </p>

            <p className="mt-1 break-all text-[10px] font-bold text-[#667789]">
              {deposit.reference}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6">
        <label
          htmlFor="payment-reference"
          className="text-[9px] font-black uppercase tracking-[0.12em] text-[#667789]"
        >
          Payment reference
        </label>

        <div className="relative mt-2">
          <CreditCard
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a1acb8]"
          />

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
            className="h-14 w-full rounded-[18px] border border-[#dfe5eb] bg-white pl-11 pr-4 text-[11px] font-semibold text-[#243a50] outline-none transition placeholder:text-[#bbc4cd] focus:border-[#285b8f] focus:ring-4 focus:ring-[#285b8f]/10 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <p className="mt-2 text-[9px] leading-4 text-[#9aa6b2]">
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
          <Check size={15} />
        }
      >
        Confirm payment
      </PrimaryButton>

      <SecondaryButton
        onClick={onBack}
        disabled={submitting}
        icon={
          <ArrowLeft size={13} />
        }
      >
        Back to payment details
      </SecondaryButton>
    </div>
  );
}

/* ============================================================
   SUCCESS STEP
============================================================ */

function SuccessStep({
  deposit,
  onReset,
}: {
  deposit: Deposit | null;
  onReset: () => void;
}) {
  return (
    <div className="relative overflow-hidden px-5 py-12 text-center sm:px-8 sm:py-14">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-100 blur-[80px]" />

      <div className="relative">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-emerald-50">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2
              size={28}
              className="text-emerald-600"
            />
          </div>
        </div>

        <p className="mt-7 text-[9px] font-black uppercase tracking-[0.18em] text-emerald-600">
          Deposit submitted
        </p>

        <h2 className="mt-2 text-[28px] font-black tracking-[-0.05em] text-[#0b1f3a]">
          Payment sent for review.
        </h2>

        <p className="mx-auto mt-3 max-w-md text-[11px] leading-5 text-[#8795a4]">
          Your deposit confirmation has been submitted
          successfully. Your wallet will be updated once
          the payment has been reviewed and approved.
        </p>

        {deposit && (
          <div className="mx-auto mt-7 max-w-md overflow-hidden rounded-[22px] border border-[#dfe5eb] bg-[#f8fafc] p-4 text-left">
            <InfoRow
              label="Amount"
              value={formatNaira(
                Number(
                  deposit.amount,
                ),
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

        <div className="mt-7 flex flex-col gap-2.5">
          <Link
            href="/wallet"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[16px] bg-[#0b1f3a] px-6 py-3.5 text-xs font-black text-white shadow-[0_10px_25px_rgba(11,31,58,.12)] transition active:scale-[0.99]"
          >
            Back to wallet
            <ArrowRight size={15} />
          </Link>

          <button
            type="button"
            onClick={onReset}
            className="min-h-12 rounded-[16px] border border-[#dfe5eb] bg-white px-6 py-3.5 text-xs font-black text-[#667789] transition hover:bg-[#f8fafc]"
          >
            Make another deposit
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   STEPPER
============================================================ */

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
    <div className="rounded-[22px] border border-[#dfe5eb] bg-white p-3 shadow-sm">
      <div className="flex items-center">
        {steps.map(
          (item, index) => {
            const active =
              currentIndex ===
              index;

            const completed =
              currentIndex > index;

            return (
              <div
                key={item.key}
                className="flex min-w-0 flex-1 items-center"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[8px] font-black transition ${
                      active
                        ? "bg-[#0b1f3a] text-white shadow-sm"
                        : completed
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-[#f1f4f7] text-[#a4afb9]"
                    }`}
                  >
                    {completed ? (
                      <Check size={13} />
                    ) : (
                      item.number
                    )}
                  </div>

                  <span
                    className={`hidden truncate text-[9px] font-black sm:block ${
                      active
                        ? "text-[#0b1f3a]"
                        : completed
                          ? "text-emerald-600"
                          : "text-[#9aa6b2]"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>

                {index <
                  steps.length -
                    1 && (
                  <div
                    className={`mx-2 h-px min-w-2 flex-1 sm:mx-3 ${
                      currentIndex >
                      index
                        ? "bg-emerald-200"
                        : "bg-[#e7ebef]"
                    }`}
                  />
                )}
              </div>
            );
          },
        )}
      </div>
    </div>
  );
}

/* ============================================================
   BANK ACCOUNT
============================================================ */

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
    <div className="mt-5 overflow-hidden rounded-[24px] border border-[#dfe5eb] bg-white">
      <div className="border-b border-[#edf0f3] bg-[#f8fafc] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf3fb]">
            <Landmark
              size={16}
              className="text-[#285b8f]"
            />
          </div>

          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#9aa6b2]">
              PayNova deposit account
            </p>

            <p className="mt-0.5 text-[10px] font-semibold text-[#667789]">
              Transfer funds to this account
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-[#edf0f3]">
        <CopyRow
          label="Bank name"
          value={account.bank_name}
          field="bank"
          copiedField={
            copiedField
          }
          onCopy={onCopy}
        />

        <CopyRow
          label="Account name"
          value={account.account_name}
          field="name"
          copiedField={
            copiedField
          }
          onCopy={onCopy}
        />

        <CopyRow
          label="Account number"
          value={
            account.account_number
          }
          field="number"
          copiedField={
            copiedField
          }
          onCopy={onCopy}
        />
      </div>
    </div>
  );
}

/* ============================================================
   COPY ROW
============================================================ */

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
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="min-w-0">
        <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
          {label}
        </p>

        <p className="mt-1 break-all text-[11px] font-black text-[#243a50]">
          {value}
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          onCopy(
            value,
            field,
          )
        }
        className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[8px] font-black transition ${
          copied
            ? "bg-emerald-50 text-emerald-700"
            : "bg-[#f1f4f7] text-[#718296] hover:bg-[#eaf3fb] hover:text-[#285b8f]"
        }`}
      >
        {copied ? (
          <Check size={12} />
        ) : (
          <Copy size={12} />
        )}

        {copied
          ? "Copied"
          : "Copy"}
      </button>
    </div>
  );
}

/* ============================================================
   WALLET SNAPSHOT
============================================================ */

function WalletSnapshot({
  total,
  pending,
}: {
  total: number;
  pending: number;
}) {
  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[#0b1f3a] p-5 text-white shadow-[0_12px_35px_rgba(11,31,58,.12)]">
      <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-[#285b8f]/25 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
            <Wallet size={18} />
          </div>

          <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[8px] font-black uppercase tracking-wide text-white/50">
            Wallet
          </span>
        </div>

        <p className="mt-5 text-[8px] font-black uppercase tracking-[0.15em] text-white/40">
          Deposit activity
        </p>

        <div className="mt-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-black tracking-[-0.04em]">
              {total}
            </p>

            <p className="mt-1 text-[9px] font-semibold text-white/40">
              Total deposits
            </p>
          </div>

          <div className="text-right">
            <p className="text-lg font-black text-[#a8c9e8]">
              {pending}
            </p>

            <p className="text-[9px] font-semibold text-white/40">
              Pending
            </p>
          </div>
        </div>

        <div className="mt-5 h-px bg-white/10" />

        <div className="mt-4 flex items-center gap-2 text-[9px] font-bold text-white/40">
          <ShieldCheck
            size={13}
            className="text-emerald-300"
          />

          Secure transaction processing
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SECURITY CARD
============================================================ */

function SecurityCard() {
  return (
    <div className="rounded-[24px] border border-[#dfe5eb] bg-white p-5 shadow-[0_7px_25px_rgba(15,35,58,.04)]">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
          <LockKeyhole
            size={17}
            className="text-emerald-600"
          />
        </div>

        <div>
          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9aa6b2]">
            Security
          </p>

          <h3 className="mt-0.5 text-[16px] font-black tracking-[-0.025em] text-[#0b1f3a]">
            Deposit securely
          </h3>
        </div>
      </div>

      <p className="mt-4 text-[10px] leading-5 text-[#8795a4]">
        Always verify every payment detail before sending
        money to the deposit account.
      </p>

      <div className="mt-4 space-y-2.5">
        <SecurityItem text="Verify the bank name" />
        <SecurityItem text="Verify the account number" />
        <SecurityItem text="Transfer the exact amount" />
        <SecurityItem text="Keep your payment reference" />
      </div>
    </div>
  );
}

/* ============================================================
   RECENT DEPOSITS
============================================================ */

function RecentDeposits({
  deposits,
  total,
}: {
  deposits: Deposit[];
  total: number;
}) {
  return (
    <div className="rounded-[24px] border border-[#dfe5eb] bg-white p-5 shadow-[0_7px_25px_rgba(15,35,58,.04)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9aa6b2]">
            Activity
          </p>

          <h3 className="mt-1 text-[16px] font-black tracking-[-0.025em] text-[#0b1f3a]">
            Recent deposits
          </h3>

          <p className="mt-1 text-[9px] text-[#9aa6b2]">
            Your latest funding activity.
          </p>
        </div>

        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#eef3f8] px-2 text-[9px] font-black text-[#65778a]">
          {total}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {deposits.length === 0 ? (
          <div className="rounded-[18px] border border-dashed border-[#dfe5eb] px-4 py-7 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3f8]">
              <Wallet
                size={16}
                className="text-[#7890aa]"
              />
            </div>

            <p className="mt-3 text-[10px] font-black text-[#667789]">
              No deposits yet.
            </p>

            <p className="mt-1 text-[8px] text-[#a0aab4]">
              Your activity will appear here.
            </p>
          </div>
        ) : (
          deposits.map(
            (deposit) => (
              <Link
                key={deposit.id}
                href={`/deposit/${deposit.id}`}
                className="group block rounded-[17px] border border-[#edf0f3] bg-[#f8fafc] p-3 transition active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb]">
                      <ArrowRight
                        size={14}
                        className="-rotate-45 text-[#285b8f]"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-black text-[#243a50]">
                        {formatNaira(
                          Number(
                            deposit.amount,
                          ),
                        )}
                      </p>

                      <p className="mt-0.5 truncate text-[8px] font-semibold text-[#9aa6b2]">
                        {
                          deposit.reference
                        }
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

      {total > 5 && (
        <Link
          href="/transactions"
          className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-[#f1f4f7] py-3 text-[9px] font-black text-[#285b8f] transition hover:bg-[#eaf3fb]"
        >
          View all activity
          <ExternalLink size={12} />
        </Link>
      )}
    </div>
  );
}

/* ============================================================
   SUPPORT
============================================================ */

function SupportCard() {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#dfe0ed] bg-[#f5f3fb] p-5">
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#8b7ac8]/15 blur-2xl" />

      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
            <Sparkles
              size={16}
              className="text-[#705fb0]"
            />
          </div>

          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9a91b8]">
              Support
            </p>

            <p className="mt-0.5 text-xs font-black text-[#28334a]">
              Need help?
            </p>
          </div>
        </div>

        <p className="mt-4 text-[10px] leading-5 text-[#7f8494]">
          If you experience an issue with your deposit,
          contact PayNova support before making another
          transfer.
        </p>

        <Link
          href="/support"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#28334a] px-3.5 py-2.5 text-[9px] font-black text-white transition active:scale-[0.99]"
        >
          Contact support
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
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
    <div>
      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-[22px] font-black tracking-[-0.045em] text-[#0b1f3a]">
        {title}
      </h2>

      <p className="mt-1.5 max-w-xl text-[10px] leading-5 text-[#8795a4]">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   INFO NOTICE
============================================================ */

function InfoNotice({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-4 flex items-start gap-3 rounded-[18px] border border-[#dfe5eb] bg-[#f8fafc] p-4">
      <ShieldCheck
        size={15}
        className="mt-0.5 shrink-0 text-[#285b8f]"
      />

      <div>
        {title && (
          <p className="text-[10px] font-black text-[#42566c]">
            {title}
          </p>
        )}

        <p
          className={`text-[9px] leading-5 text-[#8c98a5] ${
            title
              ? "mt-0.5"
              : ""
          }`}
        >
          {children}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   PRIMARY BUTTON
============================================================ */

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
      className="mt-5 flex min-h-13 w-full items-center justify-center gap-2 rounded-[17px] bg-[#0b1f3a] px-5 py-3.5 text-xs font-black text-white shadow-[0_10px_25px_rgba(11,31,58,.12)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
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

/* ============================================================
   SECONDARY BUTTON
============================================================ */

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
      className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-[16px] border border-[#dfe5eb] bg-white px-5 py-3 text-[10px] font-black text-[#667789] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-40"
    >
      {icon}
      {children}
    </button>
  );
}

/* ============================================================
   SECURITY ITEM
============================================================ */

function SecurityItem({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-[9px] font-semibold text-[#718296]">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
        <Check
          size={12}
          className="text-emerald-600"
        />
      </span>

      <span>{text}</span>
    </div>
  );
}

/* ============================================================
   INFO ROW
============================================================ */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#e7ebef] py-3 last:border-0 last:pb-0 first:pt-0">
      <span className="text-[9px] font-bold text-[#9aa6b2]">
        {label}
      </span>

      <span className="max-w-[65%] break-all text-right text-[9px] font-black text-[#42566c]">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized =
    String(status || "").toLowerCase();

  let className =
    "bg-[#f1f4f7] text-[#718296]";

  if (
    normalized.includes(
      "approved",
    ) ||
    normalized.includes(
      "completed",
    ) ||
    normalized.includes(
      "success",
    )
  ) {
    className =
      "bg-emerald-50 text-emerald-700";
  } else if (
    normalized.includes(
      "pending",
    ) ||
    normalized.includes(
      "review",
    ) ||
    normalized.includes(
      "processing",
    )
  ) {
    className =
      "bg-amber-50 text-amber-700";
  } else if (
    normalized.includes(
      "reject",
    ) ||
    normalized.includes(
      "fail",
    )
  ) {
    className =
      "bg-red-50 text-red-700";
  }

  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[8px] font-black uppercase tracking-wide ${className}`}
    >
      {status}
    </span>
  );
}

/* ============================================================
   LOADING
============================================================ */

function DepositAccountSkeleton() {
  return (
    <div className="mt-5 overflow-hidden rounded-[24px] border border-[#dfe5eb]">
      <div className="h-[76px] animate-pulse bg-[#f1f4f7]" />

      <div className="space-y-px bg-[#edf0f3]">
        {[1, 2, 3].map(
          (item) => (
            <div
              key={item}
              className="flex h-[74px] animate-pulse items-center justify-between bg-white px-5"
            >
              <div className="space-y-2">
                <div className="h-2.5 w-20 rounded bg-[#edf1f5]" />

                <div className="h-3.5 w-40 rounded bg-[#f1f3f6]" />
              </div>

              <div className="h-8 w-14 rounded-lg bg-[#f1f3f6]" />
            </div>
          ),
        )}
      </div>
    </div>
  );
}

/* ============================================================
   SPINNER
============================================================ */

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
  );
}