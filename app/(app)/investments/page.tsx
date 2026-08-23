"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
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
  accent: string;
  soft: string;
  icon: string;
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
      accent: "from-violet-400 to-purple-500",
      soft: "bg-violet-500/10 text-violet-300",
      icon: "bg-violet-500/10 text-violet-300",
    },
    {
      label: "Popular",
      accent: "from-fuchsia-400 to-violet-500",
      soft: "bg-fuchsia-500/10 text-fuchsia-300",
      icon: "bg-fuchsia-500/10 text-fuchsia-300",
    },
    {
      label: "Premium",
      accent: "from-amber-400 to-orange-500",
      soft: "bg-amber-500/10 text-amber-300",
      icon: "bg-amber-500/10 text-amber-300",
    },
    {
      label: "Exclusive",
      accent: "from-cyan-400 to-blue-500",
      soft: "bg-cyan-500/10 text-cyan-300",
      icon: "bg-cyan-500/10 text-cyan-300",
    },
  ];

  return (
    tiers[index] ?? {
      label: "Investment",
      accent: "from-violet-400 to-purple-500",
      soft: "bg-violet-500/10 text-violet-300",
      icon: "bg-violet-500/10 text-violet-300",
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
        "border-emerald-400/15 bg-emerald-400/10 text-emerald-300",
      dot: "bg-emerald-400",
    };
  }

  if (normalized === "COMPLETED") {
    return {
      label: "Completed",
      className:
        "border-blue-400/15 bg-blue-400/10 text-blue-300",
      dot: "bg-blue-400",
    };
  }

  if (normalized === "CANCELLED") {
    return {
      label: "Cancelled",
      className:
        "border-red-400/15 bg-red-400/10 text-red-300",
      dot: "bg-red-400",
    };
  }

  return {
    label: status || "Pending",
    className:
      "border-amber-400/15 bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] ${config.className}`}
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
      className={`mb-7 flex items-start gap-3 rounded-[22px] border p-4 ${
        isError
          ? "border-red-500/15 bg-red-500/[0.06]"
          : "border-emerald-500/15 bg-emerald-500/[0.06]"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isError
            ? "bg-red-500/10 text-red-300"
            : "bg-emerald-500/10 text-emerald-300"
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
            isError ? "text-red-200" : "text-emerald-200"
          }`}
        >
          {isError
            ? "Something needs attention"
            : "Investment started successfully"}
        </p>

        <p
          className={`mt-1 break-words text-xs leading-5 ${
            isError ? "text-red-300/80" : "text-emerald-300/80"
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
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] font-black text-slate-300 transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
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
    <div className="group rounded-[22px] border border-white/[0.07] bg-white/[0.035] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-violet-400/20 hover:bg-white/[0.055] sm:p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300 transition group-hover:bg-violet-500/15">
          {icon}
        </div>

        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-slate-500">
          {label}
        </p>
      </div>

      <p
        className={`mt-3 truncate text-xl font-black tracking-tight sm:text-[22px] ${
          positive ? "text-emerald-300" : "text-white"
        }`}
      >
        {value}
      </p>

      <p className="mt-1 text-[10px] font-medium text-slate-500">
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
    <div className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#11131d]">
      <div className="h-1.5 animate-pulse bg-white/[0.06]" />

      <div className="animate-pulse p-5 sm:p-6">
        <div className="h-6 w-20 rounded-full bg-white/[0.06]" />

        <div className="mt-6 flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-white/[0.06]" />

          <div>
            <div className="h-5 w-28 rounded bg-white/[0.06]" />
            <div className="mt-2 h-2.5 w-20 rounded bg-white/[0.06]" />
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="h-3 w-full rounded bg-white/[0.06]" />
          <div className="h-3 w-4/5 rounded bg-white/[0.06]" />
        </div>

        <div className="mt-6 h-24 rounded-[22px] bg-white/[0.06]" />

        <div className="mt-5 h-16 rounded-2xl bg-white/[0.06]" />

        <div className="mt-5 h-12 rounded-2xl bg-white/[0.06]" />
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
    <article className="overflow-hidden rounded-[24px] border border-white/[0.07] bg-white/[0.025] p-4 transition duration-300 hover:border-violet-400/15 hover:bg-white/[0.04] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
            <TrendingUp className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-black text-white">
              Investment #{investment.id}
            </p>

            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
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
        <div className="rounded-2xl bg-white/[0.035] p-3.5">
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-500">
            Investment
          </p>

          <p className="mt-1.5 text-sm font-black text-white">
            {formatNaira(investment.amount)}
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-400/[0.07] p-3.5">
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-emerald-400">
            Daily profit
          </p>

          <p className="mt-1.5 text-sm font-black text-emerald-300">
            +{formatNaira(investment.daily_profit)}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.06] bg-black/10 p-3.5">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-500">
            Total profit
          </p>

          <p className="mt-1.5 text-sm font-black text-white">
            {formatNaira(investment.total_profit)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-500">
            Progress
          </p>

          <p className="mt-1.5 text-sm font-black text-white">
            {progress}%
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[10px]">
          <span className="font-medium text-slate-500">
            {investment.days_completed} of {investment.cycle_days} days
          </span>

          <span className="font-black text-slate-300">
            {progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-700"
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
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[30px] border bg-[#11131d] transition duration-300 ${
        index === 1
          ? "border-violet-400/20 shadow-[0_20px_70px_rgba(139,92,246,0.10)]"
          : "border-white/[0.07]"
      } hover:-translate-y-1 hover:border-violet-400/25 hover:shadow-[0_24px_70px_rgba(0,0,0,0.28)]`}
    >
      <div
        className={`h-1.5 w-full bg-gradient-to-r ${tier.accent}`}
      />

      {index === 1 && (
        <div className="absolute right-4 top-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-violet-300">
            <Sparkles className="h-3 w-3" />
            Most popular
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <span
            className={`rounded-full border border-white/[0.06] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${tier.soft}`}
          >
            {tier.label}
          </span>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
            <Clock3 className="h-3.5 w-3.5" />
            {plan.cycle_days} days
          </span>
        </div>

        {/* Name */}
        <div className="mt-5 flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tier.icon}`}
          >
            <TrendingUp className="h-[19px] w-[19px]" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-xl font-black tracking-[-0.025em] text-white">
              {plan.name}
            </h3>

            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.11em] text-slate-500">
              {plan.cycle_days}-day cycle
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="mt-4 min-h-[42px] text-xs leading-5 text-slate-400">
          {plan.description ||
            "A structured investment plan with a defined amount and cycle."}
        </p>

        {/* Main figure */}
        <div className="relative mt-6 overflow-hidden rounded-[24px] border border-violet-400/10 bg-gradient-to-br from-violet-500/[0.10] via-white/[0.025] to-fuchsia-500/[0.06] p-4">
          <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-violet-500/15 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.05]">
                <WalletCards className="h-4 w-4 text-violet-300" />
              </div>

              <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-500">
                Minimum investment
              </p>
            </div>

            <p className="mt-3 break-words text-[22px] font-black tracking-[-0.03em] text-white">
              {formatNaira(plan.minimum_amount)}
            </p>

            {plan.maximum_amount !== null &&
              plan.maximum_amount !== undefined && (
                <p className="mt-1 text-[10px] font-medium text-slate-500">
                  Up to {formatNaira(plan.maximum_amount)}
                </p>
              )}
          </div>
        </div>

        {/* Metrics */}
        <div className="mt-5 grid grid-cols-2 divide-x divide-white/[0.06] rounded-2xl border border-white/[0.06] bg-white/[0.025]">
          <div className="p-3.5">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-slate-500">
              Daily profit
            </p>

            <p className="mt-1.5 text-sm font-black text-emerald-300">
              +{formatNaira(plan.daily_profit)}
            </p>
          </div>

          <div className="p-3.5 text-right">
            <p className="text-[8px] font-black uppercase tracking-[0.12em] text-slate-500">
              Cycle
            </p>

            <p className="mt-1.5 text-sm font-black text-white">
              {plan.cycle_days} days
            </p>
          </div>
        </div>

        {/* Withdrawal */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.025] px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0 text-slate-500" />

            <span className="truncate text-[10px] font-medium text-slate-500">
              Minimum withdrawal
            </span>
          </div>

          <span className="shrink-0 text-[10px] font-black text-slate-300">
            {formatNaira(plan.minimum_withdrawal)}
          </span>
        </div>

        {/* CTA */}
        <button
          type="button"
          disabled={isStarting || hasActiveInvestment}
          onClick={() => onStart(plan.id)}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 text-sm font-black text-white shadow-[0_12px_30px_rgba(124,58,237,0.22)] transition duration-200 hover:-translate-y-0.5 hover:from-violet-500 hover:to-fuchsia-500 focus:outline-none focus:ring-4 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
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
          <p className="mt-2.5 text-center text-[9px] font-medium leading-4 text-slate-500">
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

      setInvestments(
        normalizeInvestments(investmentsResponse),
      );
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
    <main className="relative min-h-screen overflow-hidden bg-[#080910] text-white">
      {/* ------------------------------------------------------------------ */}
      {/* V2 BACKGROUND */}
      {/* ------------------------------------------------------------------ */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />

        <div className="absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-violet-600/10 blur-[130px]" />

        <div className="absolute -right-40 top-[35%] h-[480px] w-[480px] rounded-full bg-fuchsia-600/[0.07] blur-[140px]" />

        <div className="absolute bottom-0 left-[35%] h-[400px] w-[400px] rounded-full bg-indigo-600/[0.06] blur-[130px]" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ---------------------------------------------------------------- */}
        {/* TOP BAR */}
        {/* ---------------------------------------------------------------- */}

        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 text-xs font-black text-slate-400 transition hover:text-white"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] transition group-hover:border-violet-400/20 group-hover:bg-violet-500/10">
              <ArrowDownLeft className="h-4 w-4 rotate-45 text-violet-300" />
            </div>

            Dashboard
          </Link>

          <div className="hidden items-center gap-2 sm:flex">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />

            <span className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-500">
              PayNova V2
            </span>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* HERO */}
        {/* ---------------------------------------------------------------- */}

        <header className="relative mb-8 overflow-hidden rounded-[32px] border border-white/[0.07] bg-[#10121b] shadow-[0_30px_100px_rgba(0,0,0,0.25)]">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-500/15 blur-[90px]" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-500/[0.08] blur-[100px]" />

          <div className="relative p-5 sm:p-7 lg:p-9">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/10 px-3 py-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-violet-300" />

                  <span className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                    PayNova Investments
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-[48px] lg:leading-[1.05]">
                  Put your funds to work.
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-[15px]">
                  Choose a structured investment plan,
                  understand its cycle and monitor your
                  progress from one simple place.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-violet-300" />

                    <span className="text-[10px] font-bold text-slate-400">
                      Clear plan terms
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-2">
                    <Clock3 className="h-3.5 w-3.5 text-violet-300" />

                    <span className="text-[10px] font-bold text-slate-400">
                      Defined cycles
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/transactions"
                className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-5 py-3 text-xs font-black text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-violet-400/20 hover:bg-violet-500/10 hover:text-white sm:w-fit"
              >
                View transactions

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
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />

                  <span className="text-[9px] font-black uppercase tracking-[0.17em] text-emerald-300">
                    Investment in progress
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.045em] text-white sm:text-3xl">
                  Your active investment
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                  Monitor your current cycle and investment
                  progress below.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-4 py-3 sm:flex">
                <ShieldCheck className="h-4 w-4 text-violet-300" />

                <span className="text-xs font-bold text-slate-400">
                  Investment overview
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#10121b] p-1">
              <ActiveInvestmentCircle
                investment={activeInvestment}
              />
            </div>
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* PLANS */}
        {/* ---------------------------------------------------------------- */}

        <section id="investment-plans">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                Explore options
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] text-white sm:text-3xl">
                Choose an investment plan
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                Compare minimum amounts, cycle durations
                and listed profit details before choosing
                a plan.
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-4 py-3 shadow-sm sm:flex">
              <Clock3 className="h-4 w-4 text-violet-300" />

              <span className="text-xs font-bold text-slate-400">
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
            <div className="overflow-hidden rounded-[30px] border border-dashed border-white/10 bg-[#10121b] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10">
                <TrendingUp className="h-6 w-6 text-violet-300" />
              </div>

              <h3 className="mt-5 text-base font-black text-white">
                No plans available right now
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                There are currently no active investment
                plans available. Check again shortly.
              </p>

              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-xs font-black text-white shadow-[0_10px_25px_rgba(124,58,237,0.18)] transition hover:from-violet-500 hover:to-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-60"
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
                  hasActiveInvestment={hasActiveInvestment}
                  isStarting={startingPlanId === plan.id}
                  onStart={handleStartInvestment}
                />
              ))}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* HISTORY */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-11 overflow-hidden rounded-[30px] border border-white/[0.07] bg-[#10121b]">
          <div className="border-b border-white/[0.06] p-5 sm:p-6 lg:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                  Your activity
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.045em] text-white">
                  Investment history
                </h2>

                <p className="mt-1.5 text-sm leading-6 text-slate-400">
                  A complete view of your investment activity
                  and cycle progress.
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-2xl bg-white/[0.035] px-3.5 py-2.5">
                <TrendingUp className="h-3.5 w-3.5 text-violet-300" />

                <span className="text-xs font-black text-slate-400">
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
                    className="h-40 animate-pulse rounded-2xl bg-white/[0.035]"
                  />
                ))}
              </div>
            ) : investments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10">
                  <TrendingUp className="h-5 w-5 text-violet-300" />
                </div>

                <h3 className="mt-4 text-sm font-black text-white">
                  No investment activity yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
                  Once you start an investment, your
                  activity and progress will appear here.
                </p>

                <a
                  href="#investment-plans"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-black text-violet-300 hover:text-violet-200"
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
                    <div className="grid grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr_0.8fr] gap-4 rounded-2xl bg-white/[0.035] px-4 py-3 text-[8px] font-black uppercase tracking-[0.14em] text-slate-500">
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
                            className="grid grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr_0.8fr] items-center gap-4 border-b border-white/[0.05] px-4 py-5 transition last:border-b-0 hover:bg-white/[0.025]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
                                  <TrendingUp className="h-4 w-4 text-violet-300" />
                                </div>

                                <p className="truncate text-xs font-black text-slate-200">
                                  Investment #
                                  {investment.id}
                                </p>
                              </div>

                              <p className="mt-1 pl-11 text-[10px] font-medium text-slate-500">
                                Started{" "}
                                {formatDate(
                                  investment.started_at,
                                )}
                              </p>
                            </div>

                            <p className="text-xs font-black text-white">
                              {formatNaira(
                                investment.amount,
                              )}
                            </p>

                            <p className="text-xs font-black text-emerald-300">
                              +
                              {formatNaira(
                                investment.daily_profit,
                              )}
                            </p>

                            <p className="text-xs font-black text-white">
                              {formatNaira(
                                investment.total_profit,
                              )}
                            </p>

                            <div>
                              <div className="flex items-center justify-between text-[9px]">
                                <span className="font-medium text-slate-500">
                                  {
                                    investment.days_completed
                                  }
                                  /
                                  {
                                    investment.cycle_days
                                  }
                                </span>

                                <span className="font-black text-slate-300">
                                  {progress}%
                                </span>
                              </div>

                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-700"
                                  style={{
                                    width: `${progress}%`,
                                  }}
                                />
                              </div>
                            </div>

                            <InvestmentStatus
                              status={investment.status}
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
        {/* INFORMATION */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-6 overflow-hidden rounded-[28px] border border-violet-400/10 bg-gradient-to-br from-violet-500/[0.08] via-[#10121b] to-fuchsia-500/[0.05] p-5 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.04]">
                <ShieldCheck className="h-5 w-5 text-violet-300" />
              </div>

              <div>
                <p className="text-sm font-black text-white">
                  Review before you invest
                </p>

                <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-400">
                  Check the investment amount, cycle duration,
                  listed profit details and withdrawal
                  requirements before starting a plan.
                </p>
              </div>
            </div>

            <Link
              href="/transactions"
              className="group inline-flex w-fit items-center gap-1.5 text-xs font-black text-violet-300 transition hover:text-violet-200"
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
              className="group inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white/[0.04] hover:text-white"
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