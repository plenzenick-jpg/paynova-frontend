"use client";

import { useEffect, useMemo, useState } from "react";
import type { Investment } from "@/lib/api";

interface ActiveInvestmentCircleProps {
  investment: Investment;
}

function formatMoney(value: string | number) {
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

function getRemainingTime(
  targetDate: string | null,
) {
  if (!targetDate) {
    return {
      total: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const target =
    new Date(targetDate).getTime();

  const difference = Math.max(
    target - Date.now(),
    0,
  );

  const totalSeconds = Math.floor(
    difference / 1000,
  );

  const days = Math.floor(
    totalSeconds / 86400,
  );

  const hours = Math.floor(
    (totalSeconds % 86400) / 3600,
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60,
  );

  const seconds =
    totalSeconds % 60;

  return {
    total: difference,
    days,
    hours,
    minutes,
    seconds,
  };
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default function ActiveInvestmentCircle({
  investment,
}: ActiveInvestmentCircleProps) {
  const [now, setNow] = useState(
    Date.now(),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const remaining = useMemo(() => {
    return getRemainingTime(
      investment.next_payout_at,
    );
  }, [
    investment.next_payout_at,
    now,
  ]);

  const progress = useMemo(() => {
    const completed = Math.max(
      0,
      investment.days_completed,
    );

    const total = Math.max(
      1,
      investment.cycle_days,
    );

    return Math.min(
      (completed / total) * 100,
      100,
    );
  }, [
    investment.days_completed,
    investment.cycle_days,
  ]);

  const normalizedStatus =
    investment.status.toUpperCase();

  const isActive =
    normalizedStatus === "ACTIVE";

  const isCompleted =
    normalizedStatus === "COMPLETED";

  const circumference =
    2 * Math.PI * 110;

  const strokeOffset =
    circumference -
    (progress / 100) *
      circumference;

  return (
    <div className="w-full rounded-[28px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.05)] sm:p-8">

      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
            Investment #{investment.id}
          </p>

          <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#101828]">
            Active investment
          </h2>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase ${
            isCompleted
              ? "bg-emerald-50 text-emerald-700"
              : isActive
                ? "bg-blue-50 text-blue-700"
                : "bg-amber-50 text-amber-700"
          }`}
        >
          {investment.status}
        </span>
      </div>

      {/* CIRCLE */}
      <div className="mt-8 flex justify-center">
        <div className="relative h-[260px] w-[260px] max-w-full">
          <svg
            viewBox="0 0 260 260"
            className="h-full w-full -rotate-90"
          >
            {/* BACKGROUND CIRCLE */}
            <circle
              cx="130"
              cy="130"
              r="110"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-[#f2f4f7]"
            />

            {/* PROGRESS */}
            <circle
              cx="130"
              cy="130"
              r="110"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={
                circumference
              }
              strokeDashoffset={
                strokeOffset
              }
              className="text-[#635bff] transition-all duration-700"
            />
          </svg>

          {/* CENTER CONTENT */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {isActive ? (
              <>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                  Next payout
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#101828]">
                  {remaining.days > 0 && (
                    <>
                      {remaining.days}d{" "}
                    </>
                  )}

                  {pad(remaining.hours)}:
                  {pad(remaining.minutes)}:
                  {pad(remaining.seconds)}
                </p>

                <p className="mt-1 text-[10px] font-bold text-[#98a2b3]">
                  Time remaining
                </p>

                <span className="mt-3 rounded-full bg-blue-50 px-3 py-1 text-[9px] font-black uppercase text-blue-700">
                  Active
                </span>
              </>
            ) : isCompleted ? (
              <>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-emerald-600">
                  Investment
                </p>

                <p className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#101828]">
                  100%
                </p>

                <span className="mt-3 rounded-full bg-emerald-50 px-3 py-1 text-[9px] font-black uppercase text-emerald-700">
                  Completed
                </span>
              </>
            ) : (
              <>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#98a2b3]">
                  Status
                </p>

                <p className="mt-3 text-xl font-black uppercase text-[#101828]">
                  {investment.status}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* PROGRESS */}
      <div className="mt-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-black text-[#344054]">
            Investment progress
          </p>

          <p className="text-xs font-black text-[#635bff]">
            {investment.days_completed}/
            {investment.cycle_days} days
          </p>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#f2f4f7]">
          <div
            className="h-full rounded-full bg-[#635bff] transition-all duration-700"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      {/* STATS */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Investment"
          value={formatMoney(
            investment.amount,
          )}
        />

        <Stat
          label="Daily profit"
          value={formatMoney(
            investment.daily_profit,
          )}
        />

        <Stat
          label="Total profit"
          value={formatMoney(
            investment.total_profit,
          )}
        />

        <Stat
          label="Cycle"
          value={`${investment.cycle_days} days`}
        />
      </div>

      {/* NEXT PAYOUT */}
      {investment.next_payout_at &&
        isActive && (
          <div className="mt-5 rounded-2xl border border-[#eaecf0] bg-[#fbfcfe] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a2b3]">
                  Next payout
                </p>

                <p className="mt-1 text-xs font-black text-[#344054]">
                  {new Intl.DateTimeFormat(
                    "en-NG",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    },
                  ).format(
                    new Date(
                      investment.next_payout_at,
                    ),
                  )}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#98a2b3]">
                  Payout
                </p>

                <p className="mt-1 text-xs font-black text-emerald-600">
                  {formatMoney(
                    investment.daily_profit,
                  )}
                </p>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-[#fbfcfe] p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#98a2b3]">
        {label}
      </p>

      <p className="mt-2 text-xs font-black text-[#344054]">
        {value}
      </p>
    </div>
  );
}