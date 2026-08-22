"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  DollarSign,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  WalletCards,
} from "lucide-react";

import ActiveInvestmentCircle from "@/components/investments/ActiveInvestmentCircle";

import {
  getInvestmentPlans,
  getMyInvestments,
  startInvestment,
  type Investment,
  type InvestmentPlan,
} from "@/lib/api";

/* -------------------------------------------------------------------------- */
/* TYPES */
/* -------------------------------------------------------------------------- */

type PlanTier = {
  label: string;
  badgeClass: string;
  accentClass: string;
  iconClass: string;
  numberClass: string;
};

type NoticeType = "error" | "success";

type NoticeProps = {
  type: NoticeType;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
};

/* -------------------------------------------------------------------------- */
/* HELPERS */
/* -------------------------------------------------------------------------- */

function formatNaira(value: string | number | null | undefined) {
  const amount = typeof value === "number" ? value : Number(value ?? 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function normalizeInvestmentPlans(response: unknown): InvestmentPlan[] {
  if (Array.isArray(response)) {
    return response.filter(
      (item): item is InvestmentPlan =>
        Boolean(
          item &&
            typeof item === "object" &&
            "id" in item &&
            "name" in item,
        ),
    );
  }

  if (response && typeof response === "object") {
    const object = response as Record<string, unknown>;

    const possibleArrays = [
      object.plans,
      object.data,
      object.investment_plans,
      object.items,
      object.results,
    ];

    for (const value of possibleArrays) {
      if (Array.isArray(value)) {
        return value.filter(
          (item): item is InvestmentPlan =>
            Boolean(
              item &&
                typeof item === "object" &&
                "id" in item &&
                "name" in item,
            ),
        );
      }
    }
  }

  return [];
}

function normalizeInvestments(response: unknown): Investment[] {
  if (Array.isArray(response)) {
    return response.filter(
      (item): item is Investment =>
        Boolean(
          item &&
            typeof item === "object" &&
            "id" in item,
        ),
    );
  }

  if (response && typeof response === "object") {
    const object = response as Record<string, unknown>;

    const possibleArrays = [
      object.investments,
      object.data,
      object.items,
      object.results,
    ];

    for (const value of possibleArrays) {
      if (Array.isArray(value)) {
        return value.filter(
          (item): item is Investment =>
            Boolean(
              item &&
                typeof item === "object" &&
                "id" in item,
            ),
        );
      }
    }
  }

  return [];
}

function getPlanTier(index: number): PlanTier {
  const tiers: PlanTier[] = [
    {
      label: "Starter",
      badgeClass:
        "border-slate-200 bg-slate-50 text-slate-600",
      accentClass:
        "from-slate-400 via-slate-500 to-slate-600",
      iconClass:
        "bg-slate-100 text-slate-600",
      numberClass: "text-slate-950",
    },
    {
      label: "Popular",
      badgeClass:
        "border-emerald-200 bg-emerald-50 text-emerald-700",
      accentClass:
        "from-emerald-500 via-emerald-600 to-teal-600",
      iconClass:
        "bg-emerald-50 text-emerald-600",
      numberClass: "text-emerald-700",
    },
    {
      label: "Premium",
      badgeClass:
        "border-amber-200 bg-amber-50 text-amber-700",
      accentClass:
        "from-amber-400 via-orange-400 to-orange-500",
      iconClass:
        "bg-amber-50 text-amber-600",
      numberClass: "text-amber-700",
    },
    {
      label: "Exclusive",
      badgeClass:
        "border-teal-200 bg-teal-50 text-teal-700",
      accentClass:
        "from-teal-500 via-emerald-500 to-emerald-600",
      iconClass:
        "bg-teal-50 text-teal-600",
      numberClass: "text-teal-700",
    },
  ];

  return (
    tiers[index] ?? {
      label: "Investment",
      badgeClass:
        "border-emerald-200 bg-emerald-50 text-emerald-700",
      accentClass:
        "from-emerald-500 via-emerald-600 to-teal-600",
      iconClass:
        "bg-emerald-50 text-emerald-600",
      numberClass: "text-emerald-700",
    }
  );
}

function getProgress(investment: Investment) {
  const completed = Number(investment.days_completed || 0);
  const cycle = Math.max(Number(investment.cycle_days || 1), 1);

  return Math.min(
    Math.max(Math.round((completed / cycle) * 100), 0),
    100,
  );
}

function getStatusConfig(status: string) {
  const normalized = String(status || "").toUpperCase();

  if (normalized === "ACTIVE") {
    return {
      label: "Active",
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    };
  }

  if (normalized === "COMPLETED") {
    return {
      label: "Completed",
      className:
        "border-blue-200 bg-blue-50 text-blue-700",
      dot: "bg-blue-500",
    };
  }

  if (normalized === "CANCELLED") {
    return {
      label: "Cancelled",
      className:
        "border-red-200 bg-red-50 text-red-700",
      dot: "bg-red-500",
    };
  }

  return {
    label: status || "Pending",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  };
}

/* -------------------------------------------------------------------------- */
/* STATUS */
/* -------------------------------------------------------------------------- */

function InvestmentStatus({
  status,
}: {
  status: string;
}) {
  const config = getStatusConfig(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.08em] ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />
      {config.label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* NOTICE */
/* -------------------------------------------------------------------------- */

function Notice({
  type,
  message,
  onRetry,
  retrying = false,
}: NoticeProps) {
  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-7 flex items-start gap-3 rounded-[22px] border p-4 shadow-sm ${
        isError
          ? "border-red-100 bg-red-50"
          : "border-emerald-100 bg-emerald-50"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ${
          isError
            ? "text-red-600"
            : "text-emerald-600"
        }`}
      >
        {isError ? (
          <Info className="h-4 w-4" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-black ${
            isError
              ? "text-red-900"
              : "text-emerald-900"
          }`}
        >
          {isError
            ? "Something needs attention"
            : "Investment started successfully"}
        </p>

        <p
          className={`mt-1 break-words text-xs leading-5 ${
            isError
              ? "text-red-700"
              : "text-emerald-700"
          }`}
        >
          {message}
        </p>
      </div>

      {isError && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-[10px] font-black text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              retrying ? "animate-spin" : ""
            }`}
          />
          Retry
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SUMMARY CARD */
/* -------------------------------------------------------------------------- */

function SummaryCard({
  icon,
  label,
  value,
  description,
  positive = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="group rounded-[22px] border border-slate-100 bg-white/80 p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md sm:p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-100">
          {icon}
        </div>

        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
      </div>

      <p
        className={`mt-3 truncate text-xl font-black tracking-tight sm:text-[22px] ${
          positive
            ? "text-emerald-600"
            : "text-slate-950"
        }`}
      >
        {value}
      </p>

      <p className="mt-1 text-[10px] font-medium text-slate-400">
        {description}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PLAN SKELETON */
/* -------------------------------------------------------------------------- */

function PlanSkeleton() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
      <div className="h-1.5 animate-pulse bg-slate-100" />

      <div className="animate-pulse p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="h-6 w-20 rounded-full bg-slate-100" />
          <div className="h-4 w-16 rounded bg-slate-100" />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-100" />
          <div>
            <div className="h-5 w-28 rounded bg-slate-100" />
            <div className="mt-2 h-2.5 w-20 rounded bg-slate-100" />
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-4/5 rounded bg-slate-100" />
        </div>

        <div className="mt-6 h-24 rounded-[22px] bg-slate-100" />

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <div className="h-3 w-20 rounded bg-slate-100" />
            <div className="mt-2 h-5 w-24 rounded bg-slate-100" />
          </div>

          <div>
            <div className="ml-auto h-3 w-14 rounded bg-slate-100" />
            <div className="mt-2 ml-auto h-5 w-16 rounded bg-slate-100" />
          </div>
        </div>

        <div className="mt-6 h-12 rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* INVESTMENT HISTORY CARD */
/* -------------------------------------------------------------------------- */

function InvestmentHistoryCard({
  investment,
}: {
  investment: Investment;
}) {
  const progress = getProgress(investment);

  return (
    <article className="overflow-hidden rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.035)] transition duration-300 hover:border-emerald-200 hover:shadow-[0_14px_40px_rgba(15,23,42,0.065)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-black text-slate-900">
              Investment #{investment.id}
            </p>

            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />

              <span className="truncate">
                Started {formatDate(investment.started_at)}
              </span>
            </div>
          </div>
        </div>

        <InvestmentStatus status={investment.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3.5">
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
            Investment
          </p>

          <p className="mt-1.5 text-sm font-black text-slate-900">
            {formatNaira(investment.amount)}
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-3.5">
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-600">
            Daily profit
          </p>

          <p className="mt-1.5 text-sm font-black text-emerald-700">
            +{formatNaira(investment.daily_profit)}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-white p-3.5">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
            Total profit
          </p>

          <p className="mt-1.5 text-sm font-black text-slate-900">
            {formatNaira(investment.total_profit)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
            Progress
          </p>

          <p className="mt-1.5 text-sm font-black text-slate-900">
            {progress}%
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[10px]">
          <span className="font-medium text-slate-400">
            {investment.days_completed} of {investment.cycle_days} days
          </span>

          <span className="font-black text-slate-600">
            {progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* PLAN CARD */
/* -------------------------------------------------------------------------- */

function InvestmentPlanCard({
  plan,
  index,
  hasActiveInvestment,
  isStarting,
  onStart,
}: {
  plan: InvestmentPlan;
  index: number;
  hasActiveInvestment: boolean;
  isStarting: boolean;
  onStart: (planId: number) => void;
}) {
  const tier = getPlanTier(index);

  return (
    <article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[30px] border bg-white transition duration-300 ${
        index === 1
          ? "border-emerald-200 shadow-[0_18px_55px_rgba(5,150,105,0.10)]"
          : "border-slate-200 shadow-[0_12px_40px_rgba(15,23,42,0.045)]"
      } hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_24px_65px_rgba(15,23,42,0.09)]`}
    >
      {/* Top accent */}
      <div
        className={`h-1.5 w-full bg-gradient-to-r ${tier.accentClass}`}
      />

      {index === 1 && (
        <div className="absolute right-4 top-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-white shadow-sm">
            <Sparkles className="h-3 w-3 text-emerald-400" />
            Most popular
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${tier.badgeClass}`}
          >
            {tier.label}
          </span>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
            <Clock3 className="h-3.5 w-3.5" />
            {plan.cycle_days} days
          </span>
        </div>

        {/* Name */}
        <div className="mt-5 flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tier.iconClass}`}
          >
            <TrendingUp className="h-[19px] w-[19px]" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-xl font-black tracking-[-0.025em] text-slate-950">
              {plan.name}
            </h3>

            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.11em] text-slate-400">
              {plan.cycle_days}-day cycle
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="mt-4 min-h-[42px] text-xs leading-5 text-slate-500">
          {plan.description ||
            "A structured investment plan with a defined amount and cycle."}
        </p>

        {/* Main investment figure */}
        <div className="relative mt-6 overflow-hidden rounded-[24px] border border-emerald-100 bg-gradient-to-br from-emerald-50 via-[#f7fbf9] to-teal-50 p-4">
          <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-emerald-100/60 blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-sm">
                <WalletCards className="h-4 w-4 text-emerald-600" />
              </div>

              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
                Minimum investment
              </p>
            </div>

            <p className="mt-3 break-words text-[22px] font-black tracking-[-0.03em] text-slate-950">
              {formatNaira(plan.minimum_amount)}
            </p>

            {plan.maximum_amount !== null &&
              plan.maximum_amount !== undefined && (
                <p className="mt-1 text-[10px] font-medium text-slate-400">
                  Up to {formatNaira(plan.maximum_amount)}
                </p>
              )}
          </div>
        </div>

        {/* Metrics */}
        <div className="mt-5 grid grid-cols-2 divide-x divide-slate-100 rounded-2xl border border-slate-100 bg-white">
          <div className="p-3.5">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-slate-400">
              Daily profit
            </p>

            <p
              className={`mt-1.5 text-sm font-black ${tier.numberClass}`}
            >
              +{formatNaira(plan.daily_profit)}
            </p>
          </div>

          <div className="p-3.5 text-right">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-slate-400">
              Cycle
            </p>

            <p className="mt-1.5 text-sm font-black text-slate-900">
              {plan.cycle_days} days
            </p>
          </div>
        </div>

        {/* Withdrawal */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />

            <span className="truncate text-[10px] font-medium text-slate-400">
              Minimum withdrawal
            </span>
          </div>

          <span className="shrink-0 text-[10px] font-black text-slate-700">
            {formatNaira(plan.minimum_withdrawal)}
          </span>
        </div>

        {/* CTA */}
        <button
          type="button"
          disabled={isStarting || hasActiveInvestment}
          onClick={() => onStart(plan.id)}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 text-sm font-black text-white shadow-[0_10px_28px_rgba(5,150,105,0.18)] transition duration-200 hover:-translate-y-0.5 hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:bg-none disabled:text-slate-400 disabled:shadow-none"
        >
          {isStarting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Starting...
            </>
          ) : hasActiveInvestment ? (
            <>
              <Check className="h-4 w-4" />
              Already invested
            </>
          ) : (
            <>
              Start investment
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        {hasActiveInvestment && (
          <p className="mt-2.5 text-center text-[9px] font-medium leading-4 text-slate-400">
            You already have an active investment.
          </p>
        )}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN PAGE */
/* -------------------------------------------------------------------------- */

export default function InvestmentsPage() {
  const [plans, setPlans] = useState<InvestmentPlan[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);

  const [plansLoading, setPlansLoading] = useState(true);
  const [investmentsLoading, setInvestmentsLoading] = useState(true);

  const [startingPlanId, setStartingPlanId] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [retrying, setRetrying] = useState(false);

  /* ---------------------------------------------------------------------- */
  /* LOAD DATA */
  /* ---------------------------------------------------------------------- */

  async function loadPlans(showLoader = true) {
    try {
      if (showLoader) {
        setPlansLoading(true);
      }

      const response = await getInvestmentPlans();

      setPlans(normalizeInvestmentPlans(response));
    } catch (err) {
      console.error(
        "Failed to load investment plans:",
        err,
      );

      setPlans([]);

      throw err;
    } finally {
      setPlansLoading(false);
    }
  }

  async function loadInvestments() {
    try {
      setInvestmentsLoading(true);

      const response = await getMyInvestments();

      setInvestments(normalizeInvestments(response));
    } catch (err) {
      console.error(
        "Failed to load investments:",
        err,
      );

      setInvestments([]);

      throw err;
    } finally {
      setInvestmentsLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadPage() {
      try {
        setError("");

        const [plansResponse, investmentsResponse] =
          await Promise.all([
            getInvestmentPlans(),
            getMyInvestments(),
          ]);

        if (!mounted) return;

        setPlans(normalizeInvestmentPlans(plansResponse));
        setInvestments(
          normalizeInvestments(investmentsResponse),
        );
      } catch (err) {
        if (!mounted) return;

        console.error(
          "Failed to load investment page:",
          err,
        );

        setPlans([]);
        setInvestments([]);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your investment data. Please try again.",
        );
      } finally {
        if (mounted) {
          setPlansLoading(false);
          setInvestmentsLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      mounted = false;
    };
  }, []);

  /* ---------------------------------------------------------------------- */
  /* RETRY */
  /* ---------------------------------------------------------------------- */

  async function handleRetry() {
    try {
      setRetrying(true);
      setError("");

      const [plansResponse, investmentsResponse] =
        await Promise.all([
          getInvestmentPlans(),
          getMyInvestments(),
        ]);

      setPlans(normalizeInvestmentPlans(plansResponse));
      setInvestments(normalizeInvestments(investmentsResponse));
    } catch (err) {
      console.error(
        "Failed to retry investments:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to refresh your investment data.",
      );
    } finally {
      setRetrying(false);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* START INVESTMENT */
  /* ---------------------------------------------------------------------- */

  async function handleStartInvestment(planId: number) {
    setError("");
    setSuccess("");

    try {
      setStartingPlanId(planId);

      const investment = await startInvestment(planId);

      setInvestments((current) => [
        investment,
        ...current,
      ]);

      setSuccess(
        `Investment #${investment.id} has been started successfully.`,
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error(
        "Failed to start investment:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start this investment. Please check your balance and try again.",
      );
    } finally {
      setStartingPlanId(null);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* DERIVED DATA */
  /* ---------------------------------------------------------------------- */

  const activeInvestments = useMemo(
    () =>
      investments.filter(
        (investment) =>
          String(investment.status || "").toUpperCase() ===
          "ACTIVE",
      ),
    [investments],
  );

  const activeInvestment = activeInvestments[0] ?? null;

  const hasActiveInvestment = activeInvestment !== null;

  const totalInvested = useMemo(
    () =>
      investments.reduce(
        (total, investment) =>
          total + Number(investment.amount || 0),
        0,
      ),
    [investments],
  );

  const totalProfit = useMemo(
    () =>
      investments.reduce(
        (total, investment) =>
          total + Number(investment.total_profit || 0),
        0,
      ),
    [investments],
  );

  const completedInvestments = useMemo(
    () =>
      investments.filter(
        (investment) =>
          String(investment.status || "").toUpperCase() ===
          "COMPLETED",
      ).length,
    [investments],
  );

  /* ---------------------------------------------------------------------- */
  /* RENDER */
  /* ---------------------------------------------------------------------- */

  return (
    <main className="min-h-screen w-full bg-[#f5f8f6] text-slate-950">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ---------------------------------------------------------------- */}
        {/* HERO */}
        {/* ---------------------------------------------------------------- */}

        <header className="relative mb-8 overflow-hidden rounded-[32px] border border-[#dce9e2] bg-white shadow-[0_20px_70px_rgba(16,40,28,0.06)]">
          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-teal-100/50 blur-3xl" />

          <div className="pointer-events-none absolute right-[30%] top-1/2 h-40 w-40 rounded-full bg-lime-50/50 blur-3xl" />

          <div className="relative p-5 sm:p-7 lg:p-9">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />

                  <span className="text-[9px] font-black uppercase tracking-[0.18em] text-emerald-700">
                    PayNova Investments
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-black tracking-[-0.055em] text-slate-950 sm:text-4xl lg:text-[48px] lg:leading-[1.05]">
                  Put your funds to work.
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-500 sm:text-[15px]">
                  Explore structured investment plans,
                  review the terms of each option and
                  keep track of your investment cycle
                  from one simple place.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 shadow-sm">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-[10px] font-bold text-slate-600">
                      Clear plan terms
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 shadow-sm">
                    <Clock3 className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-[10px] font-bold text-slate-600">
                      Defined cycles
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard"
                className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-black text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 sm:w-fit"
              >
                Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Summary */}
            <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
              <SummaryCard
                icon={<TrendingUp className="h-4 w-4" />}
                label="Active"
                value={String(activeInvestments.length)}
                description="Currently running"
              />

              <SummaryCard
                icon={<WalletCards className="h-4 w-4" />}
                label="Total invested"
                value={formatNaira(totalInvested)}
                description={`${investments.length} total investment${
                  investments.length === 1 ? "" : "s"
                }`}
              />

              <SummaryCard
                icon={<DollarSign className="h-4 w-4" />}
                label="Recorded profit"
                value={formatNaira(totalProfit)}
                description={`${completedInvestments} completed cycle${
                  completedInvestments === 1 ? "" : "s"
                }`}
                positive
              />
            </div>
          </div>
        </header>

        {/* ---------------------------------------------------------------- */}
        {/* NOTICES */}
        {/* ---------------------------------------------------------------- */}

        {error && (
          <Notice
            type="error"
            message={error}
            onRetry={handleRetry}
            retrying={retrying}
          />
        )}

        {success && (
          <Notice
            type="success"
            message={success}
          />
        )}

        {/* ---------------------------------------------------------------- */}
        {/* ACTIVE INVESTMENT */}
        {/* ---------------------------------------------------------------- */}

        {!investmentsLoading && activeInvestment && (
          <section className="mb-11">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />

                  <span className="text-[9px] font-black uppercase tracking-[0.17em] text-emerald-700">
                    Investment in progress
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.045em] text-slate-950 sm:text-3xl">
                  Your active investment
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Monitor your current cycle and
                  investment progress below.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-2xl border border-emerald-100 bg-white px-4 py-3 shadow-sm sm:flex">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />

                <span className="text-xs font-bold text-slate-600">
                  Investment overview
                </span>
              </div>
            </div>

            <ActiveInvestmentCircle
              investment={activeInvestment}
            />
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* PLANS */}
        {/* ---------------------------------------------------------------- */}

        <section>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600">
                Explore options
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] text-slate-950 sm:text-3xl">
                Choose an investment plan
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Compare minimum amounts, cycle
                durations and listed profit details
                before choosing a plan.
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex">
              <Clock3 className="h-4 w-4 text-emerald-600" />

              <span className="text-xs font-bold text-slate-600">
                Defined investment cycles
              </span>
            </div>
          </div>

          {plansLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <PlanSkeleton key={item} />
              ))}
            </div>
          ) : plans.length === 0 ? (
            <div className="overflow-hidden rounded-[30px] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-[0_12px_40px_rgba(15,23,42,0.035)]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>

              <h3 className="mt-5 text-base font-black text-slate-950">
                No plans available right now
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                There are currently no active
                investment plans available. Check
                again shortly.
              </p>

              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-black text-white shadow-[0_10px_25px_rgba(5,150,105,0.18)] transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    retrying ? "animate-spin" : ""
                  }`}
                />

                {retrying ? "Checking..." : "Check again"}
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map((plan, index) => (
                <InvestmentPlanCard
                  key={plan.id}
                  plan={plan}
                  index={index}
                  hasActiveInvestment={
                    hasActiveInvestment
                  }
                  isStarting={
                    startingPlanId === plan.id
                  }
                  onStart={handleStartInvestment}
                />
              ))}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* HISTORY */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-11 overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_14px_45px_rgba(15,23,42,0.045)]">
          <div className="border-b border-slate-100 p-5 sm:p-6 lg:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-600">
                  Your activity
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] text-slate-950">
                  Investment history
                </h2>

                <p className="mt-1.5 text-sm leading-6 text-slate-500">
                  A complete view of your investment
                  activity and cycle progress.
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-2xl bg-slate-50 px-3.5 py-2.5">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />

                <span className="text-xs font-black text-slate-600">
                  {investments.length} investment
                  {investments.length === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-7">
            {investmentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-40 animate-pulse rounded-2xl bg-slate-50"
                  />
                ))}
              </div>
            ) : investments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>

                <h3 className="mt-4 text-sm font-black text-slate-950">
                  No investment activity yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
                  Once you start an investment,
                  your activity and progress will
                  appear here.
                </p>

                <a
                  href="#investment-plans"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 hover:text-emerald-800"
                >
                  Explore plans
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <>
                {/* Mobile / tablet */}
                <div className="grid gap-3 lg:hidden">
                  {investments.map((investment) => (
                    <InvestmentHistoryCard
                      key={investment.id}
                      investment={investment}
                    />
                  ))}
                </div>

                {/* Desktop */}
                <div className="hidden overflow-x-auto lg:block">
                  <div className="min-w-[920px]">
                    <div className="grid grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr_0.8fr] gap-4 rounded-2xl bg-slate-50 px-4 py-3 text-[8px] font-black uppercase tracking-[0.14em] text-slate-400">
                      <span>Investment</span>
                      <span>Amount</span>
                      <span>Daily profit</span>
                      <span>Total profit</span>
                      <span>Progress</span>
                      <span>Status</span>
                    </div>

                    <div className="mt-1">
                      {investments.map((investment) => {
                        const progress =
                          getProgress(investment);

                        return (
                          <div
                            key={investment.id}
                            className="grid grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr_0.8fr] items-center gap-4 border-b border-slate-100 px-4 py-5 transition last:border-b-0 hover:bg-slate-50/60"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                                </div>

                                <p className="truncate text-xs font-black text-slate-800">
                                  Investment #
                                  {investment.id}
                                </p>
                              </div>

                              <p className="mt-1 pl-11 text-[10px] font-medium text-slate-400">
                                Started{" "}
                                {formatDate(
                                  investment.started_at,
                                )}
                              </p>
                            </div>

                            <p className="text-xs font-black text-slate-900">
                              {formatNaira(
                                investment.amount,
                              )}
                            </p>

                            <p className="text-xs font-black text-emerald-600">
                              +
                              {formatNaira(
                                investment.daily_profit,
                              )}
                            </p>

                            <p className="text-xs font-black text-slate-900">
                              {formatNaira(
                                investment.total_profit,
                              )}
                            </p>

                            <div>
                              <div className="flex items-center justify-between text-[9px]">
                                <span className="font-medium text-slate-400">
                                  {
                                    investment.days_completed
                                  }
                                  /
                                  {
                                    investment.cycle_days
                                  }
                                </span>

                                <span className="font-black text-slate-600">
                                  {progress}%
                                </span>
                              </div>

                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
                                  style={{
                                    width: `${progress}%`,
                                  }}
                                />
                              </div>
                            </div>

                            <InvestmentStatus
                              status={
                                investment.status
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* INFORMATION / TRUST */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-6 overflow-hidden rounded-[28px] border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
              </div>

              <div>
                <p className="text-sm font-black text-slate-900">
                  Review before you invest
                </p>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                  Check the investment amount, cycle
                  duration, listed profit details and
                  withdrawal requirements before
                  starting a plan.
                </p>
              </div>
            </div>

            <Link
              href="/transactions"
              className="group inline-flex w-fit items-center gap-1.5 text-xs font-black text-emerald-700 transition hover:text-emerald-800"
            >
              View transactions
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* QUICK NAVIGATION */}
        {/* ---------------------------------------------------------------- */}

        <nav className="flex flex-wrap items-center justify-center gap-1 py-7">
          {[
            {
              href: "/dashboard",
              label: "Dashboard",
            },
            {
              href: "/deposit",
              label: "Deposit",
            },
            {
              href: "/withdrawal",
              label: "Withdraw",
            },
            {
              href: "/transactions",
              label: "Transactions",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-emerald-600"
            >
              {item.label}
              <ChevronRight className="h-3 w-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}