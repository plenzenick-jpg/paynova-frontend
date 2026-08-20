"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ActiveInvestmentCircle from "@/components/investments/ActiveInvestmentCircle";

import {
  getInvestmentPlans,
  getMyInvestments,
  startInvestment,
  type Investment,
  type InvestmentPlan,
} from "@/lib/api";

function formatNaira(value: string | number) {
  const amount =
    typeof value === "number"
      ? value
      : Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function getPlanStyle(index: number) {
  const styles = [
    {
      label: "Starter",
      badge: "bg-blue-50 text-blue-700",
    },
    {
      label: "Popular",
      badge: "bg-purple-50 text-purple-700",
    },
    {
      label: "Premium",
      badge: "bg-amber-50 text-amber-700",
    },
    {
      label: "Exclusive",
      badge: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    styles[index] ?? {
      label: "Investment",
      badge: "bg-gray-50 text-gray-700",
    }
  );
}

function InvestmentStatus({
  status,
}: {
  status: string;
}) {
  const normalized =
    status.toUpperCase();

  const styles =
    normalized === "ACTIVE"
      ? "bg-emerald-50 text-emerald-700"
      : normalized === "COMPLETED"
        ? "bg-blue-50 text-blue-700"
        : normalized === "CANCELLED"
          ? "bg-red-50 text-red-700"
          : "bg-amber-50 text-amber-700";

  return (
    <span
      className={`rounded-full px-3 py-1 text-[9px] font-black uppercase ${styles}`}
    >
      {status}
    </span>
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

  const [startingPlanId, setStartingPlanId] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  useEffect(() => {
    async function loadPage() {
      try {
        setError("");

        const [
          plansData,
          investmentsData,
        ] = await Promise.all([
          getInvestmentPlans(),
          getMyInvestments(),
        ]);

        setPlans(plansData);
        setInvestments(
          investmentsData,
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load investments.",
        );
      } finally {
        setPlansLoading(false);
        setInvestmentsLoading(false);
      }
    }

    loadPage();
  }, []);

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

  const activeInvestment =
    investments.find(
      (investment) =>
        investment.status.toUpperCase() ===
        "ACTIVE",
    ) ?? null;

  const hasActiveInvestment =
    activeInvestment !== null;

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              PayNova
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
              Investments
            </h1>

            <p className="mt-2 text-sm text-[#98a2b3]">
              Grow your funds with PayNova
              investment plans.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex w-fit items-center justify-center rounded-xl border border-[#e4e7ec] bg-white px-4 py-2.5 text-xs font-bold text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
          >
            ← Back to dashboard
          </Link>
        </header>

        {/* NOTIFICATIONS */}
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
          >
            {success}
          </div>
        )}

        {/* ACTIVE INVESTMENT */}
        {!investmentsLoading &&
          activeInvestment && (
            <section className="mb-10">
              <div className="mb-5">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                  Currently running
                </p>

                <h2 className="mt-2 text-2xl font-black tracking-[-0.04em]">
                  Your active investment
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667085]">
                  Track your investment progress,
                  daily earnings and next payout
                  from one place.
                </p>
              </div>

              <ActiveInvestmentCircle
                investment={activeInvestment}
              />
            </section>
          )}

        {/* PLANS */}
        <section>
          <div className="mb-6">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              Investment plans
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-[-0.04em]">
              Choose your plan
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667085]">
              Select an investment plan and start
              earning according to its daily
              profit and cycle duration.
            </p>
          </div>

          {plansLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    key={item}
                    className="h-[360px] animate-pulse rounded-[26px] bg-white"
                  />
                ),
              )}
            </div>
          ) : plans.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-[#d0d5dd] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2f4f7] text-xl font-black text-[#635bff]">
                ₦
              </div>

              <h3 className="mt-5 text-sm font-black">
                No investment plans available
              </h3>

              <p className="mt-2 text-xs text-[#98a2b3]">
                There are currently no active
                investment plans.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {plans.map(
                (plan, index) => {
                  const style =
                    getPlanStyle(index);

                  const isStarting =
                    startingPlanId ===
                    plan.id;

                  return (
                    <div
                      key={plan.id}
                      className="group flex flex-col rounded-[26px] border border-[#eaecf0] bg-white p-6 shadow-[0_15px_45px_rgba(16,24,40,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(16,24,40,0.08)]"
                    >
                      {/* PLAN HEADER */}
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase ${style.badge}`}
                        >
                          {style.label}
                        </span>

                        <span className="text-[10px] font-bold text-[#98a2b3]">
                          {plan.cycle_days} days
                        </span>
                      </div>

                      {/* PLAN NAME */}
                      <h3 className="mt-5 text-xl font-black">
                        {plan.name}
                      </h3>

                      <p className="mt-2 min-h-[40px] text-xs leading-5 text-[#98a2b3]">
                        {plan.description ||
                          "Investment plan"}
                      </p>

                      {/* INVESTMENT AMOUNT */}
                      <div className="mt-6 rounded-2xl bg-[#f8f9fc] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#98a2b3]">
                          Minimum investment
                        </p>

                        <p className="mt-2 text-xl font-black">
                          {formatNaira(
                            plan.minimum_amount,
                          )}
                        </p>

                        {plan.maximum_amount && (
                          <p className="mt-1 text-[10px] text-[#98a2b3]">
                            Up to{" "}
                            {formatNaira(
                              plan.maximum_amount,
                            )}
                          </p>
                        )}
                      </div>

                      {/* PLAN STATS */}
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-[#98a2b3]">
                            Daily profit
                          </p>

                          <p className="mt-1 text-sm font-black text-emerald-600">
                            +
                            {formatNaira(
                              plan.daily_profit,
                            )}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-[9px] uppercase tracking-wider text-[#98a2b3]">
                            Cycle
                          </p>

                          <p className="mt-1 text-sm font-black">
                            {plan.cycle_days} days
                          </p>
                        </div>
                      </div>

                      {/* MINIMUM WITHDRAWAL */}
                      <div className="mt-4 border-t border-[#f2f4f7] pt-4">
                        <div className="flex justify-between gap-4 text-[10px]">
                          <span className="text-[#98a2b3]">
                            Minimum withdrawal
                          </span>

                          <span className="font-black text-[#344054]">
                            {formatNaira(
                              plan.minimum_withdrawal,
                            )}
                          </span>
                        </div>
                      </div>

                      {/* ACTION */}
                      <button
                        type="button"
                        disabled={
                          isStarting ||
                          hasActiveInvestment
                        }
                        onClick={() =>
                          handleStartInvestment(
                            plan.id,
                          )
                        }
                        className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-[#080b16] text-xs font-black text-white transition hover:bg-[#171b2b] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isStarting
                          ? "Starting..."
                          : hasActiveInvestment
                            ? "Investment already active"
                            : "Start investment →"}
                      </button>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </section>

        {/* INVESTMENT HISTORY */}
        <section className="mt-10 rounded-[28px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.04)] sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
                Activity
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-[-0.03em]">
                Investment history
              </h2>
            </div>

            <span className="w-fit rounded-xl bg-[#f2f4f7] px-3 py-2 text-[10px] font-black text-[#667085]">
              {investments.length} investment
              {investments.length === 1
                ? ""
                : "s"}
            </span>
          </div>

          <div className="mt-6">
            {investmentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(
                  (item) => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-2xl bg-[#f2f4f7]"
                    />
                  ),
                )}
              </div>
            ) : investments.length ===
              0 ? (
              <div className="rounded-2xl border border-dashed border-[#d0d5dd] px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f4f7] text-lg font-black">
                  ₦
                </div>

                <h3 className="mt-4 text-sm font-black">
                  No investments yet
                </h3>

                <p className="mt-2 text-xs text-[#98a2b3]">
                  Your investments will appear
                  here after you start a plan.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-[850px]">
                  {/* TABLE HEADER */}
                  <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr_1fr_0.8fr] gap-4 border-b border-[#eaecf0] px-4 pb-3 text-[10px] font-black uppercase tracking-wider text-[#98a2b3]">
                    <span>Investment</span>
                    <span>Amount</span>
                    <span>Daily profit</span>
                    <span>Total profit</span>
                    <span>Progress</span>
                    <span>Status</span>
                  </div>

                  {/* TABLE ROWS */}
                  <div>
                    {investments.map(
                      (investment) => {
                        const progress =
                          Math.min(
                            Math.round(
                              (investment.days_completed /
                                Math.max(
                                  investment.cycle_days,
                                  1,
                                )) *
                                100,
                            ),
                            100,
                          );

                        return (
                          <div
                            key={
                              investment.id
                            }
                            className="grid grid-cols-[1.2fr_1fr_1fr_1fr_1fr_0.8fr] items-center gap-4 border-b border-[#f2f4f7] px-4 py-5"
                          >
                            {/* INVESTMENT */}
                            <div>
                              <p className="text-xs font-black text-[#344054]">
                                Investment #
                                {
                                  investment.id
                                }
                              </p>

                              <p className="mt-1 text-[10px] text-[#98a2b3]">
                                Started{" "}
                                {formatDate(
                                  investment.started_at,
                                )}
                              </p>
                            </div>

                            {/* AMOUNT */}
                            <p className="text-xs font-black">
                              {formatNaira(
                                investment.amount,
                              )}
                            </p>

                            {/* DAILY PROFIT */}
                            <p className="text-xs font-black text-emerald-600">
                              +
                              {formatNaira(
                                investment.daily_profit,
                              )}
                            </p>

                            {/* TOTAL PROFIT */}
                            <p className="text-xs font-black">
                              {formatNaira(
                                investment.total_profit,
                              )}
                            </p>

                            {/* PROGRESS */}
                            <div>
                              <div className="flex justify-between text-[9px]">
                                <span className="text-[#98a2b3]">
                                  {
                                    investment.days_completed
                                  }
                                  /
                                  {
                                    investment.cycle_days
                                  }
                                </span>

                                <span className="font-black text-[#344054]">
                                  {progress}%
                                </span>
                              </div>

                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f2f4f7]">
                                <div
                                  className="h-full rounded-full bg-[#635bff]"
                                  style={{
                                    width: `${progress}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {/* STATUS */}
                            <InvestmentStatus
                              status={
                                investment.status
                              }
                            />
                          </div>
                        );
                      },
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER NAVIGATION */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 pb-6">
          <Link
            href="/dashboard"
            className="rounded-xl px-4 py-2 text-xs font-bold text-[#667085] transition hover:bg-white hover:text-[#635bff]"
          >
            Dashboard
          </Link>

          <Link
            href="/deposit"
            className="rounded-xl px-4 py-2 text-xs font-bold text-[#667085] transition hover:bg-white hover:text-[#635bff]"
          >
            Deposit
          </Link>

          <Link
            href="/withdrawal"
            className="rounded-xl px-4 py-2 text-xs font-bold text-[#667085] transition hover:bg-white hover:text-[#635bff]"
          >
            Withdraw
          </Link>

          <Link
            href="/transactions"
            className="rounded-xl px-4 py-2 text-xs font-bold text-[#667085] transition hover:bg-white hover:text-[#635bff]"
          >
            Transactions
          </Link>
        </div>
      </div>
    </main>
  );
}