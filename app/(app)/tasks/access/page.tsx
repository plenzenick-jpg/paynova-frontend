"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";

import {
  getMyTaskAccess,
  getTaskAccessPlans,
  purchaseTaskAccess,
  type TaskAccessPlan,
  type UserTaskAccess,
} from "@/lib/api";

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(
  value: string | number,
) {
  const amount =
    typeof value === "number"
      ? value
      : Number(value);

  return new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(
    Number.isFinite(amount)
      ? amount
      : 0,
  );
}

function formatDate(
  value: string | null,
) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-NG",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function formatTier(
  tier: string,
) {
  return String(tier || "")
    .replace(/_/g, " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase(),
    );
}

function getTierStyle(
  tier: string,
) {
  const normalized =
    String(tier || "").toLowerCase();

  if (
    normalized.includes(
      "premium",
    )
  ) {
    return {
      badge:
        "bg-[#f0edfb] text-[#705fb0]",
      icon:
        "bg-[#f0edfb] text-[#705fb0]",
      accent:
        "bg-[#ddd8f2]",
    };
  }

  if (
    normalized.includes("pro")
  ) {
    return {
      badge:
        "bg-[#eaf3fb] text-[#285b8f]",
      icon:
        "bg-[#eaf3fb] text-[#285b8f]",
      accent:
        "bg-[#d7e8f6]",
    };
  }

  if (
    normalized.includes(
      "advanced",
    )
  ) {
    return {
      badge:
        "bg-[#eaf5ef] text-[#31805a]",
      icon:
        "bg-[#eaf5ef] text-[#31805a]",
      accent:
        "bg-[#d8eee1]",
    };
  }

  return {
    badge:
      "bg-[#f1f4f7] text-[#718296]",
    icon:
      "bg-[#f1f4f7] text-[#718296]",
    accent:
      "bg-[#e0e5ea]",
  };
}

/* ============================================================
   PLAN CARD
============================================================ */

function PlanCard({
  plan,
  active,
  purchasing,
  onPurchase,
}: {
  plan: TaskAccessPlan;
  active: boolean;
  purchasing: boolean;
  onPurchase: (
    planId: number,
  ) => void;
}) {
  const style =
    getTierStyle(plan.tier);

  return (
    <article
      className={`group relative overflow-hidden rounded-[24px] border bg-white p-5 shadow-[0_8px_28px_rgba(15,35,58,.045)] transition duration-200 sm:p-6 ${
        active
          ? "border-[#cfe4d7] bg-[#fbfdfb]"
          : "border-[#dfe5eb] hover:-translate-y-0.5 hover:border-[#ccd6df]"
      }`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1 ${style.accent}`}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${style.icon}`}
          >
            <span className="text-base font-black">
              ✦
            </span>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            {active && (
              <span className="rounded-full bg-[#eaf5ef] px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.11em] text-[#31805a]">
                Active
              </span>
            )}

            <span
              className={`rounded-full px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.11em] ${style.badge}`}
            >
              {formatTier(
                plan.tier,
              )}
            </span>
          </div>
        </div>

        <h3 className="mt-5 text-[20px] font-black tracking-[-0.04em] text-[#0b1f3a]">
          {plan.name}
        </h3>

        <p className="mt-2 min-h-[42px] text-[11px] leading-5 text-[#8795a4]">
          {plan.description ||
            "Unlock access to eligible earning opportunities in the PayNova Task Wallet."}
        </p>

        <div className="mt-5 rounded-[20px] border border-[#e1e7ed] bg-[#f8fafc] p-4">
          <p className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9aa6b2]">
            Access price
          </p>

          <p className="mt-1 text-[27px] font-black tracking-[-0.05em] text-[#0b1f3a]">
            {formatNaira(
              plan.price,
            )}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-[17px] border border-[#e3e8ed] bg-[#fafbfc] p-3.5">
            <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#a0aab4]">
              Duration
            </p>

            <p className="mt-1 text-xs font-black text-[#42566c]">
              {plan.duration_days}{" "}
              {plan.duration_days ===
              1
                ? "day"
                : "days"}
            </p>
          </div>

          <div className="rounded-[17px] border border-[#e3e8ed] bg-[#fafbfc] p-3.5">
            <p className="text-[8px] font-black uppercase tracking-[0.11em] text-[#a0aab4]">
              Access
            </p>

            <p className="mt-1 truncate text-xs font-black text-[#42566c]">
              Task Wallet
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={
            active ||
            purchasing
          }
          onClick={() =>
            onPurchase(plan.id)
          }
          className={`mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-[17px] px-4 text-[10px] font-black transition active:scale-[0.98] ${
            active
              ? "cursor-default border border-[#cfe4d7] bg-[#eaf5ef] text-[#31805a]"
              : "bg-[#0b1f3a] text-white shadow-[0_10px_25px_rgba(11,31,58,.12)] hover:bg-[#102b50] disabled:cursor-not-allowed disabled:opacity-50"
          }`}
        >
          {purchasing ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/20 border-t-current" />
              Activating...
            </>
          ) : active ? (
            <>
              <span className="text-sm">
                ✓
              </span>
              Currently active
            </>
          ) : (
            <>
              Unlock access
              <span className="text-sm">
                →
              </span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function PlanSkeleton() {
  return (
    <div className="animate-pulse rounded-[24px] border border-[#dfe5eb] bg-white p-5 sm:p-6">
      <div className="h-11 w-11 rounded-2xl bg-[#edf1f5]" />

      <div className="mt-5 h-5 w-36 rounded bg-[#edf1f5]" />

      <div className="mt-3 h-3 w-full rounded bg-[#f0f3f6]" />
      <div className="mt-2 h-3 w-4/5 rounded bg-[#f0f3f6]" />

      <div className="mt-5 h-20 rounded-[20px] bg-[#f0f3f6]" />

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="h-16 rounded-[17px] bg-[#f0f3f6]" />
        <div className="h-16 rounded-[17px] bg-[#f0f3f6]" />
      </div>

      <div className="mt-4 h-12 rounded-[17px] bg-[#edf1f5]" />
    </div>
  );
}

/* ============================================================
   ACTIVE ACCESS CARD
============================================================ */

function ActiveAccessCard({
  access,
}: {
  access: UserTaskAccess;
}) {
  const expiresAt =
    access.expires_at
      ? new Date(
          access.expires_at,
        )
      : null;

  const now =
    new Date();

  const remainingDays =
    expiresAt &&
    !Number.isNaN(
      expiresAt.getTime(),
    )
      ? Math.max(
          Math.ceil(
            (expiresAt.getTime() -
              now.getTime()) /
              (1000 *
                60 *
                60 *
                24),
          ),
          0,
        )
      : null;

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-[#d8e8dd] bg-[#fbfdfb] shadow-[0_10px_35px_rgba(15,35,58,.05)]">
      <div className="pointer-events-none absolute right-[-80px] top-[-80px] h-52 w-52 rounded-full bg-[#dff1e6] blur-[70px]" />

      <div className="relative p-5 sm:p-6">
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_5px_rgba(16,185,129,.08)]" />

              <p className="text-[8px] font-black uppercase tracking-[0.17em] text-[#31805a]">
                Task access active
              </p>
            </div>

            <h2 className="mt-2 text-[21px] font-black tracking-[-0.045em] text-[#0b1f3a]">
              Your Task Wallet access is active
            </h2>

            <p className="mt-1.5 max-w-xl text-[10px] leading-5 text-[#8795a4]">
              You can now browse and claim
              eligible tasks in the PayNova
              Task Marketplace.
            </p>
          </div>

          <Link
            href="/tasks"
            className="flex min-h-11 items-center justify-center rounded-[16px] bg-[#0b1f3a] px-5 text-[10px] font-black text-white shadow-sm transition hover:bg-[#102b50] active:scale-[0.98]"
          >
            Browse tasks
            <span className="ml-2">
              →
            </span>
          </Link>
        </div>

        <div className="mt-5 grid gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <AccessStat
              label="Amount paid"
              value={formatNaira(
                access.amount_paid,
              )}
            />

            <AccessStat
              label="Activated"
              value={formatDate(
                access.activated_at,
              )}
            />
          </div>

          <AccessStat
            label="Expires"
            value={formatDate(
              access.expires_at,
            )}
            description={
              remainingDays !==
              null
                ? `${remainingDays} ${
                    remainingDays ===
                    1
                      ? "day"
                      : "days"
                  } remaining`
                : undefined
            }
            green
          />
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   ACCESS STAT
============================================================ */

function AccessStat({
  label,
  value,
  description,
  green = false,
}: {
  label: string;
  value: string;
  description?: string;
  green?: boolean;
}) {
  return (
    <div
      className={`rounded-[17px] border p-3.5 ${
        green
          ? "border-[#d8eee1] bg-[#f2faf5]"
          : "border-[#e3e8ed] bg-[#fafbfc]"
      }`}
    >
      <p
        className={`text-[8px] font-black uppercase tracking-[0.11em] ${
          green
            ? "text-[#31805a]"
            : "text-[#a0aab4]"
        }`}
      >
        {label}
      </p>

      <p
        className={`mt-1 text-xs font-black ${
          green
            ? "text-[#286346]"
            : "text-[#42566c]"
        }`}
      >
        {value}
      </p>

      {description && (
        <p className="mt-1 text-[8px] font-bold text-[#31805a]">
          {description}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   STATUS BENEFIT CARD
============================================================ */

function BenefitCard({
  icon,
  title,
  description,
  tone,
}: {
  icon: string;
  title: string;
  description: string;
  tone:
    | "purple"
    | "blue"
    | "green";
}) {
  const styles = {
    purple: {
      icon:
        "bg-[#f0edfb] text-[#705fb0]",
    },
    blue: {
      icon:
        "bg-[#eaf3fb] text-[#285b8f]",
    },
    green: {
      icon:
        "bg-[#eaf5ef] text-[#31805a]",
    },
  };

  return (
    <div className="rounded-[20px] border border-[#dfe5eb] bg-white p-4 shadow-sm">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${styles[tone].icon}`}
      >
        {icon}
      </div>

      <h3 className="mt-4 text-xs font-black text-[#243a50]">
        {title}
      </h3>

      <p className="mt-1 text-[9px] leading-5 text-[#9aa6b2]">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function TaskAccessPage() {
  const [
    plans,
    setPlans,
  ] = useState<
    TaskAccessPlan[]
  >([]);

  const [
    access,
    setAccess,
  ] =
    useState<UserTaskAccess | null>(
      null,
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    purchasingPlanId,
    setPurchasingPlanId,
  ] =
    useState<number | null>(
      null,
    );

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  async function loadPage() {
    try {
      setLoading(true);
      setError("");

      const [
        plansData,
        accessData,
      ] = await Promise.all([
        getTaskAccessPlans(),
        getMyTaskAccess(),
      ]);

      setPlans(
        Array.isArray(
          plansData,
        )
          ? plansData
          : [],
      );

      setAccess(
        accessData ?? null,
      );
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

  async function handlePurchase(
    planId: number,
  ) {
    try {
      setPurchasingPlanId(
        planId,
      );

      setError("");
      setSuccess("");

      const result =
        await purchaseTaskAccess(
          planId,
        );

      setAccess(
        result.access,
      );

      setSuccess(
        result.message ||
          "Task Access activated successfully.",
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to purchase Task Access.",
      );
    } finally {
      setPurchasingPlanId(
        null,
      );
    }
  }

  const activePlan =
    useMemo(() => {
      if (!access) {
        return null;
      }

      return (
        plans.find(
          (plan) =>
            plan.id ===
            access.task_access_plan_id,
        ) ?? null
      );
    }, [
      access,
      plans,
    ]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] text-[#0b1728]">
      <div className="mx-auto w-full max-w-[620px] px-4 pb-8 pt-5 sm:px-5">
        {/* ==================================================
            HEADER
        ================================================== */}

        <header>
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/tasks"
              className="group inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-[9px] font-black text-[#667789] shadow-sm transition hover:text-[#285b8f]"
            >
              <span className="transition-transform group-hover:-translate-x-0.5">
                ←
              </span>

              Task Wallet
            </Link>

            <Link
              href="/tasks/history"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-[9px] font-black text-[#285b8f] shadow-sm"
            >
              History
              <span>
                →
              </span>
            </Link>
          </div>

          <div className="mt-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#f0edfb] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7567ff]" />

              <span className="text-[8px] font-black uppercase tracking-[0.18em] text-[#705fb0]">
                Task Wallet Access
              </span>
            </div>

            <h1 className="mt-3 text-[27px] font-black tracking-[-0.055em] text-[#0b1f3a] sm:text-[32px]">
              Unlock your earning access
            </h1>

            <p className="mt-2 max-w-xl text-[11px] leading-5 text-[#8795a4]">
              Choose a Task Access plan to unlock
              eligible earning opportunities inside
              the PayNova Task Marketplace.
            </p>
          </div>
        </header>

        {/* ==================================================
            FEEDBACK
        ================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-[20px] border border-red-200 bg-red-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xs font-black text-red-600">
                !
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-red-800">
                  Task Access couldn't load
                </p>

                <p className="mt-1 break-words text-[10px] leading-5 text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    void loadPage()
                  }
                  disabled={loading}
                  className="mt-3 rounded-xl bg-red-100 px-3.5 py-2 text-[9px] font-black text-red-700 disabled:opacity-50"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 rounded-[20px] border border-emerald-200 bg-emerald-50 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-600">
                ✓
              </div>

              <div>
                <p className="text-xs font-black text-emerald-800">
                  Access activated
                </p>

                <p className="mt-1 text-[10px] leading-5 text-emerald-700">
                  {success}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================
            ACTIVE ACCESS
        ================================================== */}

        {!loading && access && (
          <div className="mt-5">
            <ActiveAccessCard
              access={access}
            />

            {activePlan && (
              <p className="mt-2 text-center text-[9px] text-[#9aa6b2]">
                Current plan:{" "}
                <span className="font-black text-[#42566c]">
                  {activePlan.name}
                </span>
              </p>
            )}
          </div>
        )}

        {/* ==================================================
            PLANS
        ================================================== */}

        <section className="mt-7">
          <div className="mb-4">
            <p className="text-[8px] font-black uppercase tracking-[0.17em] text-[#7890aa]">
              Access plans
            </p>

            <h2 className="mt-1.5 text-[20px] font-black tracking-[-0.04em] text-[#0b1f3a]">
              Choose your level
            </h2>

            <p className="mt-1.5 text-[10px] leading-5 text-[#9aa6b2]">
              Your access level determines which Task
              Wallet opportunities you can participate in.
            </p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(
                (item) => (
                  <PlanSkeleton
                    key={item}
                  />
                ),
              )}
            </div>
          ) : plans.length ===
            0 ? (
            <div className="rounded-[24px] border border-dashed border-[#dfe5eb] bg-white px-5 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1f4f7] text-lg text-[#718296]">
                ✦
              </div>

              <h3 className="mt-4 text-sm font-black text-[#243a50]">
                No access plans available
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-[#9aa6b2]">
                Task Access plans are currently unavailable.
                Please check again later.
              </p>

              <button
                type="button"
                onClick={() =>
                  void loadPage()
                }
                className="mt-5 min-h-10 rounded-xl bg-[#0b1f3a] px-4 text-[9px] font-black text-white"
              >
                Check again
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {plans.map(
                (plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    active={
                      access?.task_access_plan_id ===
                      plan.id
                    }
                    purchasing={
                      purchasingPlanId ===
                      plan.id
                    }
                    onPurchase={
                      handlePurchase
                    }
                  />
                ),
              )}
            </div>
          )}
        </section>

        {/* ==================================================
            BENEFITS
        ================================================== */}

        <section className="mt-5">
          <div className="grid gap-2.5 sm:grid-cols-3">
            <BenefitCard
              icon="✓"
              title="Verified opportunities"
              description="Access tasks managed through the PayNova Task Wallet."
              tone="purple"
            />

            <BenefitCard
              icon="₦"
              title="Wallet rewards"
              description="Earn rewards for completed and verified tasks."
              tone="blue"
            />

            <BenefitCard
              icon="↗"
              title="More opportunities"
              description="Unlock more task categories and earning options."
              tone="green"
            />
          </div>
        </section>

        {/* ==================================================
            INFORMATION
        ================================================== */}

        <section className="mt-4 rounded-[20px] border border-[#dfe5eb] bg-white p-4 shadow-sm">
          <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#7890aa]">
            Before purchasing
          </p>

          <p className="mt-1.5 text-[10px] leading-5 text-[#8795a4]">
            Task Access purchases are deducted from your
            PayNova main wallet balance. Make sure you have
            sufficient funds before activating a plan.
          </p>

          <Link
            href="/wallet"
            className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-black text-[#285b8f]"
          >
            Check wallet balance
            <span>
              →
            </span>
          </Link>
        </section>
      </div>
    </main>
  );
}