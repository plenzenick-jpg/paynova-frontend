"use client";

import { useEffect, useMemo, useState } from "react";
import type { Investment } from "@/lib/api";

interface ActiveInvestmentCircleProps {
  investment: Investment;
}

function formatMoney(value: string | number) {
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

function getRemainingTime(targetDate: string | null) {
  if (!targetDate) {
    return {
      total: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const target = new Date(targetDate).getTime();

  if (!Number.isFinite(target)) {
    return {
      total: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const difference = Math.max(target - Date.now(), 0);
  const totalSeconds = Math.floor(difference / 1000);

  return {
    total: difference,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function normalizeStatus(status: string) {
  return String(status || "").trim().toUpperCase();
}

function getStatusConfig(status: string) {
  switch (normalizeStatus(status)) {
    case "COMPLETED":
    case "APPROVED":
    case "VERIFIED":
      return {
        label: "Completed",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
        dot: "bg-emerald-500",
        icon: "✓",
      };

    case "ACTIVE":
      return {
        label: "Active",
        badge: "bg-green-50 text-green-700 border-green-100",
        dot: "bg-green-500",
        icon: "●",
      };

    case "REJECTED":
    case "CANCELLED":
    case "EXPIRED":
      return {
        label: status || "Unavailable",
        badge: "bg-red-50 text-red-700 border-red-100",
        dot: "bg-red-500",
        icon: "!",
      };

    default:
      return {
        label: status || "Pending",
        badge: "bg-amber-50 text-amber-700 border-amber-100",
        dot: "bg-amber-500",
        icon: "•",
      };
  }
}

export default function ActiveInvestmentCircle({
  investment,
}: ActiveInvestmentCircleProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const status = normalizeStatus(investment.status);

  const isActive = status === "ACTIVE";

  const isCompleted =
    status === "COMPLETED" ||
    status === "APPROVED" ||
    status === "VERIFIED";

  const isExpired = status === "EXPIRED";

  const statusConfig = getStatusConfig(investment.status);

  const remaining = useMemo(
    () => getRemainingTime(investment.next_payout_at),
    [investment.next_payout_at, now],
  );

  const progress = useMemo(() => {
    const completed = Math.max(
      0,
      Number(investment.days_completed) || 0,
    );

    const total = Math.max(
      1,
      Number(investment.cycle_days) || 1,
    );

    return Math.min(Math.max((completed / total) * 100, 0), 100);
  }, [investment.days_completed, investment.cycle_days]);

  const circumference = 2 * Math.PI * 108;

  const strokeOffset =
    circumference - (progress / 100) * circumference;

  const formattedNextPayout =
    investment.next_payout_at &&
    Number.isFinite(new Date(investment.next_payout_at).getTime())
      ? new Intl.DateTimeFormat("en-NG", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date(investment.next_payout_at))
      : null;

  return (
    <section className="w-full overflow-hidden rounded-[30px] border border-[#e2eee6] bg-white shadow-[0_18px_55px_rgba(16,35,26,0.06)]">
      {/* TOP ACCENT */}
      <div className="h-1 w-full bg-gradient-to-r from-green-400 via-emerald-500 to-green-700" />

      <div className="p-5 sm:p-7 lg:p-8">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                {isActive && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/50" />
                )}

                <span
                  className={`relative h-2 w-2 rounded-full ${statusConfig.dot}`}
                />
              </span>

              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-emerald-600">
                Investment #{investment.id}
              </p>
            </div>

            <h2 className="mt-2 text-xl font-black tracking-[-0.035em] text-[#10231a] sm:text-2xl">
              Investment progress
            </h2>

            <p className="mt-1 text-xs font-medium text-[#829087]">
              Track your current investment cycle and upcoming payout.
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.08em] ${statusConfig.badge}`}
          >
            <span>{statusConfig.icon}</span>
            {statusConfig.label}
          </span>
        </div>

        {/* MAIN PROGRESS */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          {/* CIRCLE */}
          <div className="flex justify-center">
            <div className="relative h-[270px] w-[270px]">
              {/* Soft glow */}
              <div className="pointer-events-none absolute inset-10 rounded-full bg-emerald-500/10 blur-3xl" />

              <svg
                viewBox="0 0 260 260"
                className="relative h-full w-full -rotate-90"
                role="img"
                aria-label={`Investment progress ${Math.round(
                  progress,
                )}%`}
              >
                <circle
                  cx="130"
                  cy="130"
                  r="108"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-[#edf4ef]"
                />

                <circle
                  cx="130"
                  cy="130"
                  r="108"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="text-emerald-500 transition-all duration-700 ease-out"
                />
              </svg>

              {/* Center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                {isActive ? (
                  <>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#829087]">
                      Next payout
                    </p>

                    <p className="mt-3 whitespace-nowrap text-[28px] font-black tracking-[-0.055em] text-[#10231a] sm:text-3xl">
                      {remaining.days > 0 && (
                        <>
                          {remaining.days}
                          <span className="ml-1 text-sm font-bold text-[#829087]">
                            d
                          </span>{" "}
                        </>
                      )}
                      {pad(remaining.hours)}
                      <span className="text-[#a4b1a9]">:</span>
                      {pad(remaining.minutes)}
                      <span className="text-[#a4b1a9]">:</span>
                      {pad(remaining.seconds)}
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-[#829087]">
                      Time remaining
                    </p>

                    <span className="mt-3 rounded-full border border-green-100 bg-green-50 px-3 py-1 text-[9px] font-black uppercase tracking-[0.08em] text-green-700">
                      Active now
                    </span>
                  </>
                ) : isCompleted ? (
                  <>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-lg font-black text-emerald-600">
                      ✓
                    </div>

                    <p className="mt-3 text-[9px] font-black uppercase tracking-[0.18em] text-emerald-600">
                      Cycle complete
                    </p>

                    <p className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#10231a]">
                      100%
                    </p>
                  </>
                ) : isExpired ? (
                  <>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-sm font-black text-red-600">
                      !
                    </div>

                    <p className="mt-3 text-[9px] font-black uppercase tracking-[0.18em] text-red-600">
                      Investment
                    </p>

                    <p className="mt-2 text-xl font-black uppercase tracking-[-0.03em] text-[#10231a]">
                      Expired
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#829087]">
                      Status
                    </p>

                    <p className="mt-3 max-w-[150px] text-xl font-black uppercase tracking-[-0.03em] text-[#10231a]">
                      {investment.status || "Pending"}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* SUMMARY */}
          <div>
            <div className="rounded-[24px] border border-[#e2eee6] bg-[#f8fcf9] p-5 sm:p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#829087]">
                    Current progress
                  </p>

                  <p className="mt-1 text-3xl font-black tracking-[-0.05em] text-[#10231a]">
                    {Math.round(progress)}%
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#829087]">
                    Cycle
                  </p>

                  <p className="mt-1 text-sm font-black text-[#34463c]">
                    {investment.days_completed} /{" "}
                    {investment.cycle_days} days
                  </p>
                </div>
              </div>

              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#e5eee8]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-green-400 via-emerald-500 to-green-600 transition-all duration-700 ease-out"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[9px] font-bold text-[#829087]">
                <span>Started</span>
                <span>{Math.round(progress)}% complete</span>
                <span>Complete</span>
              </div>
            </div>

            {/* NEXT PAYOUT */}
            {formattedNextPayout && isActive && (
              <div className="mt-3 flex flex-col gap-4 rounded-[22px] border border-[#e2eee6] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-black text-emerald-600">
                    ₦
                  </div>

                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#829087]">
                      Next payout
                    </p>

                    <p className="mt-1 text-xs font-black text-[#34463c]">
                      {formattedNextPayout}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50 px-3 py-2 text-left sm:text-right">
                  <p className="text-[8px] font-black uppercase tracking-[0.12em] text-emerald-600/70">
                    Expected payout
                  </p>

                  <p className="mt-0.5 text-sm font-black text-emerald-700">
                    {formatMoney(investment.daily_profit)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* STATS */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat
            label="Investment"
            value={formatMoney(investment.amount)}
            accent="neutral"
          />

          <Stat
            label="Daily profit"
            value={formatMoney(investment.daily_profit)}
            accent="green"
          />

          <Stat
            label="Total profit"
            value={formatMoney(investment.total_profit)}
            accent="green"
          />

          <Stat
            label="Cycle"
            value={`${investment.cycle_days} days`}
            accent="neutral"
          />
        </div>

        {/* COMPLETED MESSAGE */}
        {isCompleted && (
          <div className="mt-5 flex items-start gap-3 rounded-[20px] border border-emerald-100 bg-emerald-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-black text-emerald-700">
              ✓
            </div>

            <div>
              <p className="text-xs font-black text-emerald-800">
                Investment cycle completed
              </p>

              <p className="mt-1 text-[10px] font-medium leading-5 text-emerald-700/70">
                This investment has reached the end of its scheduled cycle.
              </p>
            </div>
          </div>
        )}

        {/* EXPIRED MESSAGE */}
        {isExpired && (
          <div className="mt-5 flex items-start gap-3 rounded-[20px] border border-red-100 bg-red-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-700">
              !
            </div>

            <div>
              <p className="text-xs font-black text-red-800">
                Investment is no longer active
              </p>

              <p className="mt-1 text-[10px] font-medium leading-5 text-red-700/70">
                This investment is no longer running and will not receive
                additional scheduled payouts.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  accent = "neutral",
}: {
  label: string;
  value: string;
  accent?: "neutral" | "green";
}) {
  return (
    <div className="group rounded-[20px] border border-[#e2eee6] bg-[#f8fcf9] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-100 hover:bg-white hover:shadow-[0_10px_30px_rgba(16,35,26,0.05)]">
      <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#829087] sm:text-[9px]">
        {label}
      </p>

      <p
        className={`mt-2 break-words text-xs font-black sm:text-sm ${
          accent === "green"
            ? "text-emerald-600"
            : "text-[#34463c]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}