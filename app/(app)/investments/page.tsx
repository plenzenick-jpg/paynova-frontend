"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  DollarSign,
  Info,
  Loader2,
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
};

/* -------------------------------------------------------------------------- */
/* HELPERS */
/* -------------------------------------------------------------------------- */

function formatNaira(value: string | number) {
  const amount =
    typeof value === "number" ? value : Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string) {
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

function getPlanTier(index: number): PlanTier {
  const tiers: PlanTier[] = [
    {
      label: "Starter",
      badgeClass:
        "border-slate-200 bg-slate-50 text-slate-600",
      accentClass: "from-slate-400 to-slate-600",
      iconClass: "bg-slate-100 text-slate-600",
    },
    {
      label: "Popular",
      badgeClass:
        "border-emerald-200 bg-emerald-50 text-emerald-700",
      accentClass: "from-emerald-500 to-teal-600",
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Premium",
      badgeClass:
        "border-amber-200 bg-amber-50 text-amber-700",
      accentClass: "from-amber-400 to-orange-500",
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Exclusive",
      badgeClass:
        "border-teal-200 bg-teal-50 text-teal-700",
      accentClass: "from-teal-500 to-emerald-600",
      iconClass: "bg-teal-50 text-teal-600",
    },
  ];

  return (
    tiers[index] ?? {
      label: "Investment",
      badgeClass:
        "border-slate-200 bg-slate-50 text-slate-600",
      accentClass: "from-emerald-500 to-teal-600",
      iconClass: "bg-emerald-50 text-emerald-600",
    }
  );
}

function getProgress(investment: Investment) {
  return Math.min(
    Math.max(
      Math.round(
        (investment.days_completed /
          Math.max(investment.cycle_days, 1)) *
          100,
      ),
      0,
    ),
    100,
  );
}

/* -------------------------------------------------------------------------- */
/* STATUS */
/* -------------------------------------------------------------------------- */

function InvestmentStatus({
  status,
}: {
  status: string;
}) {
  const normalized = status.toUpperCase();

  const config =
    normalized === "ACTIVE"
      ? {
          label: "Active",
          className:
            "border-emerald-200 bg-emerald-50 text-emerald-700",
          dot: "bg-emerald-500",
        }
      : normalized === "COMPLETED"
        ? {
            label: "Completed",
            className:
              "border-blue-200 bg-blue-50 text-blue-700",
            dot: "bg-blue-500",
          }
        : normalized === "CANCELLED"
          ? {
              label: "Cancelled",
              className:
                "border-red-200 bg-red-50 text-red-700",
              dot: "bg-red-500",
            }
          : {
              label: status || "Pending",
              className:
                "border-amber-200 bg-amber-50 text-amber-700",
              dot: "bg-amber-500",
            };

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />
      {config.label}
    </span>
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

        <div className="mt-6 h-7 w-32 rounded bg-slate-100" />

        <div className="mt-3 h-3 w-full rounded bg-slate-100" />
        <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />

        <div className="mt-6 h-24 rounded-2xl bg-slate-100" />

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
    <article className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_16px_45px_rgba(15,23,42,0.07)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-black text-slate-900">
              Investment #{investment.id}
            </p>

            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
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
            {investment.days_completed} of{" "}
            {investment.cycle_days} days
          </span>

          <span className="font-black text-slate-600">
            {progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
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
  const [investmentsLoading, setInvestmentsLoading] =
    useState(true);

  const [startingPlanId, setStartingPlanId] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadPage() {
      try {
        setError("");

        const [plansData, investmentsData] =
          await Promise.all([
            getInvestmentPlans(),
            getMyInvestments(),
          ]);

        if (!mounted) return;

        setPlans(plansData);
        setInvestments(investmentsData);
      } catch (err) {
        if (!mounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load investments.",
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
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start investment.",
      );
    } finally {
      setStartingPlanId(null);
    }
  }

  const activeInvestments = useMemo(
    () =>
      investments.filter(
        (investment) =>
          investment.status.toUpperCase() === "ACTIVE",
      ),
    [investments],
  );

  const activeInvestment =
    activeInvestments[0] ?? null;

  const hasActiveInvestment =
    activeInvestment !== null;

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

  return (
    <main className="min-h-screen w-full bg-[#f6f9f7] text-slate-950">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ---------------------------------------------------------------- */}
        {/* PREMIUM HEADER */}
        {/* ---------------------------------------------------------------- */}

        <header className="relative mb-7 overflow-hidden rounded-[30px] border border-[#dce9e2] bg-white shadow-[0_18px_60px_rgba(16,40,28,0.055)]">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-emerald-100/50 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-teal-100/40 blur-3xl" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />

                  <span className="text-[10px] font-black uppercase tracking-[0.17em] text-emerald-700">
                    PayNova Wealth
                  </span>
                </div>

                <h1 className="mt-4 max-w-2xl text-3xl font-black tracking-[-0.045em] text-slate-950 sm:text-4xl lg:text-[44px]">
                  Grow your money with intention.
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-[15px]">
                  Choose an investment plan, put your funds
                  to work and monitor your progress from one
                  premium dashboard.
                </p>
              </div>

              <Link
                href="/dashboard"
                className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-black text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 sm:w-fit"
              >
                Back to dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* SUMMARY CARDS */}
            <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
              <SummaryCard
                icon={<TrendingUp className="h-4 w-4" />}
                label="Active investments"
                value={String(activeInvestments.length)}
                description={
                  activeInvestments.length === 1
                    ? "Currently running"
                    : "Currently running"
                }
              />

              <SummaryCard
                icon={<WalletCards className="h-4 w-4" />}
                label="Total invested"
                value={formatNaira(totalInvested)}
                description="Across your investments"
              />

              <SummaryCard
                icon={<DollarSign className="h-4 w-4" />}
                label="Total profit"
                value={formatNaira(totalProfit)}
                description="Recorded investment profit"
                positive
              />
            </div>
          </div>
        </header>

        {/* ---------------------------------------------------------------- */}
        {/* ALERTS */}
        {/* ---------------------------------------------------------------- */}

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 shadow-sm"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white">
              <Info className="h-4 w-4 text-red-600" />
            </div>

            <div>
              <p className="text-sm font-black text-red-800">
                Unable to complete request
              </p>

              <p className="mt-1 text-xs leading-5 text-red-700">
                {error}
              </p>
            </div>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

            <div>
              <p className="text-sm font-black text-emerald-800">
                Investment started
              </p>

              <p className="mt-1 text-xs leading-5 text-emerald-700">
                {success}
              </p>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* ACTIVE INVESTMENT */}
        {/* ---------------------------------------------------------------- */}

        {!investmentsLoading && activeInvestment && (
          <section className="mb-10">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />

                  <span className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700">
                    Currently running
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-black tracking-[-0.035em] text-slate-950 sm:text-3xl">
                  Your active investment
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  Follow your cycle, daily earnings and
                  overall investment progress in real time.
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
        {/* INVESTMENT PLANS */}
        {/* ---------------------------------------------------------------- */}

        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                Investment plans
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.035em] text-slate-950 sm:text-3xl">
                Choose your plan
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Compare available plans and select the
                option that best matches your goals.
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex">
              <Clock3 className="h-4 w-4 text-emerald-600" />

              <span className="text-xs font-bold text-slate-600">
                Flexible investment cycles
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
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-[0_12px_40px_rgba(15,23,42,0.035)]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>

              <h3 className="mt-5 text-base font-black text-slate-950">
                No investment plans available
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                There are currently no active investment
                plans. Please check back later.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map((plan, index) => {
                const tier = getPlanTier(index);
                const isStarting =
                  startingPlanId === plan.id;

                return (
                  <article
                    key={plan.id}
                    className="group relative flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.045)] transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_20px_55px_rgba(15,23,42,0.08)]"
                  >
                    {/* PREMIUM ACCENT */}
                    <div
                      className={`h-1.5 w-full bg-gradient-to-r ${tier.accentClass}`}
                    />

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {/* PLAN HEADER */}
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] ${tier.badgeClass}`}
                        >
                          {tier.label}
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                          <Clock3 className="h-3.5 w-3.5" />
                          {plan.cycle_days} days
                        </span>
                      </div>

                      {/* PLAN TITLE */}
                      <div className="mt-5 flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tier.iconClass}`}
                        >
                          <TrendingUp className="h-4.5 w-4.5" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-xl font-black tracking-tight text-slate-950">
                            {plan.name}
                          </h3>

                          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                            {plan.cycle_days}-day cycle
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 min-h-[42px] text-xs leading-5 text-slate-500">
                        {plan.description ||
                          "An investment plan designed to help you grow your funds over a defined cycle."}
                      </p>

                      {/* MINIMUM INVESTMENT */}
                      <div className="mt-6 overflow-hidden rounded-[22px] bg-[#f5f9f7] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white">
                              <WalletCards className="h-4 w-4 text-emerald-600" />
                            </div>

                            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
                              Minimum investment
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 break-words text-xl font-black tracking-tight text-slate-950">
                          {formatNaira(plan.minimum_amount)}
                        </p>

                        {plan.maximum_amount && (
                          <p className="mt-1 text-[10px] font-medium text-slate-400">
                            Maximum{" "}
                            {formatNaira(
                              plan.maximum_amount,
                            )}
                          </p>
                        )}
                      </div>

                      {/* PROFIT STATS */}
                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
                            Daily profit
                          </p>

                          <p className="mt-1.5 text-sm font-black text-emerald-600">
                            +
                            {formatNaira(
                              plan.daily_profit,
                            )}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
                            Cycle
                          </p>

                          <p className="mt-1.5 text-sm font-black text-slate-900">
                            {plan.cycle_days} days
                          </p>
                        </div>
                      </div>

                      {/* WITHDRAWAL */}
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1.5">
                            <Info className="h-3.5 w-3.5 text-slate-400" />

                            <span className="text-[10px] font-medium text-slate-400">
                              Minimum withdrawal
                            </span>
                          </div>

                          <span className="text-right text-[10px] font-black text-slate-700">
                            {formatNaira(
                              plan.minimum_withdrawal,
                            )}
                          </span>
                        </div>
                      </div>

                      {/* CTA */}
                      <button
                        type="button"
                        disabled={
                          isStarting ||
                          hasActiveInvestment
                        }
                        onClick={() =>
                          handleStartInvestment(plan.id)
                        }
                        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 text-sm font-black text-white shadow-[0_10px_25px_rgba(5,150,105,0.18)] transition duration-200 hover:-translate-y-0.5 hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:bg-none disabled:text-slate-400 disabled:shadow-none"
                      >
                        {isStarting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Starting...
                          </>
                        ) : hasActiveInvestment ? (
                          <>
                            <Check className="h-4 w-4" />
                            Investment already active
                          </>
                        ) : (
                          <>
                            Start investment
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* INVESTMENT HISTORY */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-10 overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_14px_45px_rgba(15,23,42,0.045)]">
          <div className="border-b border-slate-100 p-5 sm:p-6 lg:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">
                  Activity
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.035em] text-slate-950">
                  Investment history
                </h2>

                <p className="mt-1.5 text-sm leading-6 text-slate-500">
                  Review your active and completed investment
                  activity.
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-2xl bg-slate-50 px-3.5 py-2.5">
                <DollarSign className="h-3.5 w-3.5 text-emerald-600" />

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
                  No investments yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
                  Your investment activity will appear here
                  after you start a plan.
                </p>
              </div>
            ) : (
              <>
                {/* MOBILE / TABLET */}
                <div className="grid gap-3 lg:hidden">
                  {investments.map((investment) => (
                    <InvestmentHistoryCard
                      key={investment.id}
                      investment={investment}
                    />
                  ))}
                </div>

                {/* DESKTOP */}
                <div className="hidden overflow-x-auto lg:block">
                  <div className="min-w-[900px]">
                    <div className="grid grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr_0.8fr] gap-4 rounded-2xl bg-slate-50 px-4 py-3 text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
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
                            className="grid grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr_0.8fr] items-center gap-4 border-b border-slate-100 px-4 py-5 last:border-b-0"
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
                                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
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
        {/* TRUST / FOOTER CARD */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-6 overflow-hidden rounded-[26px] border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
              </div>

              <div>
                <p className="text-sm font-black text-slate-900">
                  Invest with clarity
                </p>

                <p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">
                  Review each plan's amount, profit, cycle
                  and withdrawal requirements before
                  starting an investment.
                </p>
              </div>
            </div>

            <Link
              href="/transactions"
              className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 transition hover:text-emerald-800"
            >
              View transactions
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* QUICK LINKS */}
        {/* ---------------------------------------------------------------- */}

        <nav className="flex flex-wrap items-center justify-center gap-1 py-6">
          <Link
            href="/dashboard"
            className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-emerald-600"
          >
            Dashboard
          </Link>

          <Link
            href="/deposit"
            className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-emerald-600"
          >
            Deposit
          </Link>

          <Link
            href="/withdrawal"
            className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-emerald-600"
          >
            Withdraw
          </Link>

          <Link
            href="/transactions"
            className="rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-emerald-600"
          >
            Transactions
          </Link>
        </nav>
      </div>
    </main>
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
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-[22px] border border-slate-100 bg-[#f8faf9] p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
          {icon}
        </div>

        <p className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
      </div>

      <p
        className={`mt-3 truncate text-xl font-black tracking-tight ${
          positive ? "text-emerald-600" : "text-slate-950"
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