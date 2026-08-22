"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getMyTaskAccess,
  getTaskAccessPlans,
  purchaseTaskAccess,
  type TaskAccessPlan,
  type UserTaskAccess,
} from "@/lib/api";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function formatNaira(value: string | number) {
  const amount = typeof value === "number" ? value : Number(value);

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

function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatRemaining(milliseconds: number) {
  if (milliseconds <= 0) {
    return "Expired";
  }

  const totalMinutes = Math.floor(milliseconds / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h remaining`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  }

  return `${minutes}m remaining`;
}

function getDurationDays(plan: TaskAccessPlan) {
  const duration =
    typeof plan.duration_days === "number"
      ? plan.duration_days
      : Number(plan.duration_days);

  return Number.isFinite(duration) ? duration : 0;
}

function getPlanFeatures(plan: TaskAccessPlan) {
  const duration = getDurationDays(plan);

  const features = [
    "Access eligible paid tasks",
    "Submit task proof",
    "Earn verified task rewards",
  ];

  if (duration > 0) {
    features.push(
      `${duration}-day access period`,
    );
  }

  return features;
}

function getTierStyle(tier: string) {
  const normalized = String(tier || "")
    .trim()
    .toUpperCase();

  if (normalized === "PREMIUM" || normalized === "PRO") {
    return {
      badge:
        "border-emerald-100 bg-emerald-50 text-emerald-700",
      accent: "bg-emerald-500",
      icon: "✦",
    };
  }

  if (normalized === "ELITE" || normalized === "VIP") {
    return {
      badge:
        "border-amber-100 bg-amber-50 text-amber-700",
      accent: "bg-amber-500",
      icon: "◆",
    };
  }

  return {
    badge:
      "border-gray-200 bg-gray-50 text-gray-600",
    accent: "bg-[#12372a]",
    icon: "✓",
  };
}

/* -------------------------------------------------------------------------- */
/* ICONS                                                                      */
/* -------------------------------------------------------------------------- */

function CheckIcon() {
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-black text-emerald-600">
      ✓
    </span>
  );
}

function ArrowIcon() {
  return (
    <span className="text-base transition-transform duration-200 group-hover:translate-x-0.5">
      →
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* LOADING                                                                    */
/* -------------------------------------------------------------------------- */

function LoadingPage() {
  return (
    <main className="min-h-screen bg-[#f6faf7] px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-5 w-32 rounded-lg bg-white" />

        <section className="mt-7 overflow-hidden rounded-[32px] bg-white p-6 shadow-sm sm:p-9">
          <div className="h-6 w-36 rounded-lg bg-gray-100" />
          <div className="mt-5 h-12 w-full max-w-xl rounded-2xl bg-gray-100" />
          <div className="mt-4 h-4 w-full max-w-2xl rounded bg-gray-100" />
          <div className="mt-2 h-4 w-2/3 max-w-xl rounded bg-gray-100" />

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="h-16 w-32 rounded-2xl bg-gray-100" />
            <div className="h-16 w-32 rounded-2xl bg-gray-100" />
            <div className="h-16 w-32 rounded-2xl bg-gray-100" />
          </div>
        </section>

        <div className="mt-7 h-52 rounded-[30px] bg-white" />

        <div className="mt-10">
          <div className="h-4 w-32 rounded bg-white" />
          <div className="mt-3 h-8 w-56 rounded bg-white" />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[500px] rounded-[30px] bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/* ERROR                                                                      */
/* -------------------------------------------------------------------------- */

function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mt-6 overflow-hidden rounded-[24px] border border-red-100 bg-white shadow-sm"
    >
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-sm font-black text-red-600">
          !
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-black text-red-700">
            We couldn't complete that request
          </p>

          <p className="mt-1 text-[11px] leading-5 text-red-600/80">
            {message}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 text-[10px] font-black uppercase tracking-[0.1em] text-red-700 transition hover:text-red-900"
            >
              Try again →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SUCCESS                                                                    */
/* -------------------------------------------------------------------------- */

function SuccessBanner({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="mt-6 overflow-hidden rounded-[24px] border border-emerald-100 bg-white shadow-sm"
    >
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-sm font-black text-emerald-600">
          ✓
        </div>

        <div className="min-w-0">
          <p className="text-xs font-black text-emerald-800">
            Task Access activated
          </p>

          <p className="mt-1 text-[11px] leading-5 text-emerald-700/80">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* ACTIVE ACCESS                                                              */
/* -------------------------------------------------------------------------- */

function ActiveAccessCard({
  access,
  now,
  onBrowse,
}: {
  access: UserTaskAccess;
  now: number;
  onBrowse: () => void;
}) {
  const expiresAt = access.expires_at
    ? new Date(access.expires_at).getTime()
    : null;

  const remaining =
    expiresAt !== null && Number.isFinite(expiresAt)
      ? expiresAt - now
      : null;

  const expired =
    remaining !== null && remaining <= 0;

  const active =
    Boolean(access.is_active) && !expired;

  return (
    <section
      className={`relative overflow-hidden rounded-[32px] border p-6 shadow-[0_24px_70px_rgba(18,55,42,0.10)] sm:p-8 ${
        active
          ? "border-[#12372a] bg-[#12372a] text-white"
          : "border-red-100 bg-white text-[#12372a]"
      }`}
    >
      {active && (
        <>
          <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        </>
      )}

      <div className="relative">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  active
                    ? "bg-white/10 text-emerald-300"
                    : "bg-red-50 text-red-500"
                }`}
              >
                {active ? "✓" : "!"}
              </span>

              <span
                className={`text-[9px] font-black uppercase tracking-[0.18em] ${
                  active
                    ? "text-white/45"
                    : "text-gray-400"
                }`}
              >
                Your task access
              </span>
            </div>

            <h2
              className={`mt-3 text-2xl font-black tracking-[-0.04em] ${
                active
                  ? "text-white"
                  : "text-[#12372a]"
              }`}
            >
              {active
                ? "You're ready to earn"
                : "Your access has expired"}
            </h2>

            <p
              className={`mt-2 max-w-xl text-xs leading-5 ${
                active
                  ? "text-white/45"
                  : "text-gray-500"
              }`}
            >
              {active
                ? "Your Task Wallet access is active. Browse eligible tasks and start completing tasks to earn rewards."
                : "Renew your Task Access to continue claiming eligible paid tasks."}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] ${
              active
                ? "bg-emerald-400/10 text-emerald-300"
                : "bg-red-50 text-red-600"
            }`}
          >
            {active ? "Active access" : "Expired"}
          </span>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "Amount paid",
              value: formatNaira(access.amount_paid),
            },
            {
              label: "Activated",
              value: formatDate(access.activated_at),
            },
            {
              label: "Expires",
              value: formatDate(access.expires_at),
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border p-4 ${
                active
                  ? "border-white/10 bg-white/[0.05]"
                  : "border-gray-100 bg-[#f8faf9]"
              }`}
            >
              <p
                className={`text-[9px] font-black uppercase tracking-[0.12em] ${
                  active
                    ? "text-white/35"
                    : "text-gray-400"
                }`}
              >
                {item.label}
              </p>

              <p
                className={`mt-2 text-sm font-black ${
                  active
                    ? "text-white"
                    : "text-[#12372a]"
                }`}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div
          className={`mt-5 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            active
              ? "border-white/10 bg-white/[0.04]"
              : "border-red-100 bg-red-50/50"
          }`}
        >
          <div>
            <p
              className={`text-[9px] font-black uppercase tracking-[0.14em] ${
                active
                  ? "text-white/35"
                  : "text-red-400"
              }`}
            >
              Access status
            </p>

            <p
              className={`mt-1 text-sm font-black ${
                active
                  ? "text-emerald-300"
                  : "text-red-600"
              }`}
            >
              {remaining !== null
                ? formatRemaining(remaining)
                : active
                  ? "Active access"
                  : "Expired"}
            </p>
          </div>

          {active ? (
            <button
              type="button"
              onClick={onBrowse}
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-black text-white shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Browse eligible tasks
              <ArrowIcon />
            </button>
          ) : (
            <p className="text-[10px] font-semibold leading-5 text-red-600/70 sm:max-w-xs sm:text-right">
              Choose a new access plan below to restore
              Task Wallet access.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* PLAN CARD                                                                  */
/* -------------------------------------------------------------------------- */

function PlanCard({
  plan,
  purchasing,
  currentAccess,
  hasActiveAccess,
  onPurchase,
}: {
  plan: TaskAccessPlan;
  purchasing: boolean;
  currentAccess: UserTaskAccess | null;
  hasActiveAccess: boolean;
  onPurchase: (plan: TaskAccessPlan) => void;
}) {
  const tierStyle = getTierStyle(plan.tier);
  const duration = getDurationDays(plan);

  const isCurrentPlan =
    currentAccess?.task_access_plan_id === plan.id;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[30px] border bg-white shadow-[0_18px_55px_rgba(16,24,40,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_70px_rgba(16,24,40,0.09)] ${
        isCurrentPlan
          ? "border-emerald-200 ring-4 ring-emerald-500/5"
          : "border-[#eaecf0]"
      }`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 ${tierStyle.accent}`}
      />

      {isCurrentPlan && (
        <div className="absolute right-5 top-5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] text-emerald-700">
          Current plan
        </div>
      )}

      <div className="flex h-full flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] ${tierStyle.badge}`}
          >
            <span>{tierStyle.icon}</span>
            {plan.tier}
          </span>

          {!plan.is_active && (
            <span className="rounded-full bg-red-50 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-red-600">
              Unavailable
            </span>
          )}
        </div>

        <div className="mt-7">
          <h2 className="text-2xl font-black tracking-[-0.045em] text-[#12372a]">
            {plan.name}
          </h2>

          <p className="mt-3 min-h-[48px] text-xs leading-6 text-gray-500">
            {plan.description ||
              "Unlock eligible PayNova tasks and start earning verified rewards."}
          </p>
        </div>

        <div className="mt-7 rounded-2xl bg-[#f7faf8] p-4">
          <p className="text-[9px] font-black uppercase tracking-[0.16em] text-gray-400">
            Access price
          </p>

          <p className="mt-1 text-3xl font-black tracking-[-0.05em] text-[#12372a]">
            {formatNaira(plan.price)}
          </p>

          {duration > 0 && (
            <p className="mt-1 text-[10px] font-bold text-gray-400">
              Valid for {duration}{" "}
              {duration === 1 ? "day" : "days"}
            </p>
          )}
        </div>

        <div className="my-7 h-px bg-gray-100" />

        <div className="space-y-3">
          {getPlanFeatures(plan).map((feature) => (
            <div
              key={feature}
              className="flex items-start gap-3"
            >
              <CheckIcon />

              <span className="text-xs font-bold leading-5 text-gray-600">
                {feature}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-8">
          <button
            type="button"
            disabled={purchasing || !plan.is_active}
            onClick={() => onPurchase(plan)}
            className="group flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl bg-[#12372a] px-5 py-3 text-xs font-black text-white shadow-lg shadow-[#12372a]/10 transition hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-emerald-600/15 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-[#12372a]"
          >
            {purchasing ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                Activating...
              </>
            ) : (
              <>
                {isCurrentPlan && hasActiveAccess
                  ? "Extend this plan"
                  : isCurrentPlan
                    ? "Renew access"
                    : "Get task access"}

                <ArrowIcon />
              </>
            )}
          </button>

          <p className="mt-3 text-center text-[9px] leading-4 text-gray-400">
            Payment is deducted securely from your PayNova
            main wallet balance.
          </p>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* PURCHASE MODAL                                                             */
/* -------------------------------------------------------------------------- */

function PurchaseModal({
  plan,
  purchasing,
  onClose,
  onConfirm,
}: {
  plan: TaskAccessPlan;
  purchasing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const duration = getDurationDays(plan);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !purchasing) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, purchasing]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#07130e]/60 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-access-title"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !purchasing
        ) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-[30px] border border-white/20 bg-white shadow-[0_30px_100px_rgba(0,0,0,0.24)]">
        <div className="relative overflow-hidden bg-[#12372a] p-6 text-white sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg text-emerald-300">
                ✓
              </div>

              <p className="mt-5 text-[9px] font-black uppercase tracking-[0.18em] text-white/45">
                Task Access
              </p>

              <h2
                id="purchase-access-title"
                className="mt-2 text-2xl font-black tracking-[-0.04em]"
              >
                Confirm your access
              </h2>
            </div>

            <button
              type="button"
              disabled={purchasing}
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-black text-white/60 transition hover:bg-white/15 hover:text-white disabled:opacity-40"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-7">
          <p className="text-sm leading-6 text-gray-500">
            You're about to activate{" "}
            <span className="font-black text-[#12372a]">
              {plan.name}
            </span>{" "}
            for your PayNova Task Wallet.
          </p>

          <div className="mt-5 overflow-hidden rounded-2xl border border-gray-100 bg-[#f8faf9]">
            {[
              {
                label: "Plan",
                value: plan.name,
              },
              {
                label: "Access price",
                value: formatNaira(plan.price),
                valueClass: "text-emerald-600",
              },
              {
                label: "Duration",
                value:
                  duration > 0
                    ? `${duration} ${
                        duration === 1 ? "day" : "days"
                      }`
                    : "As specified",
              },
              {
                label: "Payment source",
                value: "Main wallet",
              },
            ].map((item, index, array) => (
              <div
                key={item.label}
                className={`flex items-center justify-between gap-4 p-4 ${
                  index < array.length - 1
                    ? "border-b border-gray-100"
                    : ""
                }`}
              >
                <span className="text-xs font-medium text-gray-400">
                  {item.label}
                </span>

                <span
                  className={`max-w-[60%] truncate text-right text-sm font-black ${
                    item.valueClass ??
                    "text-[#12372a]"
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
            <div className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-amber-600">
                !
              </span>

              <div>
                <p className="text-xs font-black text-amber-800">
                  Before you continue
                </p>

                <p className="mt-1 text-[11px] leading-5 text-amber-700/80">
                  The access fee will be deducted from your
                  main wallet balance. Make sure your wallet
                  has enough funds before confirming.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.14em] text-emerald-700">
              After activation
            </p>

            <div className="mt-3 space-y-2">
              {[
                "Access eligible paid tasks",
                "Submit genuine task proof",
                "Earn verified task rewards",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2"
                >
                  <span className="text-xs font-black text-emerald-600">
                    ✓
                  </span>

                  <span className="text-[11px] font-semibold text-emerald-800/80">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              disabled={purchasing}
              onClick={onClose}
              className="min-h-12 flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-black text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={purchasing}
              onClick={onConfirm}
              className="min-h-12 flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
            >
              {purchasing ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                  Activating...
                </span>
              ) : (
                "Confirm & activate"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* EMPTY STATE                                                                */
/* -------------------------------------------------------------------------- */

function EmptyPlans({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <section className="mt-6 rounded-[30px] border border-gray-200 bg-white p-8 text-center shadow-[0_18px_55px_rgba(16,24,40,0.04)] sm:p-12">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#f2f6f3] text-2xl text-gray-400">
        ◌
      </div>

      <p className="mt-5 text-[9px] font-black uppercase tracking-[0.18em] text-gray-400">
        Currently unavailable
      </p>

      <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#12372a]">
        No Task Access plans available
      </h2>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-gray-500">
        There are no active Task Access plans available
        right now. Please check again later.
      </p>

      <button
        type="button"
        onClick={onBack}
        className="mt-6 min-h-11 rounded-xl bg-[#12372a] px-6 py-3 text-xs font-black text-white shadow-lg shadow-[#12372a]/10 transition hover:bg-emerald-600 active:scale-[0.98]"
      >
        Back to tasks
      </button>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* HOW IT WORKS                                                               */
/* -------------------------------------------------------------------------- */

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Choose access",
      description:
        "Select an access plan that matches how long you want to participate in Task Wallet.",
      style: "bg-emerald-50 text-emerald-700",
    },
    {
      number: "02",
      title: "Complete tasks",
      description:
        "Browse eligible tasks, follow every instruction carefully, and submit genuine proof when required.",
      style: "bg-blue-50 text-blue-700",
    },
    {
      number: "03",
      title: "Get rewarded",
      description:
        "Once your task passes verification, the reward is credited according to PayNova's reward process.",
      style: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <section className="mt-10 overflow-hidden rounded-[30px] border border-gray-200 bg-white p-6 shadow-[0_18px_55px_rgba(16,24,40,0.04)] sm:p-8">
      <div className="max-w-2xl">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
          How it works
        </p>

        <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#12372a] sm:text-2xl">
          From access to earnings
        </h2>

        <p className="mt-2 text-xs leading-6 text-gray-500">
          A simple process designed to keep task participation
          clear and transparent.
        </p>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.number}
            className="rounded-[24px] border border-gray-100 bg-[#f8faf9] p-5 transition hover:border-emerald-100 hover:bg-white"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-black ${step.style}`}
            >
              {step.number}
            </div>

            <h3 className="mt-4 text-sm font-black text-[#12372a]">
              {step.title}
            </h3>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* PAGE                                                                       */
/* -------------------------------------------------------------------------- */

export default function TaskAccessPage() {
  const router = useRouter();

  const [plans, setPlans] = useState<TaskAccessPlan[]>([]);
  const [currentAccess, setCurrentAccess] =
    useState<UserTaskAccess | null>(null);

  const [loading, setLoading] = useState(true);
  const [purchasingPlanId, setPurchasingPlanId] =
    useState<number | null>(null);

  const [selectedPlan, setSelectedPlan] =
    useState<TaskAccessPlan | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [now, setNow] = useState(Date.now());

  /* ------------------------------------------------------------------------ */
  /* CLOCK                                                                    */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /* ------------------------------------------------------------------------ */
  /* LOAD DATA                                                                */
  /* ------------------------------------------------------------------------ */

  async function loadPage() {
    try {
      setLoading(true);
      setError("");

      const [plansData, accessData] = await Promise.all([
        getTaskAccessPlans(),
        getMyTaskAccess(),
      ]);

      setPlans(plansData);
      setCurrentAccess(accessData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Task Access.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPage();
  }, []);

  /* ------------------------------------------------------------------------ */
  /* DERIVED STATE                                                            */
  /* ------------------------------------------------------------------------ */

  const activePlans = useMemo(
    () => plans.filter((plan) => plan.is_active),
    [plans],
  );

  const accessExpired = useMemo(() => {
    if (!currentAccess?.expires_at) {
      return false;
    }

    const expiry = new Date(
      currentAccess.expires_at,
    ).getTime();

    return Number.isFinite(expiry) && expiry <= now;
  }, [currentAccess, now]);

  const hasActiveAccess = Boolean(
    currentAccess?.is_active && !accessExpired,
  );

  /* ------------------------------------------------------------------------ */
  /* PURCHASE                                                                 */
  /* ------------------------------------------------------------------------ */

  function handlePurchase(plan: TaskAccessPlan) {
    setError("");
    setSuccess("");

    if (!plan.is_active) {
      setError(
        "This Task Access plan is currently unavailable.",
      );
      return;
    }

    setSelectedPlan(plan);
  }

  async function confirmPurchase() {
    if (
      !selectedPlan ||
      purchasingPlanId !== null
    ) {
      return;
    }

    const plan = selectedPlan;

    try {
      setError("");
      setSuccess("");
      setPurchasingPlanId(plan.id);

      const result = await purchaseTaskAccess(plan.id);

      setCurrentAccess(result.access);

      setSuccess(
        result.message ||
          `${plan.name} has been activated successfully.`,
      );

      setSelectedPlan(null);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to activate this Task Access plan.",
      );
    } finally {
      setPurchasingPlanId(null);
    }
  }

  /* ------------------------------------------------------------------------ */
  /* LOADING                                                                  */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return <LoadingPage />;
  }

  /* ------------------------------------------------------------------------ */
  /* PAGE                                                                     */
  /* ------------------------------------------------------------------------ */

  return (
    <>
      <main className="min-h-screen bg-[#f6faf7] px-4 py-5 text-[#12372a] sm:px-6 sm:py-7 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-7xl">
          {/* HEADER */}

          <header className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl px-1 py-2 text-xs font-black text-gray-500 transition hover:text-emerald-700"
            >
              <span className="text-base transition-transform duration-200 group-hover:-translate-x-0.5">
                ←
              </span>

              Back to tasks
            </button>

            <button
              type="button"
              onClick={() =>
                router.push("/tasks/history")
              }
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-[10px] font-black text-gray-600 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 active:scale-[0.98]"
            >
              Task activity
            </button>
          </header>

          {/* HERO */}

          <section className="relative mt-6 overflow-hidden rounded-[32px] bg-[#12372a] px-6 py-8 text-white shadow-[0_24px_75px_rgba(18,55,42,0.14)] sm:px-9 sm:py-10 lg:px-12 lg:py-12">
            <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
            <div className="pointer-events-none absolute right-16 top-1/2 hidden h-24 w-24 -translate-y-1/2 rounded-full border border-white/5 lg:block" />

            <div className="relative max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.7)]" />

                <span className="text-[9px] font-black uppercase tracking-[0.17em] text-white/60">
                  PayNova Task Wallet
                </span>
              </div>

              <h1 className="mt-5 text-3xl font-black leading-[1.08] tracking-[-0.055em] sm:text-4xl lg:text-5xl">
                Unlock tasks.
                <br />
                <span className="text-emerald-300">
                  Start earning.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55">
                Choose a Task Access plan to unlock eligible
                paid tasks. Complete genuine tasks, submit
                valid proof, and earn verified rewards through
                PayNova.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                {[
                  ["Simple", "Choose your access"],
                  ["Flexible", "Multiple plans"],
                  ["Transparent", "Clear pricing"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3"
                  >
                    <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/35">
                      {label}
                    </p>

                    <p className="mt-1 text-xs font-black">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ALERTS */}

          {error && (
            <ErrorBanner
              message={error}
              onRetry={() => void loadPage()}
            />
          )}

          {success && (
            <SuccessBanner message={success} />
          )}

          {/* CURRENT ACCESS */}

          {currentAccess && (
            <div className="mt-6">
              <ActiveAccessCard
                access={currentAccess}
                now={now}
                onBrowse={() => router.push("/tasks")}
              />
            </div>
          )}

          {/* PLANS HEADER */}

          <section className="mt-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                  Choose your access
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-[#12372a] sm:text-3xl">
                  Task Access Plans
                </h2>

                <p className="mt-2 max-w-2xl text-xs leading-6 text-gray-500">
                  Pick the access level that works for you.
                  Your selected plan determines how long
                  your Task Wallet access remains active.
                </p>
              </div>

              <div className="w-fit rounded-full border border-gray-200 bg-white px-3 py-2 text-[9px] font-black uppercase tracking-[0.12em] text-gray-500 shadow-sm">
                {activePlans.length}{" "}
                {activePlans.length === 1
                  ? "plan"
                  : "plans"}{" "}
                available
              </div>
            </div>
          </section>

          {/* PLANS */}

          {activePlans.length === 0 ? (
            <EmptyPlans
              onBack={() => router.push("/tasks")}
            />
          ) : (
            <section className="mt-6 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {activePlans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  purchasing={
                    purchasingPlanId === plan.id
                  }
                  currentAccess={currentAccess}
                  hasActiveAccess={hasActiveAccess}
                  onPurchase={handlePurchase}
                />
              ))}
            </section>
          )}

          {/* ACTIVE ACCESS CTA */}

          {hasActiveAccess && (
            <section className="mt-7 overflow-hidden rounded-[26px] border border-emerald-100 bg-emerald-50 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-emerald-600">
                    ✓
                  </span>

                  <div>
                    <p className="text-xs font-black text-emerald-800">
                      Your access is already active
                    </p>

                    <p className="mt-1 max-w-xl text-[11px] leading-5 text-emerald-700/75">
                      You don't need to purchase another plan
                      to browse your eligible tasks. Continue
                      to the marketplace whenever you're ready.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/tasks")}
                  className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-emerald-600/10 transition hover:bg-emerald-700 active:scale-[0.98]"
                >
                  Browse tasks
                  <ArrowIcon />
                </button>
              </div>
            </section>
          )}

          {/* HOW IT WORKS */}

          <HowItWorks />

          {/* IMPORTANT INFORMATION */}

          <section className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-[26px] border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-blue-600">
                  i
                </span>

                <div>
                  <p className="text-xs font-black text-blue-800">
                    Complete tasks honestly
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-blue-700/75">
                    Submit genuine proof that follows the task
                    requirements. Invalid or misleading
                    submissions may be rejected.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[26px] border border-amber-100 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-amber-600">
                  !
                </span>

                <div>
                  <p className="text-xs font-black text-amber-800">
                    Access is time-limited
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-amber-700/75">
                    Your access expires according to the plan
                    duration. Purchase only a plan you understand
                    and intend to use.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* FOOTER */}

          <footer className="pb-10 pt-7 text-center">
            <p className="text-[10px] leading-5 text-gray-400">
              Task Access payments are deducted from your
              PayNova main wallet balance. Task rewards are
              credited after successful verification.
            </p>
          </footer>
        </div>
      </main>

      {/* PURCHASE MODAL */}

      {selectedPlan && (
        <PurchaseModal
          plan={selectedPlan}
          purchasing={
            purchasingPlanId === selectedPlan.id
          }
          onClose={() => {
            if (purchasingPlanId === null) {
              setSelectedPlan(null);
            }
          }}
          onConfirm={confirmPurchase}
        />
      )}
    </>
  );
}