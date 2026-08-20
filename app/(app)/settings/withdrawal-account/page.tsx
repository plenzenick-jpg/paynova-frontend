"use client";

import { FormEvent, useEffect, useState } from "react";

import {
  createWithdrawalAccount,
  deleteWithdrawalAccount,
  getWithdrawalAccount,
  updateWithdrawalAccount,
  type WithdrawalAccount,
} from "@/lib/api";

type FormState = {
  account_name: string;
  account_number: string;
  bank_name: string;
  bank_code: string;
};

const emptyForm: FormState = {
  account_name: "",
  account_number: "",
  bank_name: "",
  bank_code: "",
};

export default function WithdrawalAccountPage() {
  const [account, setAccount] =
    useState<WithdrawalAccount | null>(null);

  const [form, setForm] =
    useState<FormState>(emptyForm);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [editing, setEditing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  useEffect(() => {
    loadAccount();
  }, []);

  async function loadAccount() {
    try {
      setLoading(true);
      setError("");

      const data =
        await getWithdrawalAccount();

      setAccount(data);

      if (data) {
        setForm({
          account_name: data.account_name,
          account_number: data.account_number,
          bank_name: data.bank_name,
          bank_code: data.bank_code ?? "",
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load withdrawal account.",
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(
    field: keyof FormState,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.account_name.trim()) {
      setError("Enter the account name.");
      return;
    }

    if (!form.account_number.trim()) {
      setError("Enter the account number.");
      return;
    }

    if (!form.bank_name.trim()) {
      setError("Enter the bank name.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        account_name:
          form.account_name.trim(),

        account_number:
          form.account_number.trim(),

        bank_name:
          form.bank_name.trim(),

        bank_code:
          form.bank_code.trim() || undefined,
      };

      let saved: WithdrawalAccount;

      if (account) {
        saved =
          await updateWithdrawalAccount(
            payload,
          );
      } else {
        saved =
          await createWithdrawalAccount(
            payload,
          );
      }

      setAccount(saved);

      setForm({
        account_name: saved.account_name,
        account_number: saved.account_number,
        bank_name: saved.bank_name,
        bank_code: saved.bank_code ?? "",
      });

      setEditing(false);

      setSuccess(
        account
          ? "Withdrawal account updated successfully."
          : "Withdrawal account added successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save withdrawal account.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed =
      window.confirm(
        "Are you sure you want to disable this withdrawal account?",
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await deleteWithdrawalAccount();

      setAccount(null);
      setForm(emptyForm);
      setEditing(false);

      setSuccess(
        "Withdrawal account disabled successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to disable withdrawal account.",
      );
    } finally {
      setDeleting(false);
    }
  }

  function cancelEdit() {
    if (account) {
      setForm({
        account_name: account.account_name,
        account_number: account.account_number,
        bank_name: account.bank_name,
        bank_code: account.bank_code ?? "",
      });
    } else {
      setForm(emptyForm);
    }

    setEditing(false);
    setError("");
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}

        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
              Settings
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.04em]">
              Withdrawal account
            </h1>

            <p className="mt-2 text-sm text-[#667085]">
              Manage the bank account where your
              approved withdrawals will be sent.
            </p>
          </div>

          <a
            href="/dashboard"
            className="inline-flex w-fit items-center rounded-xl border border-[#e4e7ec] bg-white px-4 py-2.5 text-xs font-bold text-[#344054] transition hover:border-[#635bff]/30 hover:text-[#635bff]"
          >
            ← Dashboard
          </a>
        </header>

        {/* ALERTS */}

        {error && (
          <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {success}
          </div>
        )}

        {/* LOADING */}

        {loading ? (
          <LoadingState />
        ) : account && !editing ? (
          <AccountView
            account={account}
            onEdit={() => {
              setEditing(true);
              setSuccess("");
              setError("");
            }}
            onDelete={handleDelete}
            deleting={deleting}
          />
        ) : (
          <AccountForm
            form={form}
            editing={editing}
            saving={saving}
            onChange={updateField}
            onSubmit={handleSubmit}
            onCancel={
              editing
                ? cancelEdit
                : undefined
            }
          />
        )}

        {/* SECURITY INFORMATION */}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <InfoCard
            title="Protected"
            description="Your banking details are connected to your PayNova account."
          />

          <InfoCard
            title="Verification"
            description="New or changed banking details may require verification before withdrawal."
          />

          <InfoCard
            title="One account"
            description="You can maintain one active withdrawal account at a time."
          />
        </div>
      </div>
    </main>
  );
}

function LoadingState() {
  return (
    <div className="rounded-[28px] border border-[#eaecf0] bg-white p-8">
      <div className="animate-pulse space-y-5">
        <div className="h-4 w-32 rounded bg-[#eaecf0]" />
        <div className="h-8 w-64 rounded bg-[#eaecf0]" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-20 rounded-2xl bg-[#f2f4f7]" />
          <div className="h-20 rounded-2xl bg-[#f2f4f7]" />
          <div className="h-20 rounded-2xl bg-[#f2f4f7]" />
          <div className="h-20 rounded-2xl bg-[#f2f4f7]" />
        </div>
      </div>
    </div>
  );
}

function AccountView({
  account,
  onEdit,
  onDelete,
  deleting,
}: {
  account: WithdrawalAccount;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-[#eaecf0] bg-white shadow-[0_20px_60px_rgba(16,24,40,0.06)]">
      <div className="bg-[#080b16] px-6 py-7 text-white sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/40">
              Active withdrawal account
            </p>

            <h2 className="mt-3 text-2xl font-black">
              {account.bank_name}
            </h2>

            <p className="mt-1 text-sm text-white/50">
              {account.account_name}
            </p>
          </div>

          <StatusBadge
            verified={account.is_verified}
            active={account.is_active}
          />
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <DetailCard
            label="Account name"
            value={account.account_name}
          />

          <DetailCard
            label="Account number"
            value={maskAccountNumber(
              account.account_number,
            )}
          />

          <DetailCard
            label="Bank"
            value={account.bank_name}
          />

          <DetailCard
            label="Bank code"
            value={
              account.bank_code ||
              "Not provided"
            }
          />
        </div>

        {!account.is_verified && (
          <div className="mt-5 rounded-2xl border border-amber-100 bg-amber-50 p-4">
            <p className="text-xs font-black text-amber-800">
              Verification pending
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-700">
              Your withdrawal account has not
              been verified yet. You may need to
              wait for verification before making
              a withdrawal.
            </p>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-[#080b16] text-sm font-black text-white transition hover:bg-[#171b2b]"
          >
            Edit account
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="flex h-12 items-center justify-center rounded-xl border border-red-100 px-6 text-sm font-black text-red-600 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
          >
            {deleting
              ? "Disabling..."
              : "Disable account"}
          </button>
        </div>
      </div>
    </section>
  );
}

function AccountForm({
  form,
  editing,
  saving,
  onChange,
  onSubmit,
  onCancel,
}: {
  form: FormState;
  editing: boolean;
  saving: boolean;
  onChange: (
    field: keyof FormState,
    value: string,
  ) => void;
  onSubmit: (
    event: FormEvent<HTMLFormElement>,
  ) => void;
  onCancel?: () => void;
}) {
  return (
    <section className="rounded-[28px] border border-[#eaecf0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.06)] sm:p-8">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635bff]">
          {editing
            ? "Update account"
            : "Add account"}
        </p>

        <h2 className="mt-3 text-2xl font-black tracking-[-0.03em]">
          {editing
            ? "Update your bank details"
            : "Where should we send your money?"}
        </h2>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[#667085]">
          Enter the bank account you want to use
          for PayNova withdrawals. Make sure the
          details are correct before saving.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-8 space-y-5"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Account name"
            value={form.account_name}
            placeholder="e.g. John Doe"
            onChange={(value) =>
              onChange(
                "account_name",
                value,
              )
            }
          />

          <Input
            label="Account number"
            value={form.account_number}
            placeholder="Enter account number"
            inputMode="numeric"
            onChange={(value) =>
              onChange(
                "account_number",
                value,
              )
            }
          />

          <Input
            label="Bank name"
            value={form.bank_name}
            placeholder="e.g. Access Bank"
            onChange={(value) =>
              onChange(
                "bank_name",
                value,
              )
            }
          />

          <Input
            label="Bank code"
            value={form.bank_code}
            placeholder="Optional"
            onChange={(value) =>
              onChange(
                "bank_code",
                value,
              )
            }
          />
        </div>

        <div className="rounded-2xl bg-[#f7f8fc] p-4">
          <p className="text-xs font-black text-[#344054]">
            Before you continue
          </p>

          <p className="mt-1 text-xs leading-5 text-[#667085]">
            Ensure the account name and number
            match the bank account you control.
            Changing these details will require
            the account to be verified again.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <button
            type="submit"
            disabled={saving}
            className="flex h-13 flex-1 items-center justify-center rounded-xl bg-[#080b16] px-6 py-3.5 text-sm font-black text-white transition hover:bg-[#171b2b] disabled:cursor-wait disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : editing
                ? "Save changes"
                : "Add withdrawal account"}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="flex h-13 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white px-6 py-3.5 text-sm font-black text-[#344054] transition hover:bg-[#f9fafb] disabled:opacity-60"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

function Input({
  label,
  value,
  placeholder,
  inputMode,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  inputMode?: "numeric" | "text";
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-black text-[#344054]">
        {label}
      </span>

      <input
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="mt-2 h-14 w-full rounded-2xl border border-[#e4e7ec] bg-[#fbfcfe] px-4 text-sm font-semibold text-[#101828] outline-none transition placeholder:text-[#98a2b3] focus:border-[#635bff] focus:bg-white focus:ring-4 focus:ring-[#635bff]/10"
      />
    </label>
  );
}

function DetailCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-[#fafbfc] p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
        {label}
      </p>

      <p className="mt-2 truncate text-sm font-black text-[#101828]">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({
  verified,
  active,
}: {
  verified: boolean;
  active: boolean;
}) {
  if (!active) {
    return (
      <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white/60">
        Disabled
      </span>
    );
  }

  if (verified) {
    return (
      <span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
        ✓ Verified
      </span>
    );
  }

  return (
    <span className="rounded-full bg-amber-400/15 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
      Pending verification
    </span>
  );
}

function InfoCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-white p-5">
      <p className="text-xs font-black text-[#101828]">
        {title}
      </p>

      <p className="mt-2 text-xs leading-5 text-[#667085]">
        {description}
      </p>
    </div>
  );
}

function maskAccountNumber(
  accountNumber: string,
): string {
  if (accountNumber.length <= 4) {
    return "*".repeat(
      accountNumber.length,
    );
  }

  return (
    "*".repeat(
      accountNumber.length - 4,
    ) + accountNumber.slice(-4)
  );
}