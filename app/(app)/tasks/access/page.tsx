"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  getMyTaskAccess,
  getTaskAccessPlans,
  purchaseTaskAccess,
  type TaskAccessPlan,
  type UserTaskAccess,
} from "@/lib/api";

function formatNaira(value: string | number) {
  const amount =
    typeof value === "number" ? value : Number(value);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string | null) {
  if (!value) return "—";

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

function formatTier(tier: string) {
  return tier
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getTierAccent(tier: string) {
  const normalized = tier.toLowerCase();

  if (normalized.includes("premium")) {
    return {
      badge:
        "border-violet-400/20 bg-violet-400/10 text-violet-300",
      glow:
        "from-violet-500/20 via-purple-500/10 to-transparent",
      icon: "bg-violet-400/10 text-violet-300",
    };
  }

  if (normalized.includes("pro")) {
    return {
      badge:
        "border-cyan-400/20 bg-cyan-400/10 text-cyan-300",
      glow:
        "from-cyan-500/20 via-blue-500/10 to-transparent",
      icon: "bg-cyan-400/10 text-cyan-300",
    };
  }

  if (normalized.includes("advanced")) {
    return {
      badge:
        "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      glow:
        "from-emerald-500/20 via-teal-500/10 to-transparent",
      icon: "bg-emerald-400/10 text-emerald-300",
    };
  }

  return {
    badge:
      "border-white/10 bg-white/[0.04] text-white/60",
    glow:
      "from-white/10 via-white/[0.02] to-transparent",
    icon:
      "bg-white/[0.05] text-white/60",
  };
}

function PlanCard({
  plan,
  active,
  purchasing,
  onPurchase,
}: {
  plan: TaskAccessPlan;
  active: boolean;
  purchasing: boolean;
  onPurchase: (planId: number) => void;
}) {
  const accent = getTierAccent(plan.tier);

  return (
    <article
      className={`group relative overflow-hidden rounded-[28px] border bg-[#10131c] p-5 transition duration-300 sm:p-6 ${
        active
          ? "border-violet-400/40 shadow-[0_0_50px_rgba(139,92,246,0.12)]"
          : "border-white/[0.07] hover:-translate-y-1 hover:border-white/[0.14] hover:bg-[#121622]"
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent.glow} opacity-70`}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent.icon}`}
          >
            <span className="text-lg font-black">
              ✦
            </span>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            {active && (
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] text-emerald-300">
                Active
              </span>
            )}

            <span
              className={`rounded-full border px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] ${accent.badge}`}
            >
              {formatTier(plan.tier)}
            </span>
          </div>
        </div>

        <h3 className="mt-6 text-xl font-black tracking-[-0.035em] text-white">
          {plan.name}
        </h3>

        <p className="mt-2 min-h-[40px] text-xs leading-5 text-white/45">
          {plan.description ||
            "Unlock access to premium earning opportunities in the PayNova Task Wallet."}
        </p>

        <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
          <p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/30">
            Access price
          </p>

          <p className="mt-1 text-3xl font-black tracking-[-0.05em] text-white">
            {formatNaira(plan.price)}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3.5">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
              Duration
            </p>

            <p className="mt-1 text-sm font-black text-white/80">
              {plan.duration_days}{" "}
              {plan.duration_days === 1
                ? "day"
                : "days"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3.5">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
              Access
            </p>

            <p className="mt-1 text-sm font-black text-white/80">
              Task Wallet
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={active || purchasing}
          onClick={() => onPurchase(plan.id)}
          className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-black transition active:scale-[0.98] ${
            active
              ? "cursor-default border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
              : "bg-white text-[#10131c] shadow-[0_10px_30px_rgba(255,255,255,0.08)] hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
          }`}
        >
          {purchasing ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/20 border-t-current" />
              Activating...
            </>
          ) : active ? (
            <>
              <span>✓</span>
              Currently active
            </>
          ) : (
            <>
              Unlock access
              <span>→</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

function PlanSkeleton() {
  return (
    <div className="animate-pulse rounded-[28px] border border-white/[0.06] bg-[#10131c] p-6">
      <div className="h-12 w-12 rounded-2xl bg-white/[0.06]" />

      <div className="mt-6 h-6 w-36 rounded bg-white/[0.06]" />

      <div className="mt-3 h-3 w-full rounded bg-white/[0.04]" />
      <div className="mt-2 h-3 w-4/5 rounded bg-white/[0.04]" />

      <div className="mt-6 h-20 rounded-2xl bg-white/[0.04]" />

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-16 rounded-2xl bg-white/[0.04]" />
        <div className="h-16 rounded-2xl bg-white/[0.04]" />
      </div>

      <div className="mt-5 h-12 rounded-2xl bg-white/[0.06]" />
    </div>
  );
}

function ActiveAccessCard({
  access,
}: {
  access: UserTaskAccess;
}) {
  const expiresAt = access.expires_at
    ? new Date(access.expires_at)
    : null;

  const now = new Date();

  const remainingDays =
    expiresAt && !Number.isNaN(expiresAt.getTime())
      ? Math.max(
          Math.ceil(
            (expiresAt.getTime() -
              now.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
          0,
        )
      : null;

  return (
    <section className="relative overflow-hidden rounded-[30px] border border-violet-400/20 bg-[#10131c] shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.18),transparent_40%)]" />

      <div className="relative p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_5px_rgba(52,211,153,0.08)]" />

              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-emerald-300">
                Task access active
              </p>
            </div>

            <h2 className="mt-3 text-2xl font-black tracking-[-0.045em] text-white sm:text-3xl">
              Your Task Wallet access is active
            </h2>

            <p className="mt-2 max-w-xl text-xs leading-6 text-white/40">
              You can now browse and claim eligible
              tasks from the PayNova Task Marketplace.
            </p>
          </div>

          <Link
            href="/tasks"
            className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-white px-5 py-3 text-xs font-black text-[#10131c] transition hover:bg-violet-100 active:scale-[0.98]"
          >
            Browse tasks
            <span className="ml-2">→</span>
          </Link>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
              Amount paid
            </p>

            <p className="mt-1 text-lg font-black text-white">
              {formatNaira(access.amount_paid)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
              Activated
            </p>

            <p className="mt-1 text-sm font-black text-white">
              {formatDate(access.activated_at)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
              Expires
            </p>

            <p className="mt-1 text-sm font-black text-white">
              {formatDate(access.expires_at)}
            </p>

            {remainingDays !== null && (
              <p className="mt-1 text-[9px] font-bold text-violet-300">
                {remainingDays}{" "}
                {remainingDays === 1
                  ? "day"
                  : "days"}{" "}
                remaining
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function TaskAccessPage() {
  const [plans, setPlans] = useState<TaskAccessPlan[]>([]);
  const [access, setAccess] =
    useState<UserTaskAccess | null>(null);

  const [loading, setLoading] = useState(true);
  const [purchasingPlanId, setPurchasingPlanId] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadPage() {
    try {
      setLoading(true);
      setError("");

      const [plansData, accessData] =
        await Promise.all([
          getTaskAccessPlans(),
          getMyTaskAccess(),
        ]);

      setPlans(plansData);
      setAccess(accessData);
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

  async function handlePurchase(planId: number) {
    try {
      setPurchasingPlanId(planId);
      setError("");
      setSuccess("");

      const result =
        await purchaseTaskAccess(planId);

      setAccess(result.access);

      setSuccess(
        result.message ||
          "Task Access activated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to purchase Task Access.",
      );
    } finally {
      setPurchasingPlanId(null);
    }
  }

  const activePlan = useMemo(() => {
    if (!access) return null;

    return (
      plans.find(
        (plan) =>
          plan.id ===
          access.task_access_plan_id,
      ) ?? null
    );
  }, [access, plans]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080a10] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(124,58,237,0.10),transparent_30%),radial-gradient(circle_at_90%_20%,rgba(14,165,233,0.07),transparent_25%)]" />

      <div className="relative mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_0_5px_rgba(139,92,246,0.08)]" />

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                PayNova Task Wallet
              </p>
            </div>

            <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] text-white sm:text-4xl lg:text-5xl">
              Unlock your earning access
            </h1>

            <p className="mt-3 max-w-2xl text-xs leading-6 text-white/40 sm:text-sm">
              Choose a Task Access plan to unlock
              eligible earning opportunities inside the
              PayNova Task Marketplace.
            </p>
          </div>

          <Link
            href="/tasks"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-3 text-xs font-black text-white/70 transition hover:border-violet-400/20 hover:text-white"
          >
            Task Marketplace
            <span className="ml-2">→</span>
          </Link>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.06] p-4 text-xs font-semibold text-red-300 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void loadPage()}
              className="min-h-10 rounded-xl border border-red-400/15 bg-red-400/[0.06] px-4 py-2 text-[10px] font-black text-red-300"
            >
              Retry
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.06] p-4 text-xs font-semibold leading-5 text-emerald-300"
          >
            <span className="mr-2">✓</span>
            {success}
          </div>
        )}

        {!loading && access && (
          <div className="mt-7">
            <ActiveAccessCard access={access} />

            {activePlan && (
              <div className="mt-3 text-center text-[10px] text-white/30">
                Current plan:{" "}
                <span className="font-black text-white/60">
                  {activePlan.name}
                </span>
              </div>
            )}
          </div>
        )}

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
              Access plans
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
              Choose your level
            </h2>

            <p className="mt-2 max-w-xl text-xs leading-5 text-white/35">
              Your access determines which Task Wallet
              opportunities you can participate in.
            </p>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <PlanSkeleton key={item} />
              ))}
            </div>
          ) : plans.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-white/10 bg-[#10131c] px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-xl">
                ✦
              </div>

              <h3 className="mt-5 text-lg font-black text-white">
                No access plans available
              </h3>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-white/35">
                Task Access plans are currently
                unavailable. Please check again later.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  active={
                    access?.task_access_plan_id ===
                    plan.id
                  }
                  purchasing={
                    purchasingPlanId === plan.id
                  }
                  onPurchase={handlePurchase}
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
              ✓
            </div>

            <h3 className="mt-4 text-sm font-black text-white">
              Verified opportunities
            </h3>

            <p className="mt-1 text-[10px] leading-5 text-white/30">
              Access tasks managed through the PayNova
              Task Wallet.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
              ₦
            </div>

            <h3 className="mt-4 text-sm font-black text-white">
              Wallet rewards
            </h3>

            <p className="mt-1 text-[10px] leading-5 text-white/30">
              Earn rewards for successfully completed and
              verified tasks.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              ↗
            </div>

            <h3 className="mt-4 text-sm font-black text-white">
              More opportunities
            </h3>

            <p className="mt-1 text-[10px] leading-5 text-white/30">
              Unlock access to more task categories and
              earning opportunities.
            </p>
          </div>
        </section>

        <footer className="mt-8 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-4 text-center">
          <p className="text-[10px] leading-5 text-white/25">
            Task Access purchases are deducted from your
            PayNova main wallet balance. Make sure you have
            sufficient funds before purchasing a plan.
          </p>
        </footer>
      </div>
    </main>
  );
}