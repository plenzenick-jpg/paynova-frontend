"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  createAdminInvestmentPlan,
  getAdminInvestmentPlans,
  setAdminInvestmentPlanStatus,
  updateAdminInvestmentPlan,
  type AdminInvestmentPlan,
  type AdminInvestmentPlanCreateRequest,
} from "@/lib/api";

// ============================================================
// HELPERS
// ============================================================

function formatNaira(
  value: string | number | null | undefined,
) {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

// ============================================================
// FORM TYPES
// ============================================================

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

// ============================================================
// PAGE
// ============================================================

export default function AdminInvestmentsPage() {
  const [plans, setPlans] = useState<AdminInvestmentPlan[]>(
    [],
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [editingPlan, setEditingPlan] =
    useState<AdminInvestmentPlan | null>(null);

  const [form, setForm] =
    useState<InvestmentForm>(EMPTY_FORM);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  // ==========================================================
  // LOAD PLANS
  // ==========================================================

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

  // ==========================================================
  // FILTER PLANS
  // ==========================================================

  const filteredPlans = useMemo(() => {
    const query = search.trim().toLowerCase();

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

  // ==========================================================
  // STATISTICS
  // ==========================================================

  const statistics = useMemo(() => {
    const active = plans.filter(
      (plan) => plan.is_active,
    ).length;

    return {
      total: plans.length,
      active,
      inactive: plans.length - active,
    };
  }, [plans]);

  // ==========================================================
  // OPEN CREATE
  // ==========================================================

  function openCreateModal() {
    setEditingPlan(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  // ==========================================================
  // OPEN EDIT
  // ==========================================================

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
          : String(plan.maximum_amount),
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

  // ==========================================================
  // CLOSE MODAL
  // ==========================================================

  function closeModal() {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingPlan(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
  }

  // ==========================================================
  // UPDATE FORM
  // ==========================================================

  function updateForm(
    field: keyof InvestmentForm,
    value: string | boolean,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // ==========================================================
  // VALIDATION
  // ==========================================================

  function validateForm() {
    if (!form.name.trim()) {
      return "Investment plan name is required.";
    }

    const minimumAmount = Number(
      form.minimum_amount,
    );

    if (
      !Number.isFinite(minimumAmount) ||
      minimumAmount <= 0
    ) {
      return "Minimum investment must be greater than ₦0.";
    }

    const maximumAmount =
      form.maximum_amount.trim()
        ? Number(form.maximum_amount)
        : null;

    if (
      maximumAmount !== null &&
      (!Number.isFinite(maximumAmount) ||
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
      !Number.isFinite(dailyProfit) ||
      dailyProfit <= 0
    ) {
      return "Daily profit must be greater than ₦0.";
    }

    const minimumWithdrawal = Number(
      form.minimum_withdrawal,
    );

    if (
      !Number.isFinite(minimumWithdrawal) ||
      minimumWithdrawal < 0
    ) {
      return "Minimum withdrawal cannot be negative.";
    }

    const cycleDays = Number(
      form.cycle_days,
    );

    if (
      !Number.isInteger(cycleDays) ||
      cycleDays <= 0
    ) {
      return "Cycle duration must be a whole number greater than 0.";
    }

    return null;
  }

  // ==========================================================
  // SAVE PLAN
  // ==========================================================

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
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
          form.description.trim() || null,

        minimum_amount:
          Number(form.minimum_amount),

        maximum_amount:
          form.maximum_amount.trim()
            ? Number(form.maximum_amount)
            : null,

        daily_profit:
          Number(form.daily_profit),

        minimum_withdrawal:
          Number(form.minimum_withdrawal),

        cycle_days:
          Number(form.cycle_days),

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

      setTimeout(() => {
        setShowModal(false);
        setEditingPlan(null);
        setForm(EMPTY_FORM);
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

  // ==========================================================
  // TOGGLE PLAN STATUS
  // ==========================================================

  async function togglePlanStatus(
    plan: AdminInvestmentPlan,
  ) {
    const nextStatus = !plan.is_active;

    const confirmed =
      window.confirm(
        nextStatus
          ? `Activate "${plan.name}"? New users will be able to invest in this plan.`
          : `Deactivate "${plan.name}"? New users will no longer be able to start this plan.`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await setAdminInvestmentPlanStatus(
        plan.id,
        nextStatus,
      );

      setPlans((current) =>
        current.map((item) =>
          item.id === plan.id
            ? {
                ...item,
                is_active: nextStatus,
              }
            : item,
        ),
      );

      setSuccess(
        nextStatus
          ? `"${plan.name}" has been activated.`
          : `"${plan.name}" has been deactivated.`,
      );

      setTimeout(() => {
        setSuccess("");
      }, 2500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update investment plan status.",
      );
    }
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              Investment Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Investment Plans
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Create, edit and control the
              investment plans available to
              PayNova users.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
          >
            <span className="text-lg leading-none">
              +
            </span>

            Create Investment Plan
          </button>
        </div>

        {/* ==================================================
            ALERTS
        ================================================== */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* ==================================================
            STATISTICS
        ================================================== */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Plans"
            value={statistics.total}
            description="All investment plans"
          />

          <StatCard
            label="Active Plans"
            value={statistics.active}
            description="Currently available"
            positive
          />

          <StatCard
            label="Inactive Plans"
            value={statistics.inactive}
            description="Currently unavailable"
          />
        </div>

        {/* ==================================================
            FILTERS
        ================================================== */}

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search investment plans..."
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    | "ALL"
                    | "ACTIVE"
                    | "INACTIVE",
                )
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium outline-none focus:border-slate-400 focus:bg-white"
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

        {/* ==================================================
            PLAN LIST
        ================================================== */}

        {loading ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
              📈
            </div>

            <h2 className="text-lg font-semibold">
              No investment plans found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {search
                ? "Try adjusting your search or status filter."
                : "Create your first investment plan to make it available to users."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Create Investment Plan
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {filteredPlans.map((plan) => (
              <InvestmentPlanCard
                key={plan.id}
                plan={plan}
                onEdit={() =>
                  openEditModal(plan)
                }
                onToggle={() =>
                  void togglePlanStatus(plan)
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* ====================================================
          CREATE / EDIT MODAL
      ==================================================== */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 border-b border-slate-200 bg-white px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    Investment Management
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {editingPlan
                      ? "Edit Investment Plan"
                      : "Create Investment Plan"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {editingPlan
                      ? "Update the plan settings below."
                      : "Configure the investment terms for new users."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-lg text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-6 p-6"
            >
              {/* PLAN NAME */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Plan Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateForm(
                      "name",
                      event.target.value,
                    )
                  }
                  placeholder="e.g. Premium Plan"
                  maxLength={100}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateForm(
                      "description",
                      event.target.value,
                    )
                  }
                  placeholder="Describe what this investment plan offers..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>

              {/* INVESTMENT LIMITS */}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Minimum Investment"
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
                />

                <FormField
                  label="Maximum Investment"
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
                />
              </div>

              {/* PROFIT / WITHDRAWAL */}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  label="Daily Profit"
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
                />

                <FormField
                  label="Minimum Withdrawal"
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
                />
              </div>

              {/* CYCLE */}

              <FormField
                label="Cycle Duration"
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
              />

              {/* STATUS */}

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Make plan available
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Active plans can be selected
                      by users when starting a
                      new investment.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateForm(
                        "is_active",
                        !form.is_active,
                      )
                    }
                    className={`relative h-7 w-12 rounded-full transition ${
                      form.is_active
                        ? "bg-emerald-500"
                        : "bg-slate-300"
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

              {/* MODAL ERROR */}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* MODAL SUCCESS */}

              {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {success}
                </div>
              )}

              {/* ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 rounded-xl bg-slate-950 px-6 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingPlan
                      ? "Save Changes"
                      : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  label,
  value,
  description,
  positive = false,
}: {
  label: string;
  value: number;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>

        <span
          className={`h-2.5 w-2.5 rounded-full ${
            positive
              ? "bg-emerald-500"
              : "bg-slate-300"
          }`}
        />
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

// ============================================================
// FORM FIELD
// ============================================================

function FormField({
  label,
  value,
  onChange,
  placeholder,
  prefix,
  suffix,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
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
          className={`h-11 w-full rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none transition focus:border-slate-400 focus:bg-white ${
            prefix
              ? "pl-9 pr-4"
              : suffix
                ? "pl-4 pr-16"
                : "px-4"
          }`}
        />

        {suffix && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
            {suffix}
          </span>
        )}
      </div>

      {hint && (
        <p className="mt-1.5 text-xs text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}

// ============================================================
// INVESTMENT PLAN CARD
// ============================================================

function InvestmentPlanCard({
  plan,
  onEdit,
  onToggle,
}: {
  plan: AdminInvestmentPlan;
  onEdit: () => void;
  onToggle: () => void;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">

      {/* HEADER */}

      <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-bold text-slate-900">
              {plan.name}
            </h2>

            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                plan.is_active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {plan.is_active
                ? "ACTIVE"
                : "INACTIVE"}
            </span>
          </div>

          {plan.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500">
              {plan.description}
            </p>
          )}
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg">
          📈
        </div>
      </div>

      {/* DETAILS */}

      <div className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Metric
            label="Minimum"
            value={formatNaira(
              plan.minimum_amount,
            )}
          />

          <Metric
            label="Maximum"
            value={
              plan.maximum_amount === null
                ? "No limit"
                : formatNaira(
                    plan.maximum_amount,
                  )
            }
          />

          <Metric
            label="Daily Profit"
            value={formatNaira(
              plan.daily_profit,
            )}
          />

          <Metric
            label="Min. Withdrawal"
            value={formatNaira(
              plan.minimum_withdrawal,
            )}
          />

          <Metric
            label="Cycle"
            value={`${plan.cycle_days} days`}
          />

          <Metric
            label="Created"
            value={formatDate(
              plan.created_at,
            )}
          />
        </div>
      </div>

      {/* ACTIONS */}

      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-5 py-4">
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-slate-950"
        >
          Edit Plan
        </button>

        <button
          type="button"
          onClick={onToggle}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            plan.is_active
              ? "text-red-600 hover:bg-red-50"
              : "text-emerald-600 hover:bg-emerald-50"
          }`}
        >
          {plan.is_active
            ? "Deactivate"
            : "Activate"}
        </button>
      </div>
    </article>
  );
}

// ============================================================
// METRIC
// ============================================================

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}