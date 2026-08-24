"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  createAdminInvestmentPlan,
  getAdminInvestmentPlans,
  setAdminInvestmentPlanStatus,
  updateAdminInvestmentPlan,
  type AdminInvestmentPlan,
  type AdminInvestmentPlanCreateRequest,
} from "@/lib/api";

/* ============================================================
   TYPES
============================================================ */

type InvestmentForm = {
  name: string;
  description: string;
  minimum_amount: string;
  maximum_amount: string;
  daily_profit: string;
  minimum_withdrawal: string;
  cycle_days: string;
  is_active: boolean;
};

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

/* ============================================================
   CONSTANTS
============================================================ */

const EMPTY_FORM: InvestmentForm = {
  name: "",
  description: "",
  minimum_amount: "",
  maximum_amount: "",
  daily_profit: "",
  minimum_withdrawal: "",
  cycle_days: "",
  is_active: true,
};

/* ============================================================
   HELPERS
============================================================ */

function formatNaira(
  value: string | number | null | undefined,
) {
  const amount = Number(value ?? 0);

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

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-NG").format(
    Number(value || 0),
  );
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
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function calculateCycleProfit(
  dailyProfit: string | number | null | undefined,
  cycleDays: string | number | null | undefined,
) {
  return (
    Number(dailyProfit ?? 0) *
    Number(cycleDays ?? 0)
  );
}

function calculateCycleReturn(
  minimumAmount: string | number | null | undefined,
  dailyProfit: string | number | null | undefined,
  cycleDays: string | number | null | undefined,
) {
  return (
    Number(minimumAmount ?? 0) +
    calculateCycleProfit(
      dailyProfit,
      cycleDays,
    )
  );
}

function calculateDailyRate(
  minimumAmount: string | number | null | undefined,
  dailyProfit: string | number | null | undefined,
) {
  const minimum = Number(minimumAmount ?? 0);
  const profit = Number(dailyProfit ?? 0);

  if (minimum <= 0) {
    return 0;
  }

  return (profit / minimum) * 100;
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminInvestmentsPage() {
  const [plans, setPlans] = useState<
    AdminInvestmentPlan[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPlanId, setSavingPlanId] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [editingPlan, setEditingPlan] =
    useState<AdminInvestmentPlan | null>(null);

  const [confirmingPlan, setConfirmingPlan] =
    useState<AdminInvestmentPlan | null>(null);

  const [form, setForm] =
    useState<InvestmentForm>({
      ...EMPTY_FORM,
    });

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  /* ==========================================================
     LOAD
  ========================================================== */

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getAdminInvestmentPlans();

      setPlans(
        Array.isArray(response)
          ? response
          : [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load investment plans.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  /* ==========================================================
     FILTERS
  ========================================================== */

  const filteredPlans = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    return plans.filter((plan) => {
      const matchesSearch =
        !query ||
        plan.name
          .toLowerCase()
          .includes(query) ||
        (plan.description ?? "")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          plan.is_active) ||
        (statusFilter === "INACTIVE" &&
          !plan.is_active);

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    plans,
    search,
    statusFilter,
  ]);

  /* ==========================================================
     STATISTICS
  ========================================================== */

  const statistics = useMemo(() => {
    const active = plans.filter(
      (plan) => plan.is_active,
    ).length;

    const inactive =
      plans.length - active;

    const averageDailyProfit =
      plans.length
        ? plans.reduce(
            (sum, plan) =>
              sum +
              Number(
                plan.daily_profit ?? 0,
              ),
            0,
          ) / plans.length
        : 0;

    const highestDailyProfit =
      plans.length
        ? Math.max(
            ...plans.map((plan) =>
              Number(
                plan.daily_profit ?? 0,
              ),
            ),
          )
        : 0;

    const totalMinimum =
      plans.reduce(
        (sum, plan) =>
          sum +
          Number(
            plan.minimum_amount ?? 0,
          ),
        0,
      );

    return {
      total: plans.length,
      active,
      inactive,
      averageDailyProfit,
      highestDailyProfit,
      totalMinimum,
    };
  }, [plans]);

  /* ==========================================================
     MODAL
  ========================================================== */

  function openCreateModal() {
    setEditingPlan(null);
    setForm({
      ...EMPTY_FORM,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function openEditModal(
    plan: AdminInvestmentPlan,
  ) {
    setEditingPlan(plan);

    setForm({
      name: plan.name,
      description:
        plan.description ?? "",
      minimum_amount: String(
        plan.minimum_amount,
      ),
      maximum_amount:
        plan.maximum_amount === null
          ? ""
          : String(
              plan.maximum_amount,
            ),
      daily_profit: String(
        plan.daily_profit,
      ),
      minimum_withdrawal: String(
        plan.minimum_withdrawal,
      ),
      cycle_days: String(
        plan.cycle_days,
      ),
      is_active: plan.is_active,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function closeModal() {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingPlan(null);
    setForm({
      ...EMPTY_FORM,
    });
  }

  function updateForm(
    field: keyof InvestmentForm,
    value: string | boolean,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  /* ==========================================================
     VALIDATION
  ========================================================== */

  function validateForm() {
    if (!form.name.trim()) {
      return "Investment plan name is required.";
    }

    const minimumAmount = Number(
      form.minimum_amount,
    );

    if (
      !Number.isFinite(
        minimumAmount,
      ) ||
      minimumAmount <= 0
    ) {
      return "Minimum investment must be greater than ₦0.";
    }

    const maximumAmount =
      form.maximum_amount.trim()
        ? Number(
            form.maximum_amount,
          )
        : null;

    if (
      maximumAmount !== null &&
      (!Number.isFinite(
        maximumAmount,
      ) ||
        maximumAmount <= 0)
    ) {
      return "Maximum investment must be greater than ₦0.";
    }

    if (
      maximumAmount !== null &&
      maximumAmount < minimumAmount
    ) {
      return "Maximum investment cannot be lower than minimum investment.";
    }

    const dailyProfit = Number(
      form.daily_profit,
    );

    if (
      !Number.isFinite(
        dailyProfit,
      ) ||
      dailyProfit <= 0
    ) {
      return "Daily profit must be greater than ₦0.";
    }

    const minimumWithdrawal =
      Number(
        form.minimum_withdrawal,
      );

    if (
      !Number.isFinite(
        minimumWithdrawal,
      ) ||
      minimumWithdrawal < 0
    ) {
      return "Minimum withdrawal cannot be negative.";
    }

    const cycleDays = Number(
      form.cycle_days,
    );

    if (
      !Number.isInteger(
        cycleDays,
      ) ||
      cycleDays <= 0
    ) {
      return "Cycle duration must be a whole number greater than 0.";
    }

    return null;
  }

  /* ==========================================================
     SAVE
  ========================================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const validationError =
      validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload: AdminInvestmentPlanCreateRequest =
      {
        name: form.name.trim(),

        description:
          form.description.trim() ||
          null,

        minimum_amount:
          Number(
            form.minimum_amount,
          ),

        maximum_amount:
          form.maximum_amount.trim()
            ? Number(
                form.maximum_amount,
              )
            : null,

        daily_profit:
          Number(
            form.daily_profit,
          ),

        minimum_withdrawal:
          Number(
            form.minimum_withdrawal,
          ),

        cycle_days:
          Number(
            form.cycle_days,
          ),

        is_active:
          form.is_active,
      };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingPlan) {
        await updateAdminInvestmentPlan(
          editingPlan.id,
          payload,
        );

        setSuccess(
          "Investment plan updated successfully.",
        );
      } else {
        await createAdminInvestmentPlan(
          payload,
        );

        setSuccess(
          "Investment plan created successfully.",
        );
      }

      await loadPlans();

      window.setTimeout(() => {
        setShowModal(false);
        setEditingPlan(null);
        setForm({
          ...EMPTY_FORM,
        });
        setSuccess("");
      }, 700);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save investment plan.",
      );
    } finally {
      setSaving(false);
    }
  }

  /* ==========================================================
     STATUS
  ========================================================== */

  async function togglePlanStatus(
    plan: AdminInvestmentPlan,
  ) {
    setConfirmingPlan(plan);
  }

  async function confirmStatusChange() {
    if (!confirmingPlan) {
      return;
    }

    const plan = confirmingPlan;
    const nextStatus = !plan.is_active;

    try {
      setSavingPlanId(plan.id);
      setError("");
      setSuccess("");
      setConfirmingPlan(null);

      await setAdminInvestmentPlanStatus(
        plan.id,
        nextStatus,
      );

      setPlans((current) =>
        current.map((item) =>
          item.id === plan.id
            ? {
                ...item,
                is_active:
                  nextStatus,
              }
            : item,
        ),
      );

      setSuccess(
        nextStatus
          ? `"${plan.name}" is now active and available for new investments.`
          : `"${plan.name}" has been deactivated. Existing investments are not affected.`,
      );

      window.setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update investment plan status.",
      );
    } finally {
      setSavingPlanId(null);
    }
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-20 h-[450px] w-[450px] rounded-full bg-violet-600/[0.08] blur-[140px]" />

        <div className="absolute -right-32 top-[30%] h-[420px] w-[420px] rounded-full bg-blue-500/[0.045] blur-[140px]" />

        <div className="absolute bottom-[-180px] left-[42%] h-[400px] w-[400px] rounded-full bg-emerald-500/[0.035] blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* HEADER */}

        <header className="mb-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-xl shadow-violet-500/20">
                  I
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="mt-0.5 text-[10px] font-bold text-white/25">
                    Investment control center
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    Investment management
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.05] px-2.5 py-1.5 text-[9px] font-black text-emerald-300/80">
                    {statistics.active} active
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.055em] sm:text-4xl lg:text-5xl">
                  Investment management.
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/35">
                  Configure the plans available to users,
                  control their availability, and keep
                  investment terms consistent across PayNova.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/50 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </a>

              <a
                href="/admin/tasks"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/50 transition hover:border-violet-400/25 hover:bg-violet-400/[0.08] hover:text-white"
              >
                Tasks
              </a>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 active:scale-[0.98]"
              >
                <span className="text-base leading-none">
                  +
                </span>

                Create plan
              </button>
            </div>
          </div>
        </header>

        {/* ALERTS */}

        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() => setError("")}
          />
        )}

        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() => setSuccess("")}
          />
        )}

        {/* OVERVIEW */}

        <section>
          <SectionHeading
            eyebrow="Investment overview"
            title="Plan activity"
            description="A quick view of the investment products currently configured in PayNova."
          />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <OverviewCard
              label="Total plans"
              value={statistics.total}
              description="All configured plans"
              icon="I"
              tone="purple"
            />

            <OverviewCard
              label="Active plans"
              value={statistics.active}
              description="Available to users"
              icon="✓"
              tone="green"
            />

            <OverviewCard
              label="Inactive plans"
              value={statistics.inactive}
              description="Currently unavailable"
              icon="−"
              tone="neutral"
            />

            <OverviewCard
              label="Average daily profit"
              value={formatNaira(
                statistics.averageDailyProfit,
              )}
              description="Across configured plans"
              icon="↗"
              tone="blue"
              compactValue
            />
          </div>
        </section>

        {/* DIRECTORY */}

        <section className="mt-7">
          <div className="rounded-[26px] border border-white/10 bg-white/[0.035] p-4 shadow-[0_20px_70px_rgba(0,0,0,0.08)] sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                  Plan directory
                </p>

                <h2 className="mt-1 text-lg font-black tracking-tight">
                  Find an investment plan
                </h2>

                <p className="mt-1 text-xs leading-5 text-white/30">
                  Search, filter, and manage configured investment products.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative sm:w-[320px]">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-white/25">
                    ⌕
                  </span>

                  <input
                    type="search"
                    value={search}
                    onChange={(event) =>
                      setSearch(
                        event.target.value,
                      )
                    }
                    placeholder="Search plans..."
                    className="h-11 w-full rounded-xl border border-white/10 bg-black/20 pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as StatusFilter,
                    )
                  }
                  className="h-11 rounded-xl border border-white/10 bg-[#111514] px-4 text-xs font-bold text-white outline-none transition focus:border-violet-400/40"
                >
                  <option value="ALL">
                    All statuses
                  </option>

                  <option value="ACTIVE">
                    Active only
                  </option>

                  <option value="INACTIVE">
                    Inactive only
                  </option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-black uppercase tracking-[0.14em] text-white/20">
                Showing
              </span>

              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-black text-white/45">
                {filteredPlans.length}{" "}
                {filteredPlans.length === 1
                  ? "plan"
                  : "plans"}
              </span>

              {statusFilter !== "ALL" && (
                <span className="rounded-full border border-violet-400/15 bg-violet-400/[0.06] px-2.5 py-1 text-[9px] font-black text-violet-300">
                  {statusFilter === "ACTIVE"
                    ? "Active"
                    : "Inactive"}
                </span>
              )}

              {search && (
                <button
                  type="button"
                  onClick={() =>
                    setSearch("")
                  }
                  className="text-[9px] font-black text-violet-300 transition hover:text-violet-200"
                >
                  Clear search
                </button>
              )}
            </div>
          </div>
        </section>

        {/* PLANS */}

        <section className="mt-5">
          {loading ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <PlanSkeleton key={index} />
              ))}
            </div>
          ) : filteredPlans.length === 0 ? (
            <EmptyState
              hasFilters={
                Boolean(search.trim()) ||
                statusFilter !== "ALL"
              }
              onCreate={openCreateModal}
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filteredPlans.map((plan) => (
                <InvestmentPlanCard
                  key={plan.id}
                  plan={plan}
                  saving={
                    savingPlanId === plan.id
                  }
                  onEdit={() =>
                    openEditModal(plan)
                  }
                  onToggle={() =>
                    void togglePlanStatus(
                      plan,
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Investment control center
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/30" />

            <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/20">
              System operational
            </span>
          </div>
        </footer>
      </div>

      {/* EDITOR */}

      {showModal && (
        <InvestmentPlanEditor
          form={form}
          editing={Boolean(editingPlan)}
          saving={saving}
          error={error}
          success={success}
          updateForm={updateForm}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      )}

      {/* STATUS CONFIRMATION */}

      {confirmingPlan && (
        <StatusConfirmation
          plan={confirmingPlan}
          saving={
            savingPlanId ===
            confirmingPlan.id
          }
          onCancel={() =>
            setConfirmingPlan(null)
          }
          onConfirm={() =>
            void confirmStatusChange()
          }
        />
      )}
    </main>
  );
}

/* ============================================================
   SECTION HEADING
============================================================ */

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-4">
      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
        {eyebrow}
      </p>

      <h2 className="mt-1 text-xl font-black tracking-tight">
        {title}
      </h2>

      <p className="mt-1 text-xs leading-5 text-white/30">
        {description}
      </p>
    </div>
  );
}

/* ============================================================
   OVERVIEW CARD
============================================================ */

function OverviewCard({
  label,
  value,
  description,
  icon,
  tone,
  compactValue = false,
}: {
  label: string;
  value: number | string;
  description: string;
  icon: string;
  tone:
    | "purple"
    | "green"
    | "blue"
    | "neutral";
  compactValue?: boolean;
}) {
  const iconClasses = {
    purple:
      "bg-violet-400/10 text-violet-300",
    green:
      "bg-emerald-400/10 text-emerald-300",
    blue:
      "bg-blue-400/10 text-blue-300",
    neutral:
      "bg-white/[0.05] text-white/35",
  }[tone];

  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p
            className={`mt-3 break-words font-black tracking-[-0.045em] text-white ${
              compactValue
                ? "text-lg sm:text-xl"
                : "text-2xl"
            }`}
          >
            {typeof value === "number"
              ? formatNumber(value)
              : value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${iconClasses}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   INVESTMENT PLAN CARD
============================================================ */

function InvestmentPlanCard({
  plan,
  saving,
  onEdit,
  onToggle,
}: {
  plan: AdminInvestmentPlan;
  saving: boolean;
  onEdit: () => void;
  onToggle: () => void;
}) {
  const minimumAmount = Number(
    plan.minimum_amount ?? 0,
  );

  const dailyProfit = Number(
    plan.daily_profit ?? 0,
  );

  const cycleDays = Number(
    plan.cycle_days ?? 0,
  );

  const cycleProfit =
    calculateCycleProfit(
      dailyProfit,
      cycleDays,
    );

  const cycleReturn =
    calculateCycleReturn(
      minimumAmount,
      dailyProfit,
      cycleDays,
    );

  const dailyRate =
    calculateDailyRate(
      minimumAmount,
      dailyProfit,
    );

  const maximumText =
    plan.maximum_amount === null
      ? "No limit"
      : formatNaira(
          plan.maximum_amount,
        );

  return (
    <article className="group overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] shadow-[0_18px_55px_rgba(0,0,0,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.045]">
      {/* TOP ACCENT */}

      <div
        className={`h-1.5 w-full ${
          plan.is_active
            ? "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-blue-500"
            : "bg-white/10"
        }`}
      />

      <div className="p-5 sm:p-6">
        {/* HEADER */}

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-words text-lg font-black tracking-[-0.025em] text-white/90 sm:text-xl">
                {plan.name}
              </h2>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${
                  plan.is_active
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                    : "border-white/10 bg-white/[0.04] text-white/30"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    plan.is_active
                      ? "bg-emerald-400 shadow-sm shadow-emerald-400/50"
                      : "bg-white/20"
                  }`}
                />

                {plan.is_active
                  ? "Active"
                  : "Inactive"}
              </span>
            </div>

            {plan.description && (
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-white/30">
                {plan.description}
              </p>
            )}
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-violet-400/10 bg-violet-400/[0.07] text-lg font-black text-violet-300">
            I
          </div>
        </div>

        {/* PROFIT HERO */}

        <div className="mt-5 overflow-hidden rounded-[22px] border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.11] via-violet-500/[0.04] to-blue-500/[0.04]">
          <div className="p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.15em] text-violet-300/65">
                  Daily profit
                </p>

                <p className="mt-1 text-2xl font-black tracking-[-0.05em] text-white sm:text-3xl">
                  {formatNaira(
                    dailyProfit,
                  )}
                </p>

                <p className="mt-1 text-[9px] text-white/25">
                  Fixed configured daily earning
                </p>
              </div>

              <div className="rounded-xl border border-violet-400/10 bg-black/10 px-3 py-2 text-left sm:text-right">
                <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
                  Reference rate
                </p>

                <p className="mt-1 text-sm font-black text-violet-300">
                  {dailyRate.toFixed(2)}%
                </p>

                <p className="mt-0.5 text-[8px] text-white/20">
                  of minimum investment / day
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 border-t border-violet-400/10">
            <div className="border-r border-violet-400/10 px-4 py-3">
              <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
                Cycle profit
              </p>

              <p className="mt-1 text-sm font-black text-emerald-300">
                {formatNaira(
                  cycleProfit,
                )}
              </p>
            </div>

            <div className="px-4 py-3">
              <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
                Min. cycle return
              </p>

              <p className="mt-1 text-sm font-black text-white/75">
                {formatNaira(
                  cycleReturn,
                )}
              </p>
            </div>
          </div>
        </div>

        {/* DETAILS */}

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Metric
            label="Minimum"
            value={formatNaira(
              plan.minimum_amount,
            )}
          />

          <Metric
            label="Maximum"
            value={maximumText}
          />

          <Metric
            label="Min. withdrawal"
            value={formatNaira(
              plan.minimum_withdrawal,
            )}
          />

          <Metric
            label="Cycle"
            value={`${plan.cycle_days} days`}
          />

          <Metric
            label="Plan ID"
            value={`#${plan.id}`}
          />

          <Metric
            label="Created"
            value={formatDate(
              plan.created_at,
            )}
          />
        </div>

        {/* QUICK SUMMARY */}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-4">
          <SummaryItem
            label="Minimum entry"
            value={formatNaira(
              minimumAmount,
            )}
          />

          <SummaryItem
            label="Daily earning"
            value={formatNaira(
              dailyProfit,
            )}
          />

          <SummaryItem
            label="Cycle"
            value={`${cycleDays} days`}
          />
        </div>
      </div>

      {/* ACTION BAR */}

      <div className="grid grid-cols-2 border-t border-white/[0.07] bg-black/[0.1]">
        <button
          type="button"
          onClick={onEdit}
          disabled={saving}
          className="min-h-12 border-r border-white/[0.07] text-xs font-black text-white/55 transition hover:bg-white/[0.04] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Edit plan
        </button>

        <button
          type="button"
          onClick={onToggle}
          disabled={saving}
          className={`min-h-12 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-40 ${
            plan.is_active
              ? "text-red-300 hover:bg-red-400/[0.05]"
              : "text-emerald-300 hover:bg-emerald-400/[0.05]"
          }`}
        >
          {saving
            ? "Processing..."
            : plan.is_active
              ? "Deactivate"
              : "Activate"}
        </button>
      </div>
    </article>
  );
}

/* ============================================================
   SUMMARY ITEM
============================================================ */

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[8px] font-black uppercase tracking-[0.1em] text-white/20">
        {label}
      </span>

      <span className="text-[10px] font-black text-white/50">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   METRIC
============================================================ */

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.06] bg-black/10 p-3">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
        {label}
      </p>

      <p className="mt-1 truncate text-[11px] font-black text-white/60">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   EDITOR
============================================================ */

function InvestmentPlanEditor({
  form,
  editing,
  saving,
  error,
  success,
  updateForm,
  onClose,
  onSubmit,
}: {
  form: InvestmentForm;
  editing: boolean;
  saving: boolean;
  error: string;
  success: string;
  updateForm: (
    field: keyof InvestmentForm,
    value: string | boolean,
  ) => void;
  onClose: () => void;
  onSubmit: (
    event: FormEvent<HTMLFormElement>,
  ) => void;
}) {
  const minimum =
    Number(form.minimum_amount) || 0;

  const daily =
    Number(form.daily_profit) || 0;

  const days =
    Number(form.cycle_days) || 0;

  const cycleProfit =
    minimum > 0 && daily > 0 && days > 0
      ? daily * days
      : 0;

  const cycleReturn =
    minimum + cycleProfit;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-2 backdrop-blur-md sm:items-center sm:p-5">
      <div className="flex max-h-[96vh] w-full max-w-3xl flex-col overflow-hidden rounded-[30px] border border-white/10 bg-[#111514] shadow-2xl shadow-black/60">
        {/* HEADER */}

        <div className="shrink-0 border-b border-white/[0.07] bg-[#111514] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-violet-400/10 bg-violet-400/[0.08] text-sm font-black text-violet-300">
                {editing ? "✎" : "+"}
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                  Investment management
                </p>

                <h2 className="mt-1 text-xl font-black tracking-tight sm:text-2xl">
                  {editing
                    ? "Edit investment plan"
                    : "Create investment plan"}
                </h2>

                <p className="mt-1 text-xs leading-5 text-white/30">
                  Configure the terms users will receive when
                  starting this investment.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-lg font-bold text-white/35 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </div>

        {/* CONTENT */}

        <form
          onSubmit={onSubmit}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <div className="space-y-8 p-5 sm:p-6">
            {/* IDENTITY */}

            <EditorSection
              title="Plan identity"
              description="Set the name and description users will see."
            >
              <div>
                <label
                  htmlFor="investment-name"
                  className="mb-2 block text-[9px] font-black uppercase tracking-[0.12em] text-white/30"
                >
                  Plan name
                </label>

                <input
                  id="investment-name"
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateForm(
                      "name",
                      event.target.value,
                    )
                  }
                  placeholder="Premium Plan"
                  maxLength={100}
                  disabled={saving}
                  className="min-h-11 w-full rounded-xl border border-white/10 bg-black/15 px-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="investment-description"
                  className="mb-2 block text-[9px] font-black uppercase tracking-[0.12em] text-white/30"
                >
                  Description
                </label>

                <textarea
                  id="investment-description"
                  value={form.description}
                  onChange={(event) =>
                    updateForm(
                      "description",
                      event.target.value,
                    )
                  }
                  rows={4}
                  maxLength={500}
                  disabled={saving}
                  placeholder="Describe what this investment plan offers..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-black/15 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-50"
                />

                <p className="mt-1.5 text-right text-[8px] text-white/15">
                  {form.description.length}/500
                </p>
              </div>
            </EditorSection>

            {/* LIMITS */}

            <EditorSection
              title="Investment limits"
              description="Control the amount users are allowed to invest."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Minimum investment"
                  prefix="₦"
                  value={
                    form.minimum_amount
                  }
                  onChange={(value) =>
                    updateForm(
                      "minimum_amount",
                      value,
                    )
                  }
                  placeholder="1000"
                  disabled={saving}
                />

                <FormField
                  label="Maximum investment"
                  prefix="₦"
                  value={
                    form.maximum_amount
                  }
                  onChange={(value) =>
                    updateForm(
                      "maximum_amount",
                      value,
                    )
                  }
                  placeholder="100000"
                  hint="Leave empty for no maximum."
                  disabled={saving}
                />
              </div>
            </EditorSection>

            {/* RETURNS */}

            <EditorSection
              title="Returns & withdrawals"
              description="Configure the daily earning and minimum amount required before withdrawal."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Daily profit"
                  prefix="₦"
                  value={
                    form.daily_profit
                  }
                  onChange={(value) =>
                    updateForm(
                      "daily_profit",
                      value,
                    )
                  }
                  placeholder="150"
                  disabled={saving}
                />

                <FormField
                  label="Minimum withdrawal"
                  prefix="₦"
                  value={
                    form.minimum_withdrawal
                  }
                  onChange={(value) =>
                    updateForm(
                      "minimum_withdrawal",
                      value,
                    )
                  }
                  placeholder="500"
                  disabled={saving}
                />
              </div>

              {/* LIVE RETURN PREVIEW */}

              <div className="overflow-hidden rounded-[22px] border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.08] to-blue-500/[0.035]">
                <div className="border-b border-violet-400/10 p-4">
                  <p className="text-[9px] font-black uppercase tracking-[0.14em] text-violet-300">
                    Return preview
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-white/25">
                    Based on the minimum investment and configured cycle.
                  </p>
                </div>

                <div className="grid grid-cols-2 divide-x divide-violet-400/10 sm:grid-cols-3">
                  <PreviewMetric
                    label="Daily profit"
                    value={formatNaira(
                      daily,
                    )}
                  />

                  <PreviewMetric
                    label="Cycle profit"
                    value={formatNaira(
                      cycleProfit,
                    )}
                  />

                  <div className="col-span-2 sm:col-span-1">
                    <PreviewMetric
                      label="Min. cycle return"
                      value={formatNaira(
                        cycleReturn,
                      )}
                    />
                  </div>
                </div>
              </div>
            </EditorSection>

            {/* CYCLE */}

            <EditorSection
              title="Investment cycle"
              description="Set the number of days the investment runs."
            >
              <FormField
                label="Cycle duration"
                suffix="days"
                value={
                  form.cycle_days
                }
                onChange={(value) =>
                  updateForm(
                    "cycle_days",
                    value,
                  )
                }
                placeholder="30"
                disabled={saving}
              />
            </EditorSection>

            {/* STATUS */}

            <div className="rounded-[22px] border border-white/10 bg-black/10 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-white/75">
                      Make plan available
                    </p>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.1em] ${
                        form.is_active
                          ? "bg-emerald-400/10 text-emerald-300"
                          : "bg-white/[0.05] text-white/25"
                      }`}
                    >
                      {form.is_active
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>

                  <p className="mt-1 max-w-xl text-[10px] leading-5 text-white/25">
                    Active plans can be selected by users when
                    starting a new investment.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    updateForm(
                      "is_active",
                      !form.is_active,
                    )
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    form.is_active
                      ? "bg-emerald-500"
                      : "bg-white/15"
                  }`}
                  aria-label={
                    form.is_active
                      ? "Deactivate plan"
                      : "Activate plan"
                  }
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                      form.is_active
                        ? "left-6"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* FEEDBACK */}

            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-500/[0.07] p-4">
                <p className="text-xs font-black text-red-300">
                  {error}
                </p>
              </div>
            )}

            {success && (
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.07] p-4">
                <p className="text-xs font-black text-emerald-300">
                  {success}
                </p>
              </div>
            )}
          </div>

          {/* FOOTER */}

          <div className="sticky bottom-0 border-t border-white/[0.07] bg-[#111514]/95 p-4 backdrop-blur-xl sm:p-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-11 rounded-xl border border-white/10 bg-white/[0.035] text-xs font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="min-h-11 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save changes"
                    : "Create plan"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================
   PREVIEW METRIC
============================================================ */

function PreviewMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="p-4">
      <p className="text-[8px] font-black uppercase tracking-[0.1em] text-white/20">
        {label}
      </p>

      <p className="mt-1 text-sm font-black text-white/75">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   EDITOR SECTION
============================================================ */

function EditorSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-4">
        <h3 className="text-sm font-black text-white/80">
          {title}
        </h3>

        <p className="mt-1 text-[10px] leading-5 text-white/25">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {children}
      </div>
    </section>
  );
}

/* ============================================================
   FORM FIELD
============================================================ */

function FormField({
  label,
  value,
  onChange,
  placeholder,
  prefix,
  suffix,
  hint,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
        {label}
      </label>

      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-white/25">
            {prefix}
          </span>
        )}

        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value,
            )
          }
          placeholder={placeholder}
          disabled={disabled}
          className={[
            "h-11 w-full rounded-xl border border-white/10 bg-black/15 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50",
            prefix
              ? "pl-9 pr-4"
              : suffix
                ? "pl-4 pr-16"
                : "px-4",
          ].join(" ")}
        />

        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-white/25">
            {suffix}
          </span>
        )}
      </div>

      {hint && (
        <p className="mt-1.5 text-[9px] leading-5 text-white/20">
          {hint}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   STATUS CONFIRMATION
============================================================ */

function StatusConfirmation({
  plan,
  saving,
  onCancel,
  onConfirm,
}: {
  plan: AdminInvestmentPlan;
  saving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const activating =
    !plan.is_active;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-[#111514] shadow-2xl shadow-black/60">
        <div className="p-6">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
              activating
                ? "bg-emerald-400/10 text-emerald-300"
                : "bg-red-400/10 text-red-300"
            }`}
          >
            {activating ? "✓" : "!"}
          </div>

          <h2 className="mt-5 text-xl font-black tracking-tight">
            {activating
              ? "Activate investment plan?"
              : "Deactivate investment plan?"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-white/35">
            You are about to{" "}
            <span className="font-bold text-white/60">
              {activating
                ? "activate"
                : "deactivate"}
            </span>{" "}
            <span className="font-bold text-white/70">
              {plan.name}
            </span>
            .
          </p>

          <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/25">
                Current status
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.1em] ${
                  plan.is_active
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "bg-white/[0.05] text-white/30"
                }`}
              >
                {plan.is_active
                  ? "Active"
                  : "Inactive"}
              </span>
            </div>

            <p className="mt-3 text-[10px] leading-5 text-white/25">
              {activating
                ? "Users will be able to select this plan when starting a new investment."
                : "New users will no longer be able to start this plan. Existing investments remain unaffected."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.07] bg-black/[0.08] p-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="min-h-11 rounded-xl border border-white/10 bg-white/[0.035] text-xs font-black text-white/50 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className={`min-h-11 rounded-xl text-xs font-black text-white transition disabled:opacity-40 ${
              activating
                ? "bg-emerald-500 hover:bg-emerald-400"
                : "bg-red-500 hover:bg-red-400"
            }`}
          >
            {saving
              ? "Processing..."
              : activating
                ? "Activate plan"
                : "Deactivate plan"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ALERT
============================================================ */

function Alert({
  type,
  message,
  onClose,
}: {
  type: "success" | "error";
  message: string;
  onClose: () => void;
}) {
  const isSuccess =
    type === "success";

  return (
    <div
      className={[
        "mb-5 flex items-start gap-3 rounded-[22px] border p-4",
        isSuccess
          ? "border-emerald-400/20 bg-emerald-500/[0.07]"
          : "border-red-400/20 bg-red-500/[0.07]",
      ].join(" ")}
      role="alert"
    >
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black",
          isSuccess
            ? "bg-emerald-400/10 text-emerald-300"
            : "bg-red-400/10 text-red-300",
        ].join(" ")}
      >
        {isSuccess ? "✓" : "!"}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-black ${
            isSuccess
              ? "text-emerald-300"
              : "text-red-300"
          }`}
        >
          {isSuccess
            ? "Operation completed"
            : "Something went wrong"}
        </p>

        <p
          className={`mt-1 break-words text-[11px] leading-5 ${
            isSuccess
              ? "text-emerald-200/55"
              : "text-red-200/55"
          }`}
        >
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="text-lg font-bold text-white/25 transition hover:text-white/70"
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({
  hasFilters,
  onCreate,
}: {
  hasFilters: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.025] px-6 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] border border-violet-400/10 bg-violet-400/[0.07] text-xl font-black text-violet-300">
        I
      </div>

      <h2 className="mt-5 text-lg font-black">
        {hasFilters
          ? "No matching plans"
          : "No investment plans"}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-white/30">
        {hasFilters
          ? "Try changing your search or status filter."
          : "Create your first investment plan to make it available to users."}
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-5 min-h-11 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400"
      >
        Create plan
      </button>
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function PlanSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035]">
      <div className="h-1.5 bg-white/[0.05]" />

      <div className="p-5 sm:p-6">
        <div className="flex justify-between gap-4">
          <div className="space-y-3">
            <div className="h-5 w-40 rounded bg-white/[0.06]" />

            <div className="h-3 w-64 rounded bg-white/[0.04]" />
          </div>

          <div className="h-11 w-11 rounded-2xl bg-white/[0.05]" />
        </div>

        <div className="mt-5 h-28 rounded-[22px] bg-white/[0.04]" />

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Array.from({
            length: 6,
          }).map((_, index) => (
            <div
              key={index}
              className="h-14 rounded-xl bg-white/[0.04]"
            />
          ))}
        </div>

        <div className="mt-4 h-4 w-3/4 rounded bg-white/[0.03]" />
      </div>

      <div className="h-12 border-t border-white/[0.06] bg-white/[0.015]" />
    </div>
  );
}