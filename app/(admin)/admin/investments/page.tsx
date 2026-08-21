"use client";

import { useEffect, useMemo, useState } from "react";

import { getToken } from "@/lib/auth";

type InvestmentPlan = {
  id: number;
  name: string;
  minimum_amount: number;
  maximum_amount: number;
  daily_profit: number;
  minimum_withdrawal: number;
  cycle_days: number;
  is_active: boolean;
};

type Investment = {
  id: number;
  user_id: number;
  plan_id: number;
  amount: number;
  daily_profit: number;
  cycle_days: number;
  status: string;
  created_at: string;
  started_at?: string | null;
  completed_at?: string | null;
};

type Tab = "plans" | "investments";

type ConfirmAction = {
  type: "activate" | "deactivate";
  plan: InvestmentPlan;
} | null;

function formatMoney(value: number | string) {
  const amount = Number(value || 0);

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
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) =>
      character.toUpperCase(),
    );
}

function getStatusClasses(status: string) {
  const normalized = status.toUpperCase();

  if (normalized === "ACTIVE") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100";
  }

  if (
    normalized === "COMPLETED" ||
    normalized === "SUCCESS"
  ) {
    return "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100";
  }

  if (
    normalized === "PENDING" ||
    normalized === "RUNNING"
  ) {
    return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100";
  }

  if (
    normalized === "CANCELLED" ||
    normalized === "REJECTED" ||
    normalized === "FAILED"
  ) {
    return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-100";
  }

  return "bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200";
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[126px] animate-pulse rounded-[24px] border border-[#eaecf0] bg-white"
          />
        ))}
      </div>

      <div className="h-14 animate-pulse rounded-2xl bg-white" />

      <div className="h-[460px] animate-pulse rounded-[28px] border border-[#eaecf0] bg-white" />
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon,
  accent = "purple",
}: {
  label: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  accent?: "purple" | "green" | "blue" | "dark";
}) {
  const accentStyles = {
    purple: "bg-[#635BFF]/10 text-[#635BFF]",
    green: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    dark: "bg-gray-950 text-white",
  };

  return (
    <div className="group rounded-[24px] border border-[#eaecf0] bg-white p-5 shadow-[0_10px_35px_rgba(16,24,40,0.035)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(16,24,40,0.07)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#98a2b3]">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-[-0.04em] text-[#101828]">
            {value}
          </p>

          <p className="mt-1.5 text-xs font-medium text-[#98a2b3]">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${accentStyles[accent]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  title,
  description,
  icon = "◒",
}: {
  title: string;
  description: string;
  icon?: string;
}) {
  return (
    <div className="rounded-[26px] border border-dashed border-[#d0d5dd] bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2f4f7] text-lg font-black text-[#98a2b3]">
        {icon}
      </div>

      <h3 className="mt-5 text-sm font-black text-[#101828]">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs font-medium leading-5 text-[#98a2b3]">
        {description}
      </p>
    </div>
  );
}

function ConfirmPlanModal({
  action,
  loading,
  onClose,
  onConfirm,
}: {
  action: ConfirmAction;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!action) {
    return null;
  }

  const activating = action.type === "activate";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#080B16]/55 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-white shadow-[0_30px_100px_rgba(0,0,0,0.2)]">
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg font-black ${
                  activating
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {activating ? "✓" : "!"}
              </div>

              <p className="mt-5 text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                Plan configuration
              </p>

              <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#101828]">
                {activating
                  ? "Activate this plan?"
                  : "Deactivate this plan?"}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              aria-label="Close confirmation"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f4f7] text-lg font-bold text-[#667085] transition hover:bg-[#eaecf0] disabled:opacity-50"
            >
              ×
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-[#eaecf0] bg-[#f8f9fc] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-black text-[#101828]">
                  {action.plan.name}
                </p>

                <p className="mt-1 text-xs text-[#98a2b3]">
                  Plan #{action.plan.id}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${
                  activating
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {activating ? "Activate" : "Deactivate"}
              </span>
            </div>
          </div>

          <p className="mt-5 text-sm leading-6 text-[#667085]">
            {activating
              ? "This will make the plan available for users to start new investments."
              : "Users will no longer be able to start new investments with this plan. Existing investments are not changed."}
          </p>

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-[#eaecf0] bg-white px-5 py-3 text-xs font-black text-[#475467] transition hover:bg-[#f9fafb] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`rounded-xl px-5 py-3 text-xs font-black text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                activating
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {loading
                ? "Updating..."
                : activating
                  ? "Activate plan"
                  : "Deactivate plan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlanCard({
  plan,
  actionLoading,
  onToggle,
}: {
  plan: InvestmentPlan;
  actionLoading: number | null;
  onToggle: (plan: InvestmentPlan) => void;
}) {
  const updating = actionLoading === plan.id;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[28px] border border-[#eaecf0] bg-white shadow-[0_12px_40px_rgba(16,24,40,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_60px_rgba(16,24,40,0.08)]">
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#635BFF]/10 text-xs font-black text-[#635BFF]">
                ₦
              </span>

              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                Plan #{plan.id}
              </span>
            </div>

            <h3 className="mt-4 truncate text-xl font-black tracking-[-0.03em] text-[#101828]">
              {plan.name}
            </h3>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${
              plan.is_active
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100"
                : "bg-[#f2f4f7] text-[#667085]"
            }`}
          >
            {plan.is_active ? "Active" : "Inactive"}
          </span>
        </div>

        <div className="mt-7 rounded-2xl bg-[#f8f9fc] p-4">
          <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
            Investment range
          </p>

          <p className="mt-2 text-lg font-black tracking-[-0.02em] text-[#101828]">
            {formatMoney(plan.minimum_amount)}
          </p>

          <p className="mt-1 text-[10px] font-medium text-[#98a2b3]">
            Up to {formatMoney(plan.maximum_amount)}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <p className="text-[9px] font-black uppercase tracking-wider text-emerald-600/70">
              Daily profit
            </p>

            <p className="mt-2 text-sm font-black text-emerald-700">
              {formatMoney(plan.daily_profit)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#eaecf0] bg-white p-4">
            <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
              Cycle
            </p>

            <p className="mt-2 text-sm font-black text-[#101828]">
              {plan.cycle_days} days
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-[#f2f4f7] pt-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#98a2b3]">
              Minimum withdrawal
            </span>

            <span className="text-xs font-black text-[#344054]">
              {formatMoney(plan.minimum_withdrawal)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-auto border-t border-[#f2f4f7] bg-[#fcfcfd] p-5">
        <button
          type="button"
          disabled={updating}
          onClick={() => onToggle(plan)}
          className={`w-full rounded-xl px-4 py-3 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
            plan.is_active
              ? "border border-red-100 bg-white text-red-600 hover:bg-red-50"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {updating
            ? "Updating plan..."
            : plan.is_active
              ? "Deactivate plan"
              : "Activate plan"}
        </button>
      </div>
    </article>
  );
}

function InvestmentMobileCard({
  investment,
}: {
  investment: Investment;
}) {
  return (
    <article className="rounded-[24px] border border-[#eaecf0] bg-white p-5 shadow-[0_10px_35px_rgba(16,24,40,0.035)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
            Investment #{investment.id}
          </p>

          <p className="mt-2 text-xl font-black tracking-[-0.03em] text-[#101828]">
            {formatMoney(investment.amount)}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${getStatusClasses(
            investment.status,
          )}`}
        >
          {formatStatus(investment.status)}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#f8f9fc] p-3">
          <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
            User
          </p>

          <p className="mt-1 text-xs font-black text-[#344054]">
            #{investment.user_id}
          </p>
        </div>

        <div className="rounded-2xl bg-[#f8f9fc] p-3">
          <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
            Plan
          </p>

          <p className="mt-1 text-xs font-black text-[#344054]">
            #{investment.plan_id}
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-3">
          <p className="text-[9px] font-black uppercase tracking-wider text-emerald-600/70">
            Daily profit
          </p>

          <p className="mt-1 text-xs font-black text-emerald-700">
            {formatMoney(investment.daily_profit)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#f8f9fc] p-3">
          <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
            Cycle
          </p>

          <p className="mt-1 text-xs font-black text-[#344054]">
            {investment.cycle_days} days
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#f2f4f7] pt-4">
        <div>
          <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
            Created
          </p>

          <p className="mt-1 text-xs font-bold text-[#475467]">
            {formatDate(investment.created_at)}
          </p>
        </div>

        {investment.started_at && (
          <div className="text-right">
            <p className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
              Started
            </p>

            <p className="mt-1 text-xs font-bold text-[#475467]">
              {formatDate(investment.started_at)}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

export default function AdminInvestmentsPage() {
  const [activeTab, setActiveTab] =
    useState<Tab>("plans");

  const [plans, setPlans] =
    useState<InvestmentPlan[]>([]);

  const [investments, setInvestments] =
    useState<Investment[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [userFilter, setUserFilter] =
    useState("");

  const [planFilter, setPlanFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction>(null);

  async function apiRequest(
    url: string,
    options: RequestInit = {},
  ) {
    const token = getToken();

    if (!token) {
      throw new Error(
        "Authentication session not found.",
      );
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const data = await response
        .json()
        .catch(() => null);

      throw new Error(
        data?.detail ||
          "Unable to complete this request.",
      );
    }

    return response.json();
  }

  async function loadPlans() {
    const data = await apiRequest(
      "/api/admin/investments/plans",
    );

    setPlans(data);
  }

  async function loadInvestments() {
    const params = new URLSearchParams();

    if (userFilter.trim()) {
      params.set(
        "user_id",
        userFilter.trim(),
      );
    }

    if (planFilter) {
      params.set("plan_id", planFilter);
    }

    if (statusFilter) {
      params.set("status", statusFilter);
    }

    const query = params.toString();

    const data = await apiRequest(
      `/api/admin/investments${
        query ? `?${query}` : ""
      }`,
    );

    setInvestments(data);
  }

  async function loadData() {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await Promise.all([
        loadPlans(),
        loadInvestments(),
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load investment management.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function requestPlanToggle(
    plan: InvestmentPlan,
  ) {
    setConfirmAction({
      type: plan.is_active
        ? "deactivate"
        : "activate",
      plan,
    });
  }

  async function confirmPlanToggle() {
    if (!confirmAction) {
      return;
    }

    const { plan, type } = confirmAction;

    try {
      setActionLoading(plan.id);
      setError("");
      setSuccess("");

      await apiRequest(
        `/api/admin/investments/plans/${plan.id}/${type}`,
        {
          method: "POST",
        },
      );

      setSuccess(
        type === "activate"
          ? `${plan.name} is now available to users.`
          : `${plan.name} has been deactivated for new investments.`,
      );

      setConfirmAction(null);

      await loadPlans();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update investment plan.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function applyFilters() {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await loadInvestments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to filter investments.",
      );
    } finally {
      setLoading(false);
    }
  }

  function clearFilters() {
    setUserFilter("");
    setPlanFilter("");
    setStatusFilter("");

    window.setTimeout(() => {
      loadInvestments().catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to clear filters.",
        );
      });
    }, 0);
  }

  const activePlans = useMemo(
    () =>
      plans.filter(
        (plan) => plan.is_active,
      ).length,
    [plans],
  );

  const totalInvestments =
    investments.length;

  const activeInvestments =
    investments.filter(
      (investment) =>
        investment.status.toUpperCase() ===
        "ACTIVE",
    ).length;

  const totalInvested =
    investments.reduce(
      (total, investment) =>
        total +
        Number(investment.amount || 0),
      0,
    );

  const hasFilters =
    Boolean(
      userFilter ||
        planFilter ||
        statusFilter,
    );

  return (
    <div className="min-h-screen bg-[#f7f9fc]">
      {/* PAGE HEADER */}

      <header className="border-b border-[#eaecf0] bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                    PayNova Admin
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.055em] text-[#101828] sm:text-4xl">
                  Investment management
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-[#667085]">
                  Configure available investment plans
                  and monitor investments across PayNova.
                </p>
              </div>

              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#eaecf0] bg-white px-5 text-xs font-black text-[#344054] shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#d0d5dd] border-t-[#635BFF]" />
                    Refreshing
                  </>
                ) : (
                  <>
                    <span className="mr-2">↻</span>
                    Refresh data
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENT */}

      <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1500px]">
          {/* FEEDBACK */}

          {success && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-600">
                ✓
              </div>

              <p className="text-sm font-bold text-emerald-700">
                {success}
              </p>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                !
              </div>

              <div>
                <p className="text-sm font-black text-red-800">
                  Something went wrong
                </p>

                <p className="mt-0.5 text-xs font-medium leading-5 text-red-600">
                  {error}
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <PageSkeleton />
          ) : (
            <>
              {/* OVERVIEW */}

              <section>
                <div className="mb-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                    Overview
                  </p>

                  <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#101828]">
                    Investment activity
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    label="Investment plans"
                    value={plans.length}
                    description="Total configured plans"
                    icon="◈"
                    accent="purple"
                  />

                  <StatCard
                    label="Active plans"
                    value={activePlans}
                    description="Available for new investments"
                    icon="✓"
                    accent="green"
                  />

                  <StatCard
                    label="User investments"
                    value={totalInvestments}
                    description={
                      hasFilters
                        ? "Matching current filters"
                        : "Currently loaded investments"
                    }
                    icon="↗"
                    accent="blue"
                  />

                  <StatCard
                    label="Total invested"
                    value={formatMoney(totalInvested)}
                    description={`${activeInvestments} active investment${
                      activeInvestments === 1
                        ? ""
                        : "s"
                    }`}
                    icon="₦"
                    accent="dark"
                  />
                </div>
              </section>

              {/* TABS */}

              <div className="mt-8 rounded-2xl border border-[#eaecf0] bg-white p-1.5 shadow-[0_8px_30px_rgba(16,24,40,0.03)]">
                <div className="flex">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab("plans")
                    }
                    className={`flex-1 rounded-xl px-4 py-3 text-xs font-black transition sm:flex-none sm:px-6 ${
                      activeTab === "plans"
                        ? "bg-[#080B16] text-white shadow-sm"
                        : "text-[#667085] hover:bg-[#f8f9fc] hover:text-[#101828]"
                    }`}
                  >
                    Investment plans
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab("investments")
                    }
                    className={`flex-1 rounded-xl px-4 py-3 text-xs font-black transition sm:flex-none sm:px-6 ${
                      activeTab === "investments"
                        ? "bg-[#080B16] text-white shadow-sm"
                        : "text-[#667085] hover:bg-[#f8f9fc] hover:text-[#101828]"
                    }`}
                  >
                    User investments
                  </button>
                </div>
              </div>

              {/* PLANS */}

              {activeTab === "plans" && (
                <section className="mt-8">
                  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                        Configuration
                      </p>

                      <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#101828]">
                        Available investment plans
                      </h2>

                      <p className="mt-1.5 max-w-2xl text-xs font-medium leading-5 text-[#98a2b3]">
                        Activate or deactivate plans without
                        changing existing user investments.
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-[#f2f4f7] px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-[#667085]">
                      {activePlans} active
                    </span>
                  </div>

                  {plans.length === 0 ? (
                    <EmptyState
                      title="No investment plans found"
                      description="Investment plans will appear here once they are configured in the backend."
                    />
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {plans.map((plan) => (
                        <PlanCard
                          key={plan.id}
                          plan={plan}
                          actionLoading={
                            actionLoading
                          }
                          onToggle={
                            requestPlanToggle
                          }
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* INVESTMENTS */}

              {activeTab === "investments" && (
                <section className="mt-8">
                  <div className="mb-5">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                      Monitoring
                    </p>

                    <h2 className="mt-1.5 text-xl font-black tracking-[-0.035em] text-[#101828]">
                      User investments
                    </h2>

                    <p className="mt-1.5 max-w-2xl text-xs font-medium leading-5 text-[#98a2b3]">
                      Filter investments by user, plan, or
                      lifecycle status.
                    </p>
                  </div>

                  {/* FILTER PANEL */}

                  <div className="rounded-[24px] border border-[#eaecf0] bg-white p-4 shadow-[0_10px_35px_rgba(16,24,40,0.035)] sm:p-5">
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto_auto]">
                      <div>
                        <label
                          htmlFor="user-filter"
                          className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-[#98a2b3]"
                        >
                          User ID
                        </label>

                        <input
                          id="user-filter"
                          type="number"
                          min="1"
                          value={userFilter}
                          onChange={(event) =>
                            setUserFilter(
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 42"
                          className="h-11 w-full rounded-xl border border-[#eaecf0] bg-[#f8f9fc] px-4 text-xs font-semibold text-[#344054] outline-none transition placeholder:text-[#b3bac5] focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="plan-filter"
                          className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-[#98a2b3]"
                        >
                          Plan
                        </label>

                        <select
                          id="plan-filter"
                          value={planFilter}
                          onChange={(event) =>
                            setPlanFilter(
                              event.target.value,
                            )
                          }
                          className="h-11 w-full rounded-xl border border-[#eaecf0] bg-[#f8f9fc] px-4 text-xs font-semibold text-[#344054] outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                        >
                          <option value="">
                            All plans
                          </option>

                          {plans.map((plan) => (
                            <option
                              key={plan.id}
                              value={plan.id}
                            >
                              {plan.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="status-filter"
                          className="mb-1.5 block text-[9px] font-black uppercase tracking-wider text-[#98a2b3]"
                        >
                          Status
                        </label>

                        <select
                          id="status-filter"
                          value={statusFilter}
                          onChange={(event) =>
                            setStatusFilter(
                              event.target.value,
                            )
                          }
                          className="h-11 w-full rounded-xl border border-[#eaecf0] bg-[#f8f9fc] px-4 text-xs font-semibold text-[#344054] outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                        >
                          <option value="">
                            All statuses
                          </option>

                          <option value="ACTIVE">
                            Active
                          </option>

                          <option value="PENDING">
                            Pending
                          </option>

                          <option value="RUNNING">
                            Running
                          </option>

                          <option value="COMPLETED">
                            Completed
                          </option>

                          <option value="CANCELLED">
                            Cancelled
                          </option>

                          <option value="REJECTED">
                            Rejected
                          </option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={applyFilters}
                        className="h-11 rounded-xl bg-[#080B16] px-5 text-xs font-black text-white transition hover:bg-[#171B2B]"
                      >
                        Apply filters
                      </button>

                      <button
                        type="button"
                        onClick={clearFilters}
                        disabled={!hasFilters}
                        className="h-11 rounded-xl border border-[#eaecf0] bg-white px-5 text-xs font-black text-[#667085] transition hover:bg-[#f8f9fc] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Clear
                      </button>
                    </div>

                    {hasFilters && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f2f4f7] pt-4">
                        <span className="text-[9px] font-black uppercase tracking-wider text-[#98a2b3]">
                          Active filters
                        </span>

                        {userFilter && (
                          <span className="rounded-full bg-[#635BFF]/10 px-3 py-1 text-[9px] font-black text-[#635BFF]">
                            User #{userFilter}
                          </span>
                        )}

                        {planFilter && (
                          <span className="rounded-full bg-[#635BFF]/10 px-3 py-1 text-[9px] font-black text-[#635BFF]">
                            {
                              plans.find(
                                (plan) =>
                                  String(
                                    plan.id,
                                  ) ===
                                  planFilter,
                              )?.name
                            }
                          </span>
                        )}

                        {statusFilter && (
                          <span className="rounded-full bg-[#635BFF]/10 px-3 py-1 text-[9px] font-black text-[#635BFF]">
                            {formatStatus(
                              statusFilter,
                            )}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* DESKTOP TABLE */}

                  <div className="mt-5 hidden overflow-hidden rounded-[26px] border border-[#eaecf0] bg-white shadow-[0_10px_35px_rgba(16,24,40,0.035)] md:block">
                    {investments.length === 0 ? (
                      <EmptyState
                        title="No investments found"
                        description="No investments match the current filters."
                      />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[980px]">
                          <thead>
                            <tr className="border-b border-[#eaecf0] bg-[#f8f9fc]">
                              {[
                                "Investment",
                                "User",
                                "Amount",
                                "Daily profit",
                                "Cycle",
                                "Status",
                                "Created",
                              ].map((heading) => (
                                <th
                                  key={heading}
                                  className="px-5 py-4 text-left text-[9px] font-black uppercase tracking-[0.14em] text-[#98a2b3]"
                                >
                                  {heading}
                                </th>
                              ))}
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-[#f2f4f7]">
                            {investments.map(
                              (investment) => (
                                <tr
                                  key={
                                    investment.id
                                  }
                                  className="transition hover:bg-[#fcfcfd]"
                                >
                                  <td className="px-5 py-5">
                                    <p className="text-sm font-black text-[#101828]">
                                      #
                                      {
                                        investment.id
                                      }
                                    </p>

                                    <p className="mt-1 text-[10px] font-medium text-[#98a2b3]">
                                      Plan #
                                      {
                                        investment.plan_id
                                      }
                                    </p>
                                  </td>

                                  <td className="px-5 py-5">
                                    <div className="flex items-center gap-3">
                                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f4f7] text-[10px] font-black text-[#667085]">
                                        U
                                      </div>

                                      <div>
                                        <p className="text-xs font-black text-[#344054]">
                                          User #
                                          {
                                            investment.user_id
                                          }
                                        </p>

                                        <p className="mt-0.5 text-[10px] text-[#98a2b3]">
                                          ID{" "}
                                          {
                                            investment.user_id
                                          }
                                        </p>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="px-5 py-5">
                                    <p className="text-sm font-black text-[#101828]">
                                      {formatMoney(
                                        investment.amount,
                                      )}
                                    </p>
                                  </td>

                                  <td className="px-5 py-5">
                                    <p className="text-sm font-black text-emerald-600">
                                      +
                                      {formatMoney(
                                        investment.daily_profit,
                                      )}
                                    </p>
                                  </td>

                                  <td className="px-5 py-5">
                                    <p className="text-xs font-black text-[#344054]">
                                      {
                                        investment.cycle_days
                                      }{" "}
                                      days
                                    </p>
                                  </td>

                                  <td className="px-5 py-5">
                                    <span
                                      className={`inline-flex rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-wider ${getStatusClasses(
                                        investment.status,
                                      )}`}
                                    >
                                      {formatStatus(
                                        investment.status,
                                      )}
                                    </span>
                                  </td>

                                  <td className="px-5 py-5">
                                    <p className="text-xs font-semibold text-[#667085]">
                                      {formatDate(
                                        investment.created_at,
                                      )}
                                    </p>
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {investments.length > 0 && (
                      <div className="border-t border-[#f2f4f7] bg-[#fcfcfd] px-5 py-3">
                        <p className="text-[10px] font-bold text-[#98a2b3]">
                          Showing{" "}
                          <span className="font-black text-[#475467]">
                            {investments.length}
                          </span>{" "}
                          investment
                          {investments.length === 1
                            ? ""
                            : "s"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* MOBILE CARDS */}

                  <div className="mt-5 space-y-3 md:hidden">
                    {investments.length === 0 ? (
                      <EmptyState
                        title="No investments found"
                        description="No investments match the current filters."
                      />
                    ) : (
                      investments.map(
                        (investment) => (
                          <InvestmentMobileCard
                            key={
                              investment.id
                            }
                            investment={
                              investment
                            }
                          />
                        ),
                      )
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>

      {/* CONFIRMATION */}

      <ConfirmPlanModal
        action={confirmAction}
        loading={actionLoading !== null}
        onClose={() =>
          setConfirmAction(null)
        }
        onConfirm={confirmPlanToggle}
      />
    </div>
  );
}