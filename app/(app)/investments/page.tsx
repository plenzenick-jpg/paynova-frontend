"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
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

type NoticeType = "error" | "success";

type NoticeProps = {
  type: NoticeType;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
};

type PlanTier = {
  label: string;
  accent: string;
  soft: string;
  icon: string;
};

function formatNaira(
  value: string | number | null | undefined,
): string {
  const amount =
    typeof value === "number"
      ? value
      : Number(value ?? 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(
  value: string | null | undefined,
): string {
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
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function normalizeInvestmentPlans(
  response: unknown,
): InvestmentPlan[] {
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

  if (
    response &&
    typeof response === "object"
  ) {
    const object =
      response as Record<string, unknown>;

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

function normalizeInvestments(
  response: unknown,
): Investment[] {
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

  if (
    response &&
    typeof response === "object"
  ) {
    const object =
      response as Record<string, unknown>;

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

function getPlanTier(
  index: number,
): PlanTier {
  const tiers: PlanTier[] = [
    {
      label: "Starter",
      accent:
        "from-[#285b8f] to-[#4a7cac]",
      soft:
        "bg-[#eaf3fb] text-[#285b8f]",
      icon:
        "bg-[#eaf3fb] text-[#285b8f]",
    },
    {
      label: "Popular",
      accent:
        "from-[#4c6f95] to-[#285b8f]",
      soft:
        "bg-[#eef3f8] text-[#285b8f]",
      icon:
        "bg-[#eef3f8] text-[#285b8f]",
    },
    {
      label: "Premium",
      accent:
        "from-[#b8782d] to-[#d19b55]",
      soft:
        "bg-[#fff3e5] text-[#aa681d]",
      icon:
        "bg-[#fff3e5] text-[#aa681d]",
    },
    {
      label: "Exclusive",
      accent:
        "from-[#3176b5] to-[#5c8eb7]",
      soft:
        "bg-[#eaf3fb] text-[#3176b5]",
      icon:
        "bg-[#eaf3fb] text-[#3176b5]",
    },
  ];

  return (
    tiers[index] ?? {
      label: "Investment",
      accent:
        "from-[#285b8f] to-[#4a7cac]",
      soft:
        "bg-[#eaf3fb] text-[#285b8f]",
      icon:
        "bg-[#eaf3fb] text-[#285b8f]",
    }
  );
}

function getProgress(
  investment: Investment,
): number {
  const completed = Number(
    investment.days_completed || 0,
  );

  const cycle = Math.max(
    Number(
      investment.cycle_days || 1,
    ),
    1,
  );

  return Math.min(
    Math.max(
      Math.round(
        (completed / cycle) * 100,
      ),
      0,
    ),
    100,
  );
}

function getStatusConfig(
  status: string,
) {
  const normalized =
    String(status || "").toUpperCase();

  if (normalized === "ACTIVE") {
    return {
      label: "Active",
      className:
        "bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    };
  }

  if (
    normalized === "COMPLETED"
  ) {
    return {
      label: "Completed",
      className:
        "bg-[#eaf3fb] text-[#285b8f]",
      dot: "bg-[#3176b5]",
    };
  }

  if (
    normalized === "CANCELLED"
  ) {
    return {
      label: "Cancelled",
      className:
        "bg-red-50 text-red-700",
      dot: "bg-red-500",
    };
  }

  return {
    label: status || "Pending",
    className:
      "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  };
}

function InvestmentStatus({
  status,
}: {
  status: string;
}) {
  const config =
    getStatusConfig(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot}`}
      />

      {config.label}
    </span>
  );
}

function Notice({
  type,
  message,
  onRetry,
  retrying = false,
}: NoticeProps) {
  const isError =
    type === "error";

  return (
    <div
      role={
        isError
          ? "alert"
          : "status"
      }
      className={`mb-5 flex items-start gap-3 rounded-[20px] border p-4 ${
        isError
          ? "border-red-200 bg-red-50"
          : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          isError
            ? "bg-red-100 text-red-600"
            : "bg-emerald-100 text-emerald-600"
        }`}
      >
        {isError ? (
          <Info size={15} />
        ) : (
          <CheckCircle2 size={15} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-black ${
            isError
              ? "text-red-800"
              : "text-emerald-800"
          }`}
        >
          {isError
            ? "Something needs attention"
            : "Investment started successfully"}
        </p>

        <p
          className={`mt-1 break-words text-[10px] leading-5 ${
            isError
              ? "text-red-600"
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
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#dfe5eb] bg-white px-3 py-2 text-[9px] font-black text-[#667789] transition hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={13}
            className={
              retrying
                ? "animate-spin"
                : ""
            }
          />

          Retry
        </button>
      )}
    </div>
  );
}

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
    <div className="rounded-[21px] border border-[#dfe5eb] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
          {icon}
        </div>

        <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9aa6b2]">
          {label}
        </p>
      </div>

      <p
        className={`mt-3 truncate text-xl font-black tracking-tight sm:text-[22px] ${
          positive
            ? "text-emerald-700"
            : "text-[#0b1f3a]"
        }`}
      >
        {value}
      </p>

      <p className="mt-1 text-[9px] font-medium text-[#8795a4]">
        {description}
      </p>
    </div>
  );
}

function InvestmentHistoryCard({
  investment,
}: {
  investment: Investment;
}) {
  const progress =
    getProgress(investment);

  return (
    <article className="rounded-[21px] border border-[#dfe5eb] bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#285b8f]">
            <TrendingUp size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[12px] font-black text-[#243a50]">
              Investment #{investment.id}
            </p>

            <div className="mt-1 flex items-center gap-1.5 text-[9px] text-[#9aa6b2]">
              <CalendarDays size={12} />

              <span className="truncate">
                Started{" "}
                {formatDate(
                  investment.started_at,
                )}
              </span>
            </div>
          </div>
        </div>

        <InvestmentStatus
          status={investment.status}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-[17px] bg-[#f8fafc] p-3">
          <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
            Investment
          </p>

          <p className="mt-1.5 text-[11px] font-black text-[#243a50]">
            {formatNaira(
              investment.amount,
            )}
          </p>
        </div>

        <div className="rounded-[17px] bg-emerald-50 p-3">
          <p className="text-[8px] font-black uppercase tracking-[0.11em] text-emerald-600">
            Daily profit
          </p>

          <p className="mt-1.5 text-[11px] font-black text-emerald-700">
            +{formatNaira(investment.daily_profit)}
          </p>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2.5 rounded-[17px] border border-[#edf0f3] bg-[#f8fafc] p-3">
        <div>
          <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
            Total profit
          </p>

          <p className="mt-1.5 text-[11px] font-black text-[#243a50]">
            {formatNaira(
              investment.total_profit,
            )}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
            Progress
          </p>

          <p className="mt-1.5 text-[11px] font-black text-[#243a50]">
            {progress}%
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[8px]">
          <span className="font-medium text-[#9aa6b2]">
            {investment.days_completed} of {investment.cycle_days} days
          </span>

          <span className="font-black text-[#667789]">
            {progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#edf1f5]">
          <div
            className="h-full rounded-full bg-[#285b8f] transition-all duration-700"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>
    </article>
  );
}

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
  const tier =
    getPlanTier(index);

  return (
    <article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[24px] border bg-white transition duration-200 ${
        index === 1
          ? "border-[#285b8f]/20 shadow-[0_12px_35px_rgba(40,91,143,.09)]"
          : "border-[#dfe5eb] shadow-sm"
      } hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div
        className={`h-1.5 w-full bg-gradient-to-r ${tier.accent}`}
      />

      {index === 1 && (
        <div className="absolute right-4 top-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf3fb] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] text-[#285b8f]">
            <Sparkles size={11} />
            Most popular
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`rounded-full px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.1em] ${tier.soft}`}
          >
            {tier.label}
          </span>

          <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-[#9aa6b2]">
            <Clock3 size={12} />
            {plan.cycle_days} days
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tier.icon}`}
          >
            <TrendingUp size={18} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[17px] font-black tracking-[-0.025em] text-[#0b1f3a]">
              {plan.name}
            </h3>

            <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.11em] text-[#9aa6b2]">
              {plan.cycle_days}-day cycle
            </p>
          </div>
        </div>

        <p className="mt-4 min-h-[40px] text-[10px] leading-5 text-[#8795a4]">
          {plan.description ||
            "A structured investment plan with a defined amount and cycle."}
        </p>

        <div className="relative mt-5 overflow-hidden rounded-[20px] border border-[#dfe5eb] bg-[#f8fafc] p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
              <WalletCards
                size={14}
                className="text-[#285b8f]"
              />
            </div>

            <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
              Minimum investment
            </p>
          </div>

          <p className="mt-3 break-words text-[21px] font-black tracking-[-0.03em] text-[#0b1f3a]">
            {formatNaira(
              plan.minimum_amount,
            )}
          </p>

          {plan.maximum_amount !==
            null &&
            plan.maximum_amount !==
              undefined && (
              <p className="mt-1 text-[9px] font-medium text-[#9aa6b2]">
                Up to{" "}
                {formatNaira(
                  plan.maximum_amount,
                )}
              </p>
            )}
        </div>

        <div className="mt-4 grid grid-cols-2 divide-x divide-[#edf0f3] rounded-[17px] border border-[#edf0f3] bg-[#f8fafc]">
          <div className="p-3">
            <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
              Daily profit
            </p>

            <p className="mt-1.5 text-[11px] font-black text-emerald-700">
              +{formatNaira(plan.daily_profit)}
            </p>
          </div>

          <div className="p-3 text-right">
            <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#9aa6b2]">
              Cycle
            </p>

            <p className="mt-1.5 text-[11px] font-black text-[#243a50]">
              {plan.cycle_days} days
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-[17px] border border-[#edf0f3] bg-white px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <Info
              size={12}
              className="shrink-0 text-[#9aa6b2]"
            />

            <span className="truncate text-[9px] font-medium text-[#8795a4]">
              Minimum withdrawal
            </span>
          </div>

          <span className="shrink-0 text-[9px] font-black text-[#42566c]">
            {formatNaira(
              plan.minimum_withdrawal,
            )}
          </span>
        </div>

        <button
          type="button"
          disabled={
            isStarting ||
            hasActiveInvestment
          }
          onClick={() =>
            onStart(plan.id)
          }
          className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-[16px] bg-[#0b1f3a] px-4 text-[10px] font-black text-white shadow-[0_9px_22px_rgba(11,31,58,.12)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#eef1f4] disabled:text-[#a1abb5] disabled:shadow-none"
        >
          {isStarting ? (
            <>
              <Loader2
                size={14}
                className="animate-spin"
              />
              Starting...
            </>
          ) : hasActiveInvestment ? (
            <>
              <Check size={14} />
              Already invested
            </>
          ) : (
            <>
              Start investment
              <ArrowRight size={14} />
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export default function InvestmentsPage() {
  const [plans, setPlans] =
    useState<InvestmentPlan[]>([]);

  const [investments, setInvestments] =
    useState<Investment[]>([]);

  const [plansLoading, setPlansLoading] =
    useState(true);

  const [
    investmentsLoading,
    setInvestmentsLoading,
  ] = useState(true);

  const [
    startingPlanId,
    setStartingPlanId,
  ] = useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [retrying, setRetrying] =
    useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadPage() {
      try {
        setError("");

        const [
          plansResponse,
          investmentsResponse,
        ] = await Promise.all([
          getInvestmentPlans(),
          getMyInvestments(),
        ]);

        if (!mounted) {
          return;
        }

        setPlans(
          normalizeInvestmentPlans(
            plansResponse,
          ),
        );

        setInvestments(
          normalizeInvestments(
            investmentsResponse,
          ),
        );
      } catch (err) {
        if (!mounted) {
          return;
        }

        setPlans([]);
        setInvestments([]);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your investment data.",
        );
      } finally {
        if (mounted) {
          setPlansLoading(false);
          setInvestmentsLoading(false);
        }
      }
    }

    void loadPage();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleRetry() {
    try {
      setRetrying(true);
      setError("");

      const [
        plansResponse,
        investmentsResponse,
      ] = await Promise.all([
        getInvestmentPlans(),
        getMyInvestments(),
      ]);

      setPlans(
        normalizeInvestmentPlans(
          plansResponse,
        ),
      );

      setInvestments(
        normalizeInvestments(
          investmentsResponse,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to refresh your investment data.",
      );
    } finally {
      setRetrying(false);
    }
  }

  async function handleStartInvestment(
    planId: number,
  ) {
    setError("");
    setSuccess("");

    try {
      setStartingPlanId(planId);

      const investment =
        await startInvestment(planId);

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
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start this investment.",
      );
    } finally {
      setStartingPlanId(null);
    }
  }

  const activeInvestments =
    useMemo(
      () =>
        investments.filter(
          (investment) =>
            String(
              investment.status || "",
            ).toUpperCase() ===
            "ACTIVE",
        ),
      [investments],
    );

  const activeInvestment =
    activeInvestments[0] ?? null;

  const hasActiveInvestment =
    activeInvestment !== null;

  const totalInvested =
    useMemo(
      () =>
        investments.reduce(
          (
            total,
            investment,
          ) =>
            total +
            Number(
              investment.amount || 0,
            ),
          0,
        ),
      [investments],
    );

  const totalProfit =
    useMemo(
      () =>
        investments.reduce(
          (
            total,
            investment,
          ) =>
            total +
            Number(
              investment.total_profit || 0,
            ),
          0,
        ),
      [investments],
    );

  const completedInvestments =
    useMemo(
      () =>
        investments.filter(
          (investment) =>
            String(
              investment.status || "",
            ).toUpperCase() ===
            "COMPLETED",
        ).length,
      [investments],
    );

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px] px-4 pb-8 pt-5 sm:px-5">

        <header className="mb-6">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#285b8f]" />

            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
              PayNova Investments
            </p>
          </div>

          <h1 className="mt-2 text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a]">
            Put your funds to work.
          </h1>

          <p className="mt-1.5 max-w-[500px] text-[11px] leading-5 text-[#8795a4]">
            Choose a structured investment plan, understand
            its cycle and monitor your progress from one
            simple place.
          </p>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          <SummaryCard
            icon={<TrendingUp size={16} />}
            label="Active"
            value={String(activeInvestments.length)}
            description="Currently running"
          />

          <SummaryCard
            icon={<WalletCards size={16} />}
            label="Total invested"
            value={formatNaira(totalInvested)}
            description={`${investments.length} total investment${
              investments.length === 1 ? "" : "s"
            }`}
          />

          <SummaryCard
            icon={<DollarSign size={16} />}
            label="Recorded profit"
            value={formatNaira(totalProfit)}
            description={`${completedInvestments} completed cycle${
              completedInvestments === 1 ? "" : "s"
            }`}
            positive
          />
        </section>

        {error && (
          <div className="mt-4">
            <Notice
              type="error"
              message={error}
              onRetry={handleRetry}
              retrying={retrying}
            />
          </div>
        )}

        {success && (
          <div className="mt-4">
            <Notice
              type="success"
              message={success}
            />
          </div>
        )}

        {!investmentsLoading &&
          activeInvestment && (
            <section className="mt-6">
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />

                  <span className="text-[8px] font-black uppercase tracking-[0.15em] text-emerald-700">
                    Investment in progress
                  </span>
                </div>

                <h2 className="mt-2 text-[20px] font-black tracking-[-0.04em] text-[#0b1f3a]">
                  Your active investment
                </h2>
              </div>

              <div className="overflow-hidden rounded-[28px] border border-[#dfe5eb] bg-white p-1 shadow-[0_8px_28px_rgba(15,35,58,.045)]">
                <ActiveInvestmentCircle
                  investment={activeInvestment}
                />
              </div>
            </section>
          )}

        <section
          id="investment-plans"
          className="mt-7"
        >
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
              Explore options
            </p>

            <h2 className="mt-1 text-[20px] font-black tracking-[-0.04em] text-[#0b1f3a]">
              Choose an investment plan
            </h2>

            <p className="mt-1 text-[10px] leading-5 text-[#8795a4]">
              Compare minimum amounts, cycle durations and
              listed profit details before choosing a plan.
            </p>
          </div>

          {plansLoading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-96 animate-pulse rounded-[24px] bg-white"
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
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
                  onStart={
                    handleStartInvestment
                  }
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-7 overflow-hidden rounded-[28px] border border-[#dfe5eb] bg-white shadow-[0_8px_28px_rgba(15,35,58,.045)]">
          <div className="border-b border-[#edf0f3] p-5">
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
              Your activity
            </p>

            <h2 className="mt-1 text-[20px] font-black tracking-[-0.04em] text-[#0b1f3a]">
              Investment history
            </h2>
          </div>

          <div className="p-4">
            {investmentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-36 animate-pulse rounded-[20px] bg-[#f1f4f7]"
                  />
                ))}
              </div>
            ) : investments.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-[#dfe5eb] bg-[#f8fafc] px-6 py-12 text-center">
                <p className="text-[12px] font-black text-[#243a50]">
                  No investment activity yet
                </p>

                <a
                  href="#investment-plans"
                  className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-black text-[#285b8f]"
                >
                  Explore plans
                  <ArrowRight size={13} />
                </a>
              </div>
            ) : (
              <div className="grid gap-3">
                {investments.map((investment) => (
                  <InvestmentHistoryCard
                    key={investment.id}
                    investment={investment}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="mt-4 rounded-[24px] border border-[#dfe0ed] bg-[#f5f3fb] p-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
              <ShieldCheck
                size={17}
                className="text-[#705fb0]"
              />
            </div>

            <div>
              <p className="text-xs font-black text-[#28334a]">
                Review before you invest
              </p>

              <p className="mt-1 text-[10px] leading-5 text-[#7f8494]">
                Check the investment amount, cycle duration,
                listed profit details and withdrawal
                requirements before starting a plan.
              </p>
            </div>
          </div>

          <Link
            href="/transactions"
            className="mt-4 inline-flex items-center gap-1.5 text-[9px] font-black text-[#705fb0]"
          >
            View transactions
            <ArrowRight size={12} />
          </Link>
        </section>
      </div>
    </div>
  );
}