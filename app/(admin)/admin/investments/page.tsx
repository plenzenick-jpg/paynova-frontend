"use client";

import { useEffect, useState } from "react";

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

function formatMoney(value: number) {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status: string) {
  const normalized = status.toUpperCase();

  if (
    normalized === "ACTIVE" ||
    normalized === "COMPLETED"
  ) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (
    normalized === "PENDING" ||
    normalized === "RUNNING"
  ) {
    return "bg-amber-50 text-amber-700";
  }

  if (
    normalized === "CANCELLED" ||
    normalized === "REJECTED"
  ) {
    return "bg-red-50 text-red-700";
  }

  return "bg-gray-100 text-gray-600";
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-gray-200 bg-white"
          />
        ))}
      </div>

      <div className="h-[420px] animate-pulse rounded-2xl border border-gray-200 bg-white" />
    </div>
  );
}

export default function AdminInvestmentsPage() {
  const [activeTab, setActiveTab] =
    useState<Tab>("plans");

  const [plans, setPlans] = useState<InvestmentPlan[]>(
    []
  );

  const [investments, setInvestments] = useState<
    Investment[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const [error, setError] = useState("");

  const [userFilter, setUserFilter] =
    useState("");

  const [planFilter, setPlanFilter] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  async function apiRequest(
    url: string,
    options: RequestInit = {}
  ) {
    const token = getToken();

    if (!token) {
      throw new Error(
        "Authentication session not found."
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
          "Unable to complete this request."
      );
    }

    return response.json();
  }

  async function loadPlans() {
    const data = await apiRequest(
      "/api/admin/investments/plans"
    );

    setPlans(data);
  }

  async function loadInvestments() {
    const params = new URLSearchParams();

    if (userFilter.trim()) {
      params.set(
        "user_id",
        userFilter.trim()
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
      }`
    );

    setInvestments(data);
  }

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        loadPlans(),
        loadInvestments(),
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load investment management."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function togglePlan(
    plan: InvestmentPlan
  ) {
    try {
      setActionLoading(plan.id);
      setError("");

      const action = plan.is_active
        ? "deactivate"
        : "activate";

      await apiRequest(
        `/api/admin/investments/plans/${plan.id}/${action}`,
        {
          method: "POST",
        }
      );

      await loadPlans();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update investment plan."
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function applyFilters() {
    try {
      setLoading(true);
      setError("");

      await loadInvestments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to filter investments."
      );
    } finally {
      setLoading(false);
    }
  }

  const activePlans = plans.filter(
    (plan) => plan.is_active
  ).length;

  const totalInvestments =
    investments.length;

  const activeInvestments = investments.filter(
    (investment) =>
      investment.status.toUpperCase() === "ACTIVE"
  ).length;

  const totalInvested = investments.reduce(
    (total, investment) =>
      total + Number(investment.amount || 0),
    0
  );

  return (
    <div className="min-h-screen">
      {/* HEADER */}

      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                    Investment management
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Investments
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Manage investment plans and monitor
                  investments created by PayNova users.
                </p>
              </div>

              <button
                type="button"
                onClick={loadData}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-black text-gray-700 shadow-sm transition hover:border-[#635BFF]/30 hover:text-[#635BFF]"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-sm font-black text-red-800">
                    Investment management error
                  </p>

                  <p className="mt-1 text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <PageSkeleton />
          ) : (
            <>
              {/* STATISTICS */}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                    Investment plans
                  </p>

                  <p className="mt-2 text-2xl font-black text-gray-950">
                    {plans.length}
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    Total configured plans
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                    Active plans
                  </p>

                  <p className="mt-2 text-2xl font-black text-gray-950">
                    {activePlans}
                  </p>

                  <p className="mt-1 text-xs font-medium text-emerald-600">
                    Currently available
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                    Investments
                  </p>

                  <p className="mt-2 text-2xl font-black text-gray-950">
                    {totalInvestments}
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    Matching current filters
                  </p>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                    Total invested
                  </p>

                  <p className="mt-2 text-2xl font-black text-gray-950">
                    {formatMoney(totalInvested)}
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400">
                    {activeInvestments} active investments
                  </p>
                </div>
              </div>

              {/* TABS */}

              <div className="mt-8 flex flex-wrap gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab("plans")
                  }
                  className={`rounded-xl px-5 py-3 text-sm font-black transition ${
                    activeTab === "plans"
                      ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  Investment Plans
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveTab("investments")
                  }
                  className={`rounded-xl px-5 py-3 text-sm font-black transition ${
                    activeTab === "investments"
                      ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  User Investments
                </button>
              </div>

              {/* PLANS */}

              {activeTab === "plans" && (
                <section className="mt-6">
                  <div className="mb-4">
                    <h2 className="text-lg font-black text-gray-950">
                      Investment plans
                    </h2>

                    <p className="mt-1 text-sm font-medium text-gray-400">
                      Control which investment plans are
                      available to users.
                    </p>
                  </div>

                  {plans.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                      <p className="text-sm font-black text-gray-900">
                        No investment plans found
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        Investment plans will appear here
                        once they are created.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {plans.map((plan) => (
                        <div
                          key={plan.id}
                          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-lg font-black text-gray-950">
                                {plan.name}
                              </p>

                              <p className="mt-1 text-xs font-medium text-gray-400">
                                Plan #{plan.id}
                              </p>
                            </div>

                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${
                                plan.is_active
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-gray-100 text-gray-500"
                              }`}
                            >
                              {plan.is_active
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </div>

                          <div className="mt-6 grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-gray-50 p-3">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                Minimum
                              </p>

                              <p className="mt-1 text-sm font-black text-gray-900">
                                {formatMoney(
                                  plan.minimum_amount
                                )}
                              </p>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-3">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                Maximum
                              </p>

                              <p className="mt-1 text-sm font-black text-gray-900">
                                {formatMoney(
                                  plan.maximum_amount
                                )}
                              </p>
                            </div>

                            <div className="rounded-xl bg-[#635BFF]/5 p-3">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                Daily profit
                              </p>

                              <p className="mt-1 text-sm font-black text-[#635BFF]">
                                {formatMoney(
                                  plan.daily_profit
                                )}
                              </p>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-3">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                Cycle
                              </p>

                              <p className="mt-1 text-sm font-black text-gray-900">
                                {plan.cycle_days} days
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-gray-100 pt-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-gray-400">
                                Minimum withdrawal
                              </span>

                              <span className="font-black text-gray-900">
                                {formatMoney(
                                  plan.minimum_withdrawal
                                )}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={
                              actionLoading === plan.id
                            }
                            onClick={() =>
                              togglePlan(plan)
                            }
                            className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              plan.is_active
                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {actionLoading === plan.id
                              ? "Updating..."
                              : plan.is_active
                              ? "Deactivate plan"
                              : "Activate plan"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* USER INVESTMENTS */}

              {activeTab === "investments" && (
                <section className="mt-6">
                  <div className="mb-4">
                    <h2 className="text-lg font-black text-gray-950">
                      User investments
                    </h2>

                    <p className="mt-1 text-sm font-medium text-gray-400">
                      Search and monitor investments created
                      by users.
                    </p>
                  </div>

                  {/* FILTERS */}

                  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="grid gap-3 md:grid-cols-4">
                      <input
                        type="number"
                        value={userFilter}
                        onChange={(event) =>
                          setUserFilter(
                            event.target.value
                          )
                        }
                        placeholder="User ID"
                        className="h-11 rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
                      />

                      <select
                        value={planFilter}
                        onChange={(event) =>
                          setPlanFilter(
                            event.target.value
                          )
                        }
                        className="h-11 rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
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

                      <select
                        value={statusFilter}
                        onChange={(event) =>
                          setStatusFilter(
                            event.target.value
                          )
                        }
                        className="h-11 rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-medium outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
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

                        <option value="COMPLETED">
                          Completed
                        </option>

                        <option value="CANCELLED">
                          Cancelled
                        </option>
                      </select>

                      <button
                        type="button"
                        onClick={applyFilters}
                        className="h-11 rounded-xl bg-gray-950 px-5 text-sm font-black text-white transition hover:bg-gray-800"
                      >
                        Apply filters
                      </button>
                    </div>
                  </div>

                  {/* TABLE */}

                  <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="min-w-[900px] w-full">
                        <thead className="border-b border-gray-100 bg-gray-50">
                          <tr>
                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              Investment
                            </th>

                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              User
                            </th>

                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              Amount
                            </th>

                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              Daily profit
                            </th>

                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              Cycle
                            </th>

                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              Status
                            </th>

                            <th className="px-5 py-4 text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                              Created
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                          {investments.map(
                            (investment) => (
                              <tr
                                key={investment.id}
                                className="transition hover:bg-gray-50"
                              >
                                <td className="px-5 py-4">
                                  <p className="text-sm font-black text-gray-900">
                                    #{investment.id}
                                  </p>

                                  <p className="mt-1 text-xs text-gray-400">
                                    Plan #
                                    {
                                      investment.plan_id
                                    }
                                  </p>
                                </td>

                                <td className="px-5 py-4">
                                  <p className="text-sm font-bold text-gray-900">
                                    User #
                                    {
                                      investment.user_id
                                    }
                                  </p>
                                </td>

                                <td className="px-5 py-4">
                                  <p className="text-sm font-black text-gray-900">
                                    {formatMoney(
                                      investment.amount
                                    )}
                                  </p>
                                </td>

                                <td className="px-5 py-4">
                                  <p className="text-sm font-bold text-[#635BFF]">
                                    {formatMoney(
                                      investment.daily_profit
                                    )}
                                  </p>
                                </td>

                                <td className="px-5 py-4">
                                  <p className="text-sm font-bold text-gray-700">
                                    {
                                      investment.cycle_days
                                    }{" "}
                                    days
                                  </p>
                                </td>

                                <td className="px-5 py-4">
                                  <span
                                    className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${statusClass(
                                      investment.status
                                    )}`}
                                  >
                                    {
                                      investment.status
                                    }
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  <p className="text-sm font-medium text-gray-600">
                                    {formatDate(
                                      investment.created_at
                                    )}
                                  </p>
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>

                    {investments.length === 0 && (
                      <div className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-lg font-black text-gray-400">
                          ◒
                        </div>

                        <p className="mt-4 text-sm font-black text-gray-900">
                          No investments found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your filters or
                          check again later.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}