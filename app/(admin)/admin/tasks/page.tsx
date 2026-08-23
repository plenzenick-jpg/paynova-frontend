"use client";

import { useEffect, useMemo, useState } from "react";

import {
  createAdminTask,
  getAdminTasks,
  setAdminTaskStatus,
  updateAdminTask,
  type AdminTask,
  type AdminTaskCreateRequest,
  type AdminTaskUpdateRequest,
} from "@/lib/api";

/* ============================================================
   TYPES
============================================================ */

type TaskForm = {
  title: string;
  description: string;
  category: string;
  tier: string;
  access_price: string;
  reward: string;
  verification_type: string;
  proof_required: boolean;
  proof_instructions: string;
  verification_target: string;
  task_url: string;
  instructions: string;
  is_active: boolean;
  max_completions: string;
  claim_duration_minutes: string;
  allow_repeat: boolean;
};

type StatusFilter =
  | "ALL"
  | "ACTIVE"
  | "INACTIVE";

type EditorMode =
  | "create"
  | "edit"
  | null;

const EMPTY_FORM: TaskForm = {
  title: "",
  description: "",
  category: "",
  tier: "",
  access_price: "0",
  reward: "",
  verification_type: "PROOF",
  proof_required: true,
  proof_instructions: "",
  verification_target: "",
  task_url: "",
  instructions: "",
  is_active: true,
  max_completions: "",
  claim_duration_minutes: "60",
  allow_repeat: false,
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

function formatCategory(value: string) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function getTaskStatusClasses(
  isActive: boolean,
) {
  return isActive
    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
    : "border-white/10 bg-white/[0.04] text-white/35";
}

function getCategoryClasses(
  category: string,
) {
  const normalized =
    category.toLowerCase();

  if (
    normalized.includes("telegram")
  ) {
    return "bg-sky-400/10 text-sky-300 border-sky-400/15";
  }

  if (
    normalized.includes("whatsapp")
  ) {
    return "bg-emerald-400/10 text-emerald-300 border-emerald-400/15";
  }

  if (
    normalized.includes("social")
  ) {
    return "bg-violet-400/10 text-violet-300 border-violet-400/15";
  }

  if (
    normalized.includes("survey")
  ) {
    return "bg-amber-400/10 text-amber-300 border-amber-400/15";
  }

  if (
    normalized.includes("app")
  ) {
    return "bg-blue-400/10 text-blue-300 border-blue-400/15";
  }

  return "bg-white/[0.04] text-white/35 border-white/10";
}

function getTierClasses(tier: string) {
  const normalized =
    tier.toLowerCase();

  if (
    normalized.includes("premium")
  ) {
    return "bg-amber-400/10 text-amber-300 border-amber-400/15";
  }

  if (
    normalized.includes("pro")
  ) {
    return "bg-emerald-400/10 text-emerald-300 border-emerald-400/15";
  }

  if (
    normalized.includes("advanced")
  ) {
    return "bg-blue-400/10 text-blue-300 border-blue-400/15";
  }

  return "bg-white/[0.04] text-white/35 border-white/10";
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminTasksPage() {
  const [tasks, setTasks] =
    useState<AdminTask[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [categoryFilter, setCategoryFilter] =
    useState("ALL");

  const [modal, setModal] =
    useState<EditorMode>(null);

  const [selectedTask, setSelectedTask] =
    useState<AdminTask | null>(null);

  const [form, setForm] =
    useState<TaskForm>(EMPTY_FORM);

  const [
    confirmDeactivate,
    setConfirmDeactivate,
  ] = useState<AdminTask | null>(null);

  /* ==========================================================
     LOAD
  ========================================================== */

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const result =
        await getAdminTasks();

      setTasks(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load tasks.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
  }, []);

  /* ==========================================================
     FILTERS
  ========================================================== */

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        tasks
          .map(
            (task) => task.category,
          )
          .filter(Boolean),
      ),
    ).sort();
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        !normalizedSearch ||
        task.title
          .toLowerCase()
          .includes(normalizedSearch) ||
        task.category
          .toLowerCase()
          .includes(normalizedSearch) ||
        task.tier
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(task.id).includes(
          normalizedSearch,
        );

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          task.is_active) ||
        (statusFilter === "INACTIVE" &&
          !task.is_active);

      const matchesCategory =
        categoryFilter === "ALL" ||
        task.category ===
          categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });
  }, [
    tasks,
    search,
    statusFilter,
    categoryFilter,
  ]);

  const activeCount =
    tasks.filter(
      (task) => task.is_active,
    ).length;

  const inactiveCount =
    tasks.filter(
      (task) => !task.is_active,
    ).length;

  const totalCompletions =
    tasks.reduce(
      (total, task) =>
        total +
        Number(
          task.completion_count ?? 0,
        ),
      0,
    );

  /* ==========================================================
     EDITOR
  ========================================================== */

  function openCreate() {
    setSelectedTask(null);
    setForm({
      ...EMPTY_FORM,
    });
    setError("");
    setSuccess("");
    setModal("create");
  }

  function openEdit(
    task: AdminTask,
  ) {
    setSelectedTask(task);

    setForm({
      title: task.title,
      description:
        task.description,
      category: task.category,
      tier: task.tier,
      access_price: String(
        task.access_price,
      ),
      reward: String(task.reward),
      verification_type:
        task.verification_type,
      proof_required:
        task.proof_required,
      proof_instructions:
        task.proof_instructions ??
        "",
      verification_target:
        task.verification_target ??
        "",
      task_url:
        task.task_url ?? "",
      instructions:
        task.instructions ?? "",
      is_active:
        task.is_active,
      max_completions:
        task.max_completions ===
        null
          ? ""
          : String(
              task.max_completions,
            ),
      claim_duration_minutes:
        String(
          task.claim_duration_minutes,
        ),
      allow_repeat:
        task.allow_repeat,
    });

    setError("");
    setSuccess("");
    setModal("edit");
  }

  function updateField<
    K extends keyof TaskForm,
  >(
    key: K,
    value: TaskForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function closeEditor() {
    if (saving) {
      return;
    }

    setModal(null);
    setSelectedTask(null);
  }

  /* ==========================================================
     SAVE
  ========================================================== */

  async function handleSave() {
    setError("");

    if (!form.title.trim()) {
      setError(
        "Task title is required.",
      );
      return;
    }

    if (!form.description.trim()) {
      setError(
        "Task description is required.",
      );
      return;
    }

    if (!form.category.trim()) {
      setError(
        "Task category is required.",
      );
      return;
    }

    if (!form.tier.trim()) {
      setError(
        "Task tier is required.",
      );
      return;
    }

    const accessPrice =
      Number(form.access_price);

    const reward =
      Number(form.reward);

    if (
      !Number.isFinite(
        accessPrice,
      ) ||
      accessPrice < 0
    ) {
      setError(
        "Access price must be zero or greater.",
      );
      return;
    }

    if (
      !Number.isFinite(reward) ||
      reward <= 0
    ) {
      setError(
        "Task reward must be greater than zero.",
      );
      return;
    }

    const claimDuration =
      Number(
        form.claim_duration_minutes,
      );

    if (
      !Number.isInteger(
        claimDuration,
      ) ||
      claimDuration <= 0
    ) {
      setError(
        "Claim duration must be greater than zero.",
      );
      return;
    }

    const maxCompletions =
      form.max_completions.trim() ===
      ""
        ? null
        : Number(
            form.max_completions,
          );

    if (
      maxCompletions !== null &&
      (!Number.isInteger(
        maxCompletions,
      ) ||
        maxCompletions <= 0)
    ) {
      setError(
        "Maximum completions must be a positive number.",
      );
      return;
    }

    try {
      setSaving(true);
      setSuccess("");

      if (modal === "create") {
        const payload: AdminTaskCreateRequest =
          {
            title:
              form.title.trim(),
            description:
              form.description.trim(),
            category:
              form.category.trim(),
            tier:
              form.tier.trim(),
            access_price:
              accessPrice,
            reward,
            verification_type:
              form.verification_type
                .trim()
                .toUpperCase(),
            proof_required:
              form.proof_required,
            proof_instructions:
              form.proof_instructions.trim() ||
              null,
            verification_target:
              form.verification_target.trim() ||
              null,
            task_url:
              form.task_url.trim() ||
              null,
            instructions:
              form.instructions.trim() ||
              null,
            is_active:
              form.is_active,
            max_completions:
              maxCompletions,
            claim_duration_minutes:
              claimDuration,
            allow_repeat:
              form.allow_repeat,
          };

        await createAdminTask(
          payload,
        );

        setSuccess(
          "Task created successfully.",
        );
      }

      if (
        modal === "edit" &&
        selectedTask
      ) {
        const payload: AdminTaskUpdateRequest =
          {
            title:
              form.title.trim(),
            description:
              form.description.trim(),
            category:
              form.category.trim(),
            tier:
              form.tier.trim(),
            access_price:
              accessPrice,
            reward,
            verification_type:
              form.verification_type
                .trim()
                .toUpperCase(),
            proof_required:
              form.proof_required,
            proof_instructions:
              form.proof_instructions.trim() ||
              null,
            verification_target:
              form.verification_target.trim() ||
              null,
            task_url:
              form.task_url.trim() ||
              null,
            instructions:
              form.instructions.trim() ||
              null,
            is_active:
              form.is_active,
            max_completions:
              maxCompletions,
            claim_duration_minutes:
              claimDuration,
            allow_repeat:
              form.allow_repeat,
          };

        await updateAdminTask(
          selectedTask.id,
          payload,
        );

        setSuccess(
          "Task updated successfully.",
        );
      }

      await loadTasks();

      setModal(null);
      setSelectedTask(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save task.",
      );
    } finally {
      setSaving(false);
    }
  }

  /* ==========================================================
     STATUS
  ========================================================== */

  async function handleStatusChange(
    task: AdminTask,
    isActive: boolean,
  ) {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await setAdminTaskStatus(
        task.id,
        isActive,
      );

      await loadTasks();

      setSuccess(
        isActive
          ? "Task activated successfully."
          : "Task deactivated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update task status.",
      );
    } finally {
      setSaving(false);
      setConfirmDeactivate(null);
    }
  }

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080b0a] text-white">
      {/* ========================================================
          AMBIENT BACKGROUND
      ======================================================== */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-[430px] w-[430px] rounded-full bg-violet-600/10 blur-[130px]" />

        <div className="absolute right-[-100px] top-[30%] h-[380px] w-[380px] rounded-full bg-emerald-500/5 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[45%] h-[360px] w-[360px] rounded-full bg-blue-500/5 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.028]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize:
              "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                  ✓
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="text-[10px] font-bold text-white/25">
                    Task marketplace
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    Task control
                  </span>

                  <span className="rounded-full border border-emerald-400/15 bg-emerald-400/5 px-2.5 py-1.5 text-[9px] font-black text-emerald-300">
                    Marketplace management
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  Task management.
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Create and manage the earning opportunities
                  available to PayNova users, including pricing,
                  rewards, verification, and availability.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </a>

              <a
                href="/admin/users"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Users
              </a>

              <button
                type="button"
                onClick={openCreate}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400"
              >
                <span className="text-base">
                  +
                </span>
                Create task
              </button>
            </div>
          </div>
        </header>

        {/* ====================================================
            ALERTS
        ==================================================== */}

        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() =>
              setError("")
            }
          />
        )}

        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() =>
              setSuccess("")
            }
          />
        )}

        {/* ====================================================
            OVERVIEW
        ==================================================== */}

        <section>
          <div className="mb-4">
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-white/25">
              Marketplace overview
            </p>

            <h2 className="mt-1 text-xl font-black tracking-tight">
              Task activity
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/30">
              A live summary of configured tasks and marketplace
              activity.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <OverviewCard
              label="Total tasks"
              value={tasks.length}
              description="All configured tasks"
              icon="T"
              tone="purple"
            />

            <OverviewCard
              label="Active"
              value={activeCount}
              description="Currently available"
              icon="✓"
              tone="green"
            />

            <OverviewCard
              label="Inactive"
              value={inactiveCount}
              description="Currently unavailable"
              icon="−"
              tone="neutral"
            />

            <OverviewCard
              label="Completions"
              value={totalCompletions}
              description="Recorded task completions"
              icon="↗"
              tone="blue"
            />
          </div>
        </section>

        {/* ====================================================
            FILTERS
        ==================================================== */}

        <section className="mt-6 rounded-[26px] border border-white/10 bg-white/[0.035] p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.17em] text-violet-300">
                Task directory
              </p>

              <h2 className="mt-1 text-lg font-black">
                Find a task
              </h2>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative lg:w-[340px]">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-white/25">
                  ⌕
                </span>

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search tasks, categories, tiers..."
                  className="h-11 w-full rounded-xl border border-white/10 bg-black/15 pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target
                      .value as StatusFilter,
                  )
                }
                className="h-11 rounded-xl border border-white/10 bg-black/15 px-4 text-xs font-bold text-white outline-none focus:border-violet-400/40"
              >
                <option
                  value="ALL"
                  className="bg-[#111514]"
                >
                  All statuses
                </option>

                <option
                  value="ACTIVE"
                  className="bg-[#111514]"
                >
                  Active
                </option>

                <option
                  value="INACTIVE"
                  className="bg-[#111514]"
                >
                  Inactive
                </option>
              </select>

              <select
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(
                    event.target.value,
                  )
                }
                className="h-11 rounded-xl border border-white/10 bg-black/15 px-4 text-xs font-bold text-white outline-none focus:border-violet-400/40"
              >
                <option
                  value="ALL"
                  className="bg-[#111514]"
                >
                  All categories
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category}
                      value={category}
                      className="bg-[#111514]"
                    >
                      {formatCategory(
                        category,
                      )}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-black uppercase tracking-[0.14em] text-white/20">
              Showing
            </span>

            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-black text-white/45">
              {filteredTasks.length}{" "}
              {filteredTasks.length ===
              1
                ? "task"
                : "tasks"}
            </span>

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
        </section>

        {/* ====================================================
            TASK LIST
        ==================================================== */}

        <section className="mt-5">
          {loading ? (
            <LoadingState />
          ) : filteredTasks.length ===
            0 ? (
            <EmptyState
              hasFilters={
                Boolean(
                  search.trim(),
                ) ||
                statusFilter !==
                  "ALL" ||
                categoryFilter !==
                  "ALL"
              }
              onCreate={
                openCreate
              }
            />
          ) : (
            <>
              {/* DESKTOP */}

              <div className="hidden overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] shadow-[0_20px_70px_rgba(0,0,0,0.08)] lg:block">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] p-5">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      Marketplace tasks
                    </p>

                    <h2 className="mt-1 text-lg font-black">
                      Configured tasks
                    </h2>

                    <p className="mt-1 text-xs text-white/25">
                      Edit task economics, verification, and availability.
                    </p>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-white/35">
                    {filteredTasks.length}{" "}
                    visible
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1120px]">
                    <thead>
                      <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                        <TableHeader>
                          Task
                        </TableHeader>

                        <TableHeader>
                          Economics
                        </TableHeader>

                        <TableHeader>
                          Completion
                        </TableHeader>

                        <TableHeader>
                          Verification
                        </TableHeader>

                        <TableHeader>
                          Status
                        </TableHeader>

                        <TableHeader align="right">
                          Actions
                        </TableHeader>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredTasks.map(
                        (task) => (
                          <TaskTableRow
                            key={task.id}
                            task={task}
                            saving={saving}
                            onEdit={() =>
                              openEdit(
                                task,
                              )
                            }
                            onToggle={() => {
                              if (
                                task.is_active
                              ) {
                                setConfirmDeactivate(
                                  task,
                                );
                              } else {
                                void handleStatusChange(
                                  task,
                                  true,
                                );
                              }
                            }}
                          />
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MOBILE */}

              <div className="space-y-3 lg:hidden">
                {filteredTasks.map(
                  (task) => (
                    <TaskMobileCard
                      key={task.id}
                      task={task}
                      saving={saving}
                      onEdit={() =>
                        openEdit(task)
                      }
                      onToggle={() => {
                        if (
                          task.is_active
                        ) {
                          setConfirmDeactivate(
                            task,
                          );
                        } else {
                          void handleStatusChange(
                            task,
                            true,
                          );
                        }
                      }}
                    />
                  ),
                )}
              </div>
            </>
          )}
        </section>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Task marketplace control center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/admin"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Dashboard
            </a>

            <a
              href="/admin/investments"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Investments
            </a>
          </div>
        </footer>
      </div>

      {/* ====================================================
          CREATE / EDIT MODAL
      ==================================================== */}

      {modal && (
        <TaskEditor
          form={form}
          setField={updateField}
          mode={modal}
          saving={saving}
          onClose={closeEditor}
          onSave={() =>
            void handleSave()
          }
        />
      )}

      {/* ====================================================
          DEACTIVATE MODAL
      ==================================================== */}

      {confirmDeactivate && (
        <ConfirmDeactivateModal
          task={confirmDeactivate}
          saving={saving}
          onClose={() =>
            setConfirmDeactivate(null)
          }
          onConfirm={() =>
            void handleStatusChange(
              confirmDeactivate,
              false,
            )
          }
        />
      )}
    </main>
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
}: {
  label: string;
  value: number;
  description: string;
  icon: string;
  tone:
    | "purple"
    | "green"
    | "blue"
    | "neutral";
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
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 text-2xl font-black tracking-[-0.045em] text-white">
            {value.toLocaleString(
              "en-NG",
            )}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/25">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${iconClasses}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TABLE HEADER
============================================================ */

function TableHeader({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={`px-5 py-4 text-${align} text-[9px] font-black uppercase tracking-[0.14em] text-white/25`}
    >
      {children}
    </th>
  );
}

/* ============================================================
   TASK TABLE ROW
============================================================ */

function TaskTableRow({
  task,
  saving,
  onEdit,
  onToggle,
}: {
  task: AdminTask;
  saving: boolean;
  onEdit: () => void;
  onToggle: () => void;
}) {
  const completionPercent =
    task.max_completions &&
    task.max_completions > 0
      ? Math.min(
          100,
          (Number(
            task.completion_count,
          ) /
            task.max_completions) *
            100,
        )
      : 0;

  return (
    <tr className="group border-b border-white/[0.06] transition last:border-0 hover:bg-white/[0.025]">
      <td className="px-5 py-5">
        <div className="max-w-[330px]">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[8px] font-black text-white/30">
              #{task.id}
            </span>

            <span
              className={`rounded-full border px-2 py-1 text-[8px] font-black ${getCategoryClasses(
                task.category,
              )}`}
            >
              {formatCategory(
                task.category,
              )}
            </span>

            <span
              className={`rounded-full border px-2 py-1 text-[8px] font-black ${getTierClasses(
                task.tier,
              )}`}
            >
              {formatCategory(
                task.tier,
              )}
            </span>
          </div>

          <p className="mt-3 truncate text-sm font-black text-white/80">
            {task.title}
          </p>

          <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-white/25">
            {task.description}
          </p>
        </div>
      </td>

      <td className="px-5 py-5">
        <p className="text-xs font-black text-white/70">
          Access:{" "}
          {formatNaira(
            task.access_price,
          )}
        </p>

        <p className="mt-1 text-xs font-black text-emerald-300">
          Reward:{" "}
          {formatNaira(
            task.reward,
          )}
        </p>

        <p className="mt-1 text-[9px] font-bold text-white/20">
          Net difference:{" "}
          {formatNaira(
            Math.abs(
              Number(
                task.reward,
              ) -
                Number(
                  task.access_price,
                ),
            ),
          )}
        </p>
      </td>

      <td className="px-5 py-5">
        <p className="text-xs font-black text-white/65">
          {Number(
            task.completion_count,
          ).toLocaleString(
            "en-NG",
          )}
          {task.max_completions
            ? ` / ${task.max_completions.toLocaleString(
                "en-NG",
              )}`
            : " completed"}
        </p>

        {task.max_completions && (
          <div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{
                width: `${completionPercent}%`,
              }}
            />
          </div>
        )}

        <p className="mt-2 text-[9px] font-medium text-white/20">
          {task.claim_duration_minutes} min claim
        </p>
      </td>

      <td className="px-5 py-5">
        <div>
          <span className="rounded-full border border-violet-400/15 bg-violet-400/10 px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.08em] text-violet-300">
            {formatCategory(
              task.verification_type,
            )}
          </span>

          <p className="mt-2 text-[9px] text-white/25">
            {task.proof_required
              ? "Proof required"
              : "Proof optional"}
          </p>
        </div>
      </td>

      <td className="px-5 py-5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.08em] ${getTaskStatusClasses(
            task.is_active,
          )}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              task.is_active
                ? "bg-emerald-400"
                : "bg-white/25"
            }`}
          />

          {task.is_active
            ? "Active"
            : "Inactive"}
        </span>
      </td>

      <td className="px-5 py-5 text-right">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-[10px] font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
          >
            Edit
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onToggle}
            className={[
              "rounded-xl px-3 py-2.5 text-[10px] font-black transition disabled:cursor-not-allowed disabled:opacity-40",
              task.is_active
                ? "border border-red-400/20 bg-red-400/[0.05] text-red-300 hover:bg-red-400/10"
                : "bg-emerald-500 text-white hover:bg-emerald-400",
            ].join(" ")}
          >
            {task.is_active
              ? "Deactivate"
              : "Activate"}
          </button>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function TaskMobileCard({
  task,
  saving,
  onEdit,
  onToggle,
}: {
  task: AdminTask;
  saving: boolean;
  onEdit: () => void;
  onToggle: () => void;
}) {
  const completionPercent =
    task.max_completions &&
    task.max_completions > 0
      ? Math.min(
          100,
          (Number(
            task.completion_count,
          ) /
            task.max_completions) *
            100,
        )
      : 0;

  return (
    <article className="overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.035] shadow-[0_15px_45px_rgba(0,0,0,0.06)]">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[8px] font-black text-white/30">
                #{task.id}
              </span>

              <span
                className={`rounded-full border px-2 py-1 text-[8px] font-black ${getCategoryClasses(
                  task.category,
                )}`}
              >
                {formatCategory(
                  task.category,
                )}
              </span>
            </div>

            <h2 className="mt-3 text-base font-black leading-6 text-white/80">
              {task.title}
            </h2>

            <p className="mt-1 text-[10px] text-white/25">
              {formatCategory(
                task.tier,
              )}{" "}
              tier
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase ${getTaskStatusClasses(
              task.is_active,
            )}`}
          >
            {task.is_active
              ? "Active"
              : "Inactive"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Metric
            label="Access price"
            value={formatNaira(
              task.access_price,
            )}
          />

          <Metric
            label="Reward"
            value={formatNaira(
              task.reward,
            )}
            positive
          />
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <Metric
            label="Verification"
            value={formatCategory(
              task.verification_type,
            )}
          />

          <Metric
            label="Claim duration"
            value={`${task.claim_duration_minutes} min`}
          />
        </div>

        <div className="mt-3 rounded-2xl border border-white/[0.06] bg-black/10 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/20">
              Completions
            </p>

            <p className="text-xs font-black text-white/60">
              {task.completion_count}
              {task.max_completions
                ? ` / ${task.max_completions}`
                : ""}
            </p>
          </div>

          {task.max_completions ? (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-emerald-400"
                style={{
                  width: `${completionPercent}%`,
                }}
              />
            </div>
          ) : (
            <p className="mt-2 text-[9px] text-white/20">
              Unlimited completions
            </p>
          )}
        </div>

        <div className="mt-3 rounded-2xl border border-white/[0.06] bg-black/10 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/20">
              Proof
            </p>

            <p className="text-[10px] font-black text-white/50">
              {task.proof_required
                ? "Required"
                : "Optional"}
            </p>
          </div>

          {task.allow_repeat && (
            <div className="mt-2">
              <span className="rounded-full border border-violet-400/15 bg-violet-400/10 px-2 py-1 text-[8px] font-black text-violet-300">
                Repeatable
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="min-h-11 rounded-xl border border-white/10 bg-white/[0.035] text-[10px] font-black text-white/60 transition hover:bg-white/[0.06] hover:text-white"
          >
            Edit task
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onToggle}
            className={[
              "min-h-11 rounded-xl text-[10px] font-black transition disabled:cursor-not-allowed disabled:opacity-40",
              task.is_active
                ? "border border-red-400/20 bg-red-400/[0.05] text-red-300 hover:bg-red-400/10"
                : "bg-emerald-500 text-white hover:bg-emerald-400",
            ].join(" ")}
          >
            {task.is_active
              ? "Deactivate"
              : "Activate"}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   METRIC
============================================================ */

function Metric({
  label,
  value,
  positive = false,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-black/10 p-3">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
        {label}
      </p>

      <p
        className={`mt-1 truncate text-sm font-black ${
          positive
            ? "text-emerald-300"
            : "text-white/65"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   TASK EDITOR
============================================================ */

function TaskEditor({
  form,
  setField,
  mode,
  saving,
  onClose,
  onSave,
}: {
  form: TaskForm;
  setField: <
    K extends keyof TaskForm,
  >(
    key: K,
    value: TaskForm[K],
  ) => void;
  mode: "create" | "edit";
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/75 p-3 backdrop-blur-md sm:p-6">
      <div className="mx-auto my-2 w-full max-w-4xl overflow-hidden rounded-[30px] border border-white/10 bg-[#111514] shadow-2xl shadow-black/50 sm:my-6">
        <div className="border-b border-white/[0.07] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-400/10 text-sm font-black text-violet-300">
                {mode === "create"
                  ? "+"
                  : "✎"}
              </div>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                  Task marketplace
                </p>

                <h2 className="mt-1 text-xl font-black sm:text-2xl">
                  {mode === "create"
                    ? "Create task"
                    : "Edit task"}
                </h2>

                <p className="mt-1 text-xs leading-5 text-white/30">
                  Configure the task, pricing, verification,
                  and marketplace availability.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-sm font-black text-white/35 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
              aria-label="Close task editor"
            >
              ×
            </button>
          </div>
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-5 sm:p-6">
          <div className="space-y-7">
            <EditorSection
              title="Basic information"
              description="Define what users see in the task marketplace."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Task title"
                  value={form.title}
                  onChange={(value) =>
                    setField(
                      "title",
                      value,
                    )
                  }
                  placeholder="Follow our Telegram channel"
                />

                <Input
                  label="Category"
                  value={
                    form.category
                  }
                  onChange={(value) =>
                    setField(
                      "category",
                      value,
                    )
                  }
                  placeholder="Social"
                />

                <Input
                  label="Tier"
                  value={form.tier}
                  onChange={(value) =>
                    setField(
                      "tier",
                      value,
                    )
                  }
                  placeholder="Basic"
                />

                <Input
                  label="Task URL"
                  value={
                    form.task_url
                  }
                  onChange={(value) =>
                    setField(
                      "task_url",
                      value,
                    )
                  }
                  placeholder="https://..."
                />
              </div>

              <Textarea
                label="Description"
                value={
                  form.description
                }
                onChange={(value) =>
                  setField(
                    "description",
                    value,
                  )
                }
                placeholder="Explain what the user needs to do."
              />

              <Textarea
                label="Instructions"
                value={
                  form.instructions
                }
                onChange={(value) =>
                  setField(
                    "instructions",
                    value,
                  )
                }
                placeholder="Give users clear step-by-step instructions..."
              />
            </EditorSection>

            <EditorSection
              title="Task economics"
              description="Set access pricing and user rewards."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Access price (₦)"
                  type="number"
                  min="0"
                  value={
                    form.access_price
                  }
                  onChange={(value) =>
                    setField(
                      "access_price",
                      value,
                    )
                  }
                  placeholder="0"
                />

                <Input
                  label="User reward (₦)"
                  type="number"
                  min="0"
                  value={form.reward}
                  onChange={(value) =>
                    setField(
                      "reward",
                      value,
                    )
                  }
                  placeholder="250"
                />
              </div>

              <div className="rounded-[22px] border border-emerald-400/15 bg-emerald-400/[0.05] p-4">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-emerald-300">
                  Pricing preview
                </p>

                <div className="mt-3 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[9px] text-white/25">
                      Access price
                    </p>

                    <p className="mt-1 text-sm font-black text-white/70">
                      {formatNaira(
                        Number(
                          form.access_price,
                        ) || 0,
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[9px] text-white/25">
                      User reward
                    </p>

                    <p className="mt-1 text-sm font-black text-emerald-300">
                      {formatNaira(
                        Number(
                          form.reward,
                        ) || 0,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </EditorSection>

            <EditorSection
              title="Verification"
              description="Define how submitted tasks are verified."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Verification type"
                  value={
                    form.verification_type
                  }
                  onChange={(value) =>
                    setField(
                      "verification_type",
                      value,
                    )
                  }
                  options={[
                    {
                      value: "PROOF",
                      label: "Proof",
                    },
                    {
                      value: "LINK",
                      label: "Link",
                    },
                    {
                      value: "TELEGRAM",
                      label: "Telegram",
                    },
                    {
                      value: "WHATSAPP",
                      label: "WhatsApp",
                    },
                    {
                      value: "MANUAL",
                      label: "Manual review",
                    },
                    {
                      value: "NONE",
                      label: "No verification",
                    },
                  ]}
                />

                <Toggle
                  label="Proof required"
                  checked={
                    form.proof_required
                  }
                  onChange={(value) =>
                    setField(
                      "proof_required",
                      value,
                    )
                  }
                />
              </div>

              <Textarea
                label="Proof instructions"
                value={
                  form.proof_instructions
                }
                onChange={(value) =>
                  setField(
                    "proof_instructions",
                    value,
                  )
                }
                placeholder="Tell users exactly what proof to submit..."
              />

              <Input
                label="Verification target"
                value={
                  form.verification_target
                }
                onChange={(value) =>
                  setField(
                    "verification_target",
                    value,
                  )
                }
                placeholder="Channel username, group ID, target URL..."
              />
            </EditorSection>

            <EditorSection
              title="Availability"
              description="Control task capacity, claiming time, and repeat behavior."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Maximum completions"
                  type="number"
                  min="1"
                  value={
                    form.max_completions
                  }
                  onChange={(value) =>
                    setField(
                      "max_completions",
                      value,
                    )
                  }
                  placeholder="Leave empty for unlimited"
                />

                <Input
                  label="Claim duration (minutes)"
                  type="number"
                  min="1"
                  value={
                    form.claim_duration_minutes
                  }
                  onChange={(value) =>
                    setField(
                      "claim_duration_minutes",
                      value,
                    )
                  }
                  placeholder="60"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Toggle
                  label="Task active"
                  checked={
                    form.is_active
                  }
                  onChange={(value) =>
                    setField(
                      "is_active",
                      value,
                    )
                  }
                />

                <Toggle
                  label="Allow repeat"
                  checked={
                    form.allow_repeat
                  }
                  onChange={(value) =>
                    setField(
                      "allow_repeat",
                      value,
                    )
                  }
                />
              </div>
            </EditorSection>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.07] p-5 sm:p-6">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="min-h-11 rounded-xl border border-white/10 bg-white/[0.035] text-xs font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="min-h-11 rounded-xl bg-violet-500 text-xs font-black text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400 disabled:opacity-40"
          >
            {saving
              ? "Saving..."
              : mode === "create"
                ? "Create task"
                : "Save changes"}
          </button>
        </div>
      </div>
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
  children: React.ReactNode;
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
   INPUT
============================================================ */

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  type?: string;
  min?: string;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
        {label}
      </span>

      <input
        type={type}
        min={min}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={
          placeholder
        }
        className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-black/15 px-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
      />
    </label>
  );
}

/* ============================================================
   TEXTAREA
============================================================ */

function Textarea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
        {label}
      </span>

      <textarea
        rows={4}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={
          placeholder
        }
        className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-black/15 p-3.5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/10"
      />
    </label>
  );
}

/* ============================================================
   SELECT
============================================================ */

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  options: {
    value: string;
    label: string;
  }[];
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-black/15 px-3.5 text-sm font-medium text-white outline-none focus:border-violet-400/40"
      >
        {options.map(
          (option) => (
            <option
              key={
                option.value
              }
              value={
                option.value
              }
              className="bg-[#111514] text-white"
            >
              {option.label}
            </option>
          ),
        )}
      </select>
    </label>
  );
}

/* ============================================================
   TOGGLE
============================================================ */

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (
    value: boolean,
  ) => void;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        onChange(!checked)
      }
      className="flex min-h-12 items-center justify-between rounded-xl border border-white/10 bg-black/15 px-4 text-left transition hover:border-white/15 hover:bg-white/[0.03]"
    >
      <span className="text-xs font-black text-white/65">
        {label}
      </span>

      <span
        className={[
          "relative h-6 w-11 rounded-full transition",
          checked
            ? "bg-violet-500"
            : "bg-white/15",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition",
            checked
              ? "left-6"
              : "left-1",
          ].join(" ")}
        />
      </span>
    </button>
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
  const success =
    type === "success";

  return (
    <div
      className={[
        "mb-5 flex items-start gap-3 rounded-[22px] border p-4",
        success
          ? "border-emerald-400/20 bg-emerald-500/[0.07]"
          : "border-red-400/20 bg-red-500/[0.07]",
      ].join(" ")}
      role="alert"
    >
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black",
          success
            ? "bg-emerald-400/10 text-emerald-300"
            : "bg-red-400/10 text-red-300",
        ].join(" ")}
      >
        {success ? "✓" : "!"}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs font-black ${
            success
              ? "text-emerald-300"
              : "text-red-300"
          }`}
        >
          {success
            ? "Operation completed"
            : "Something went wrong"}
        </p>

        <p
          className={`mt-1 break-words text-[11px] leading-5 ${
            success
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-violet-400/10 text-xl font-black text-violet-300">
        T
      </div>

      <h2 className="mt-5 text-lg font-black">
        {hasFilters
          ? "No matching tasks"
          : "No tasks found"}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-white/30">
        {hasFilters
          ? "Try changing your search or filters."
          : "Create your first PayNova task to start building the marketplace."}
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-5 min-h-11 rounded-xl bg-violet-500 px-5 text-xs font-black text-white shadow-lg shadow-violet-500/15 transition hover:bg-violet-400"
      >
        Create task
      </button>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoadingState() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] p-5 sm:p-6">
      <div className="animate-pulse">
        <div className="h-4 w-48 rounded bg-white/[0.06]" />

        <div className="mt-4 space-y-2">
          {Array.from({
            length: 6,
          }).map((_, index) => (
            <div
              key={index}
              className="h-[72px] rounded-2xl bg-white/[0.04]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   CONFIRM DEACTIVATE
============================================================ */

function ConfirmDeactivateModal({
  task,
  saving,
  onClose,
  onConfirm,
}: {
  task: AdminTask;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-3 backdrop-blur-md sm:items-center sm:p-6">
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-[#111514] shadow-2xl shadow-black/50">
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-sm font-black text-red-300">
              !
            </div>

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-red-300">
                Task management
              </p>

              <h2 className="mt-1 text-xl font-black">
                Deactivate task?
              </h2>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-white/35">
            <span className="font-black text-white/70">
              {task.title}
            </span>{" "}
            will no longer be available for new users.
            Existing task records are not deleted.
          </p>

          <div className="mt-5 rounded-2xl border border-white/[0.06] bg-black/10 p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/20">
              Task ID
            </p>

            <p className="mt-1 font-mono text-xs font-black text-white/55">
              #{task.id}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="min-h-11 rounded-xl border border-white/10 bg-white/[0.035] text-xs font-black text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onConfirm}
              className="min-h-11 rounded-xl bg-red-500 text-xs font-black text-white transition hover:bg-red-400 disabled:opacity-40"
            >
              {saving
                ? "Deactivating..."
                : "Deactivate"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}