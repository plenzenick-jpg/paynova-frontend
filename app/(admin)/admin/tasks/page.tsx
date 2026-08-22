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

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<AdminTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  const [categoryFilter, setCategoryFilter] =
    useState("ALL");

  const [modal, setModal] = useState<
    "create" | "edit" | null
  >(null);

  const [selectedTask, setSelectedTask] =
    useState<AdminTask | null>(null);

  const [form, setForm] = useState<TaskForm>(
    EMPTY_FORM,
  );

  const [confirmDeactivate, setConfirmDeactivate] =
    useState<AdminTask | null>(null);

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminTasks();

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

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        tasks
          .map((task) => task.category)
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
        task.category === categoryFilter;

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

  const activeCount = tasks.filter(
    (task) => task.is_active,
  ).length;

  const inactiveCount = tasks.filter(
    (task) => !task.is_active,
  ).length;

  function openCreate() {
    setSelectedTask(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setModal("create");
  }

  function openEdit(task: AdminTask) {
    setSelectedTask(task);

    setForm({
      title: task.title,
      description: task.description,
      category: task.category,
      tier: task.tier,
      access_price: String(task.access_price),
      reward: String(task.reward),
      verification_type:
        task.verification_type,
      proof_required: task.proof_required,
      proof_instructions:
        task.proof_instructions ?? "",
      verification_target:
        task.verification_target ?? "",
      task_url: task.task_url ?? "",
      instructions: task.instructions ?? "",
      is_active: task.is_active,
      max_completions:
        task.max_completions === null
          ? ""
          : String(task.max_completions),
      claim_duration_minutes: String(
        task.claim_duration_minutes,
      ),
      allow_repeat: task.allow_repeat,
    });

    setError("");
    setSuccess("");
    setModal("edit");
  }

  function updateField<K extends keyof TaskForm>(
    key: K,
    value: TaskForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSave() {
    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!form.description.trim()) {
      setError("Task description is required.");
      return;
    }

    if (!form.category.trim()) {
      setError("Task category is required.");
      return;
    }

    if (!form.tier.trim()) {
      setError("Task tier is required.");
      return;
    }

    const accessPrice = Number(
      form.access_price,
    );

    const reward = Number(form.reward);

    if (
      !Number.isFinite(accessPrice) ||
      accessPrice < 0
    ) {
      setError(
        "Access price must be zero or greater.",
      );
      return;
    }

    if (!Number.isFinite(reward) || reward <= 0) {
      setError(
        "Task reward must be greater than zero.",
      );
      return;
    }

    const claimDuration = Number(
      form.claim_duration_minutes,
    );

    if (
      !Number.isInteger(claimDuration) ||
      claimDuration <= 0
    ) {
      setError(
        "Claim duration must be greater than zero.",
      );
      return;
    }

    const maxCompletions =
      form.max_completions.trim() === ""
        ? null
        : Number(form.max_completions);

    if (
      maxCompletions !== null &&
      (!Number.isInteger(maxCompletions) ||
        maxCompletions <= 0)
    ) {
      setError(
        "Maximum completions must be a positive number.",
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (modal === "create") {
        const payload: AdminTaskCreateRequest = {
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          tier: form.tier.trim(),
          access_price: accessPrice,
          reward,
          verification_type:
            form.verification_type.trim().toUpperCase(),
          proof_required: form.proof_required,
          proof_instructions:
            form.proof_instructions.trim() || null,
          verification_target:
            form.verification_target.trim() || null,
          task_url:
            form.task_url.trim() || null,
          instructions:
            form.instructions.trim() || null,
          is_active: form.is_active,
          max_completions: maxCompletions,
          claim_duration_minutes:
            claimDuration,
          allow_repeat: form.allow_repeat,
        };

        await createAdminTask(payload);

        setSuccess("Task created successfully.");
      }

      if (
        modal === "edit" &&
        selectedTask
      ) {
        const payload: AdminTaskUpdateRequest = {
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          tier: form.tier.trim(),
          access_price: accessPrice,
          reward,
          verification_type:
            form.verification_type.trim().toUpperCase(),
          proof_required: form.proof_required,
          proof_instructions:
            form.proof_instructions.trim() || null,
          verification_target:
            form.verification_target.trim() || null,
          task_url:
            form.task_url.trim() || null,
          instructions:
            form.instructions.trim() || null,
          is_active: form.is_active,
          max_completions: maxCompletions,
          claim_duration_minutes:
            claimDuration,
          allow_repeat: form.allow_repeat,
        };

        await updateAdminTask(
          selectedTask.id,
          payload,
        );

        setSuccess("Task updated successfully.");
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

  return (
    <main className="min-h-screen bg-[#f5f8f6] text-[#102018]">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* HEADER */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#16834b]">
                PayNova administration
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                Task Management
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                Create, edit, price, activate, and
                manage every task available to
                PayNova users.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreate}
              className="min-h-12 rounded-2xl bg-[#16834b] px-5 text-xs font-black text-white shadow-lg shadow-[#16834b]/15 transition hover:bg-[#116d3e]"
            >
              + Create task
            </button>
          </div>
        </header>

        {/* FEEDBACK */}

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="text-xs font-black text-red-800">
              Something went wrong
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              {error}
            </p>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-[#b9dfc9] bg-[#eaf7f0] p-4">
            <p className="text-xs font-black text-[#116d3e]">
              {success}
            </p>
          </div>
        )}

        {/* OVERVIEW */}

        <section className="grid gap-3 sm:grid-cols-3">
          <OverviewCard
            label="Total tasks"
            value={tasks.length}
            description="All configured tasks"
          />

          <OverviewCard
            label="Active"
            value={activeCount}
            description="Currently available"
            positive
          />

          <OverviewCard
            label="Inactive"
            value={inactiveCount}
            description="Currently unavailable"
          />
        </section>

        {/* FILTERS */}

        <section className="mt-6 rounded-[24px] border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search tasks, categories, tiers..."
                className="min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#16834b] focus:bg-white focus:ring-4 focus:ring-[#16834b]/10"
              />
            </div>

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
              className="min-h-11 rounded-xl border border-gray-200 bg-gray-50 px-4 text-xs font-bold outline-none focus:border-[#16834b]"
            >
              <option value="ALL">
                All statuses
              </option>
              <option value="ACTIVE">
                Active
              </option>
              <option value="INACTIVE">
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
              className="min-h-11 rounded-xl border border-gray-200 bg-gray-50 px-4 text-xs font-bold outline-none focus:border-[#16834b]"
            >
              <option value="ALL">
                All categories
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* TASK LIST */}

        <section className="mt-5">
          {loading ? (
            <div className="rounded-[28px] border border-gray-200 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#16834b]" />

              <p className="mt-4 text-sm font-black">
                Loading tasks...
              </p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-gray-200 bg-white p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf7f0] text-lg font-black text-[#16834b]">
                T
              </div>

              <h2 className="mt-4 text-lg font-black">
                No tasks found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-gray-400">
                Try changing your filters or create
                your first PayNova task.
              </p>

              <button
                type="button"
                onClick={openCreate}
                className="mt-5 min-h-11 rounded-xl bg-[#16834b] px-5 text-xs font-black text-white"
              >
                Create task
              </button>
            </div>
          ) : (
            <>
              {/* DESKTOP */}

              <div className="hidden overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm lg:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px]">
                    <thead>
                      <tr className="border-b border-gray-100 bg-[#fbfcfb] text-left">
                        <th className="px-5 py-4 text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Task
                        </th>

                        <th className="px-5 py-4 text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Pricing
                        </th>

                        <th className="px-5 py-4 text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Completion
                        </th>

                        <th className="px-5 py-4 text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Status
                        </th>

                        <th className="px-5 py-4 text-right text-[10px] font-black uppercase tracking-[0.14em] text-gray-400">
                          Actions
                        </th>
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
      </div>

      {/* CREATE / EDIT MODAL */}

      {modal && (
        <TaskEditor
          form={form}
          setField={updateField}
          mode={modal}
          saving={saving}
          onClose={() => {
            if (!saving) {
              setModal(null);
            }
          }}
          onSave={() => void handleSave()}
        />
      )}

      {/* DEACTIVATE CONFIRMATION */}

      {confirmDeactivate && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#07150e]/50 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-600">
              Task management
            </p>

            <h2 className="mt-2 text-xl font-black">
              Deactivate task?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              <span className="font-black text-gray-700">
                {confirmDeactivate.title}
              </span>{" "}
              will no longer be available for
              new users. Existing task records are
              not deleted.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  setConfirmDeactivate(null)
                }
                className="min-h-11 rounded-xl border border-gray-200 text-xs font-black text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void handleStatusChange(
                    confirmDeactivate,
                    false,
                  )
                }
                className="min-h-11 rounded-xl bg-red-600 text-xs font-black text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving
                  ? "Deactivating..."
                  : "Deactivate"}
              </button>
            </div>
          </div>
        </div>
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
  positive = false,
}: {
  label: string;
  value: number;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-[22px] border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
        {label}
      </p>

      <p
        className={`mt-3 text-2xl font-black tracking-[-0.04em] ${
          positive
            ? "text-[#16834b]"
            : "text-[#102018]"
        }`}
      >
        {value.toLocaleString("en-NG")}
      </p>

      <p className="mt-1 text-xs text-gray-400">
        {description}
      </p>
    </div>
  );
}


/* ============================================================
   TABLE ROW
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
  const margin =
    Number(task.reward) > Number(task.access_price)
      ? Number(task.reward) -
        Number(task.access_price)
      : Number(task.access_price) -
        Number(task.reward);

  const completionPercent =
    task.max_completions &&
    task.max_completions > 0
      ? Math.min(
          100,
          (task.completion_count /
            task.max_completions) *
            100,
        )
      : 0;

  return (
    <tr className="border-b border-gray-100 last:border-0">
      <td className="px-5 py-4">
        <div className="max-w-[330px]">
          <p className="text-sm font-black">
            {task.title}
          </p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-gray-100 px-2 py-1 text-[9px] font-black text-gray-500">
              #{task.id}
            </span>

            <span className="rounded-full bg-[#eaf7f0] px-2 py-1 text-[9px] font-black text-[#16834b]">
              {task.category}
            </span>

            <span className="rounded-full bg-gray-100 px-2 py-1 text-[9px] font-black text-gray-500">
              {task.tier}
            </span>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <p className="text-xs font-black">
          Access: {formatNaira(task.access_price)}
        </p>

        <p className="mt-1 text-xs font-black text-[#16834b]">
          Reward: {formatNaira(task.reward)}
        </p>

        <p className="mt-1 text-[9px] font-bold text-gray-400">
          Difference: {formatNaira(margin)}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="text-xs font-black">
          {task.completion_count.toLocaleString(
            "en-NG",
          )}
          {task.max_completions
            ? ` / ${task.max_completions.toLocaleString(
                "en-NG",
              )}`
            : " completions"}
        </p>

        {task.max_completions && (
          <div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#16834b]"
              style={{
                width: `${completionPercent}%`,
              }}
            />
          </div>
        )}
      </td>

      <td className="px-5 py-4">
        <span
          className={`rounded-full px-2.5 py-1.5 text-[9px] font-black ${
            task.is_active
              ? "bg-[#eaf7f0] text-[#16834b]"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {task.is_active
            ? "Active"
            : "Inactive"}
        </span>
      </td>

      <td className="px-5 py-4">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-xl border border-gray-200 px-3 py-2 text-[10px] font-black text-gray-700 hover:border-[#b9dfc9] hover:text-[#16834b]"
          >
            Edit
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onToggle}
            className={`rounded-xl px-3 py-2 text-[10px] font-black ${
              task.is_active
                ? "border border-red-200 text-red-600 hover:bg-red-50"
                : "bg-[#16834b] text-white hover:bg-[#116d3e]"
            }`}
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
          (task.completion_count /
            task.max_completions) *
            100,
        )
      : 0;

  return (
    <article className="rounded-[24px] border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-gray-100 px-2 py-1 text-[9px] font-black text-gray-500">
              #{task.id}
            </span>

            <span className="rounded-full bg-[#eaf7f0] px-2 py-1 text-[9px] font-black text-[#16834b]">
              {task.category}
            </span>
          </div>

          <h2 className="mt-3 text-base font-black">
            {task.title}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            {task.tier} tier
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1.5 text-[9px] font-black ${
            task.is_active
              ? "bg-[#eaf7f0] text-[#16834b]"
              : "bg-gray-100 text-gray-500"
          }`}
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
          value={formatNaira(task.reward)}
          positive
        />
      </div>

      <div className="mt-3 rounded-xl bg-[#fbfcfb] p-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400">
            Completions
          </p>

          <p className="text-xs font-black">
            {task.completion_count}
            {task.max_completions
              ? ` / ${task.max_completions}`
              : ""}
          </p>
        </div>

        {task.max_completions && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#16834b]"
              style={{
                width: `${completionPercent}%`,
              }}
            />
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="min-h-10 rounded-xl border border-gray-200 text-[10px] font-black text-gray-700"
        >
          Edit task
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={onToggle}
          className={`min-h-10 rounded-xl text-[10px] font-black ${
            task.is_active
              ? "border border-red-200 text-red-600"
              : "bg-[#16834b] text-white"
          }`}
        >
          {task.is_active
            ? "Deactivate"
            : "Activate"}
        </button>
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
    <div className="rounded-xl bg-[#fbfcfb] p-3">
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-gray-400">
        {label}
      </p>

      <p
        className={`mt-1 text-sm font-black ${
          positive
            ? "text-[#16834b]"
            : ""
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
  setField: <K extends keyof TaskForm>(
    key: K,
    value: TaskForm[K],
  ) => void;
  mode: "create" | "edit";
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#07150e]/50 p-3 backdrop-blur-sm sm:p-6">
      <div className="mx-auto my-4 w-full max-w-3xl rounded-[30px] bg-white shadow-2xl sm:my-8">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#16834b]">
                Task management
              </p>

              <h2 className="mt-2 text-xl font-black sm:text-2xl">
                {mode === "create"
                  ? "Create task"
                  : "Edit task"}
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-400">
                Configure the task, pricing,
                verification, and availability.
              </p>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-sm font-black text-gray-500 hover:bg-gray-200"
            >
              ×
            </button>
          </div>
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-5 sm:p-6">
          <div className="space-y-6">
            {/* BASIC */}

            <EditorSection
              title="Basic information"
              description="Define what users see."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Task title"
                  value={form.title}
                  onChange={(value) =>
                    setField("title", value)
                  }
                  placeholder="Follow our Telegram channel"
                />

                <Input
                  label="Category"
                  value={form.category}
                  onChange={(value) =>
                    setField("category", value)
                  }
                  placeholder="Social"
                />

                <Input
                  label="Tier"
                  value={form.tier}
                  onChange={(value) =>
                    setField("tier", value)
                  }
                  placeholder="Basic"
                />

                <Input
                  label="Task URL"
                  value={form.task_url}
                  onChange={(value) =>
                    setField("task_url", value)
                  }
                  placeholder="https://..."
                />
              </div>

              <Textarea
                label="Description"
                value={form.description}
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
                value={form.instructions}
                onChange={(value) =>
                  setField(
                    "instructions",
                    value,
                  )
                }
                placeholder="Step-by-step instructions..."
              />
            </EditorSection>

            {/* ECONOMICS */}

            <EditorSection
              title="Task economics"
              description="Control what users pay and earn."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Access price (₦)"
                  type="number"
                  min="0"
                  value={form.access_price}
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
                    setField("reward", value)
                  }
                  placeholder="250"
                />
              </div>

              <div className="rounded-2xl bg-[#eaf7f0] p-4">
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#16834b]">
                  Pricing preview
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-gray-500">
                      Access
                    </p>

                    <p className="mt-1 text-sm font-black">
                      {formatNaira(
                        Number(
                          form.access_price,
                        ) || 0,
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Reward
                    </p>

                    <p className="mt-1 text-sm font-black text-[#16834b]">
                      {formatNaira(
                        Number(form.reward) ||
                          0,
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </EditorSection>

            {/* VERIFICATION */}

            <EditorSection
              title="Verification"
              description="Control how task submissions are verified."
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
                      label: "Manual",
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
                placeholder="Tell users what proof to submit."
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

            {/* AVAILABILITY */}

            <EditorSection
              title="Availability"
              description="Control task capacity and claiming."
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
                  checked={form.is_active}
                  onChange={(value) =>
                    setField(
                      "is_active",
                      value,
                    )
                  }
                />

                <Toggle
                  label="Allow repeat"
                  checked={form.allow_repeat}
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

        <div className="grid grid-cols-2 gap-2 border-t border-gray-100 p-5 sm:p-6">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="min-h-11 rounded-xl border border-gray-200 text-xs font-black text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="min-h-11 rounded-xl bg-[#16834b] text-xs font-black text-white hover:bg-[#116d3e] disabled:opacity-50"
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
        <h3 className="text-sm font-black">
          {title}
        </h3>

        <p className="mt-1 text-xs text-gray-400">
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
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  min?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </span>

      <input
        type={type}
        min={min}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="mt-2 min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#16834b] focus:bg-white focus:ring-4 focus:ring-[#16834b]/10"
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
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </span>

      <textarea
        rows={4}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        className="mt-2 w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#16834b] focus:bg-white focus:ring-4 focus:ring-[#16834b]/10"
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
  onChange: (value: string) => void;
  options: {
    value: string;
    label: string;
  }[];
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="mt-2 min-h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm font-medium outline-none focus:border-[#16834b]"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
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
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex min-h-11 items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 text-left transition hover:border-[#b9dfc9]"
    >
      <span className="text-xs font-black">
        {label}
      </span>

      <span
        className={`relative h-6 w-11 rounded-full transition ${
          checked
            ? "bg-[#16834b]"
            : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked
              ? "left-6"
              : "left-1"
          }`}
        />
      </span>
    </button>
  );
}


/* ============================================================
   FORMAT
============================================================ */

function formatNaira(
  value: string | number,
) {
  const amount = Number(value);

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