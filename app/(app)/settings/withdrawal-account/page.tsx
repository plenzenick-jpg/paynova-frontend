"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useState,
} from "react";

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

function normalizeAccountNumber(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

function normalizeBankCode(value: string): string {
  return value.replace(/\D/g, "").slice(0, 20);
}

function getAccountForm(account: WithdrawalAccount): FormState {
  return {
    account_name: account.account_name ?? "",
    account_number: account.account_number ?? "",
    bank_name: account.bank_name ?? "",
    bank_code: account.bank_code ?? "",
  };
}

function maskAccountNumber(accountNumber: string): string {
  if (!accountNumber) {
    return "Not provided";
  }

  if (accountNumber.length <= 4) {
    return "*".repeat(accountNumber.length);
  }

  return `•••• •••• ${accountNumber.slice(-4)}`;
}

function validateForm(form: FormState): string | null {
  const accountName = form.account_name.trim();
  const accountNumber = form.account_number.trim();
  const bankName = form.bank_name.trim();
  const bankCode = form.bank_code.trim();

  if (!accountName) {
    return "Enter the name registered on the bank account.";
  }

  if (accountName.length < 3) {
    return "Enter the full name registered on the bank account.";
  }

  if (!accountNumber) {
    return "Enter your 10-digit account number.";
  }

  if (!/^\d+$/.test(accountNumber)) {
    return "Account number can only contain numbers.";
  }

  if (accountNumber.length !== 10) {
    return "Nigerian bank account numbers should contain 10 digits.";
  }

  if (!bankName) {
    return "Enter your bank name.";
  }

  if (bankCode && !/^\d+$/.test(bankCode)) {
    return "Bank code can only contain numbers.";
  }

  return null;
}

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

  const [showDeleteConfirm, setShowDeleteConfirm] =
    useState(false);

  const [showAccountNumber, setShowAccountNumber] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  useEffect(() => {
    void loadAccount();
  }, []);

  async function loadAccount() {
    try {
      setLoading(true);
      setError("");

      const data = await getWithdrawalAccount();

      setAccount(data);

      if (data) {
        setForm(getAccountForm(data));
      } else {
        setForm(emptyForm);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your withdrawal account.",
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(
    field: keyof FormState,
    value: string,
  ) {
    let nextValue = value;

    if (field === "account_number") {
      nextValue = normalizeAccountNumber(value);
    }

    if (field === "bank_code") {
      nextValue = normalizeBankCode(value);
    }

    setForm((current) => ({
      ...current,
      [field]: nextValue,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError("");
    setSuccess("");

    const validationError = validateForm(form);

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);

      const payload = {
        account_name: form.account_name.trim(),
        account_number: form.account_number.trim(),
        bank_name: form.bank_name.trim(),
        bank_code:
          form.bank_code.trim() || undefined,
      };

      let saved: WithdrawalAccount;

      if (account) {
        saved = await updateWithdrawalAccount(payload);
      } else {
        saved = await createWithdrawalAccount(payload);
      }

      setAccount(saved);
      setForm(getAccountForm(saved));
      setEditing(false);
      setShowAccountNumber(false);

      setSuccess(
        account
          ? "Your withdrawal account has been updated successfully."
          : "Your withdrawal account has been added successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your withdrawal account.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (deleting) {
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
      setShowDeleteConfirm(false);
      setShowAccountNumber(false);

      setSuccess(
        "Your withdrawal account has been disabled successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to disable your withdrawal account.",
      );
    } finally {
      setDeleting(false);
    }
  }

  function beginEditing() {
    if (!account) {
      return;
    }

    setForm(getAccountForm(account));
    setEditing(true);
    setShowDeleteConfirm(false);
    setShowAccountNumber(false);
    setError("");
    setSuccess("");
  }

  function cancelEdit() {
    setForm(
      account
        ? getAccountForm(account)
        : emptyForm,
    );

    setEditing(false);
    setShowAccountNumber(false);
    setError("");
    setSuccess("");
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 text-[#101828] sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                  Settings
                </p>
              </div>

              <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] text-[#101828] sm:text-4xl">
                Withdrawal account
              </h1>

              <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-[#667085]">
                Manage the bank account where your approved
                PayNova withdrawals will be sent.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-[#e4e7ec] bg-white px-4 py-3 text-xs font-black text-[#344054] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:text-[#635BFF] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#635BFF]/10"
            >
              <span aria-hidden="true" className="text-base">
                ←
              </span>
              Dashboard
            </Link>
          </div>
        </header>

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

        {loading ? (
          <LoadingState />
        ) : account && !editing ? (
          <AccountView
            account={account}
            showAccountNumber={showAccountNumber}
            onToggleAccountNumber={() =>
              setShowAccountNumber((value) => !value)
            }
            onEdit={beginEditing}
            onDelete={() => {
              setShowDeleteConfirm(true);
              setError("");
              setSuccess("");
            }}
            deleting={deleting}
          />
        ) : (
          <AccountForm
            form={form}
            editing={editing}
            saving={saving}
            onChange={updateField}
            onSubmit={handleSubmit}
            onCancel={editing ? cancelEdit : undefined}
          />
        )}

        {showDeleteConfirm && account && (
          <DeleteConfirmation
            account={account}
            deleting={deleting}
            onCancel={() => setShowDeleteConfirm(false)}
            onConfirm={handleDelete}
          />
        )}

        {!loading && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <InfoCard
              icon="✓"
              title="Protected"
              description="Your bank details are securely linked to your PayNova account."
            />

            <InfoCard
              icon="◆"
              title="Verification"
              description="New or changed bank details may need verification before withdrawals can be processed."
            />

            <InfoCard
              icon="01"
              title="One active account"
              description="Only one withdrawal account can be active on your PayNova profile at a time."
            />
          </div>
        )}
      </div>
    </main>
  );
}

function Alert({
  type,
  message,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  onClose: () => void;
}) {
  const isError = type === "error";

  return (
    <div
      role="alert"
      className={[
        "mb-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-sm",
        isError
          ? "border-red-100 bg-red-50 text-red-700"
          : "border-emerald-100 bg-emerald-50 text-emerald-700",
      ].join(" ")}
    >
      <div
        className={[
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black",
          isError
            ? "bg-red-100 text-red-600"
            : "bg-emerald-100 text-emerald-600",
        ].join(" ")}
      >
        {isError ? "!" : "✓"}
      </div>

      <p className="flex-1 text-sm font-bold leading-6">
        {message}
      </p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="rounded-lg p-1 text-current/50 transition hover:bg-black/5 hover:text-current"
      >
        ×
      </button>
    </div>
  );
}

function LoadingState() {
  return (
    <section
      aria-label="Loading withdrawal account"
      className="overflow-hidden rounded-[28px] border border-[#eaecf0] bg-white shadow-[0_20px_60px_rgba(16,24,40,0.06)]"
    >
      <div className="animate-pulse">
        <div className="bg-[#080b16] px-6 py-8 sm:px-8">
          <div className="h-3 w-36 rounded-full bg-white/10" />
          <div className="mt-4 h-8 w-64 rounded-lg bg-white/10" />
          <div className="mt-3 h-4 w-40 rounded-lg bg-white/10" />
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-24 rounded-2xl bg-[#f2f4f7]" />
            <div className="h-24 rounded-2xl bg-[#f2f4f7]" />
            <div className="h-24 rounded-2xl bg-[#f2f4f7]" />
            <div className="h-24 rounded-2xl bg-[#f2f4f7]" />
          </div>

          <div className="mt-7 h-12 rounded-xl bg-[#f2f4f7]" />
        </div>
      </div>
    </section>
  );
}

function AccountView({
  account,
  showAccountNumber,
  onToggleAccountNumber,
  onEdit,
  onDelete,
  deleting,
}: {
  account: WithdrawalAccount;
  showAccountNumber: boolean;
  onToggleAccountNumber: () => void;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-[#eaecf0] bg-white shadow-[0_20px_60px_rgba(16,24,40,0.07)]">
      <div className="relative overflow-hidden bg-[#080b16] px-6 py-8 text-white sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#635BFF]/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={[
                  "h-2 w-2 rounded-full",
                  account.is_active
                    ? "bg-emerald-400"
                    : "bg-white/40",
                ].join(" ")}
              />

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/45">
                {account.is_active
                  ? "Active withdrawal account"
                  : "Disabled withdrawal account"}
              </p>
            </div>

            <h2 className="mt-4 text-2xl font-black tracking-[-0.03em] sm:text-3xl">
              {account.bank_name}
            </h2>

            <p className="mt-2 text-sm font-medium text-white/50">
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
        <div className="mb-5">
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#98A2B3]">
            Account details
          </p>

          <p className="mt-1 text-sm font-medium text-[#667085]">
            Review your withdrawal destination before requesting a withdrawal.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <DetailCard
            label="Account name"
            value={account.account_name}
          />

          <div className="group rounded-2xl border border-[#eaecf0] bg-[#fafbfc] p-4 transition duration-200 hover:border-[#d0d5dd] hover:bg-white">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
                Account number
              </p>

              <span className="text-[10px] font-black text-[#98a2b3]">
                Protected
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="truncate text-sm font-black tracking-[0.05em] text-[#101828]">
                {showAccountNumber
                  ? account.account_number
                  : maskAccountNumber(account.account_number)}
              </p>

              <button
                type="button"
                onClick={onToggleAccountNumber}
                aria-label={
                  showAccountNumber
                    ? "Hide account number"
                    : "Show account number"
                }
                className="shrink-0 rounded-lg px-2 py-1 text-[10px] font-black text-[#635BFF] transition hover:bg-[#f4f3ff]"
              >
                {showAccountNumber ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <DetailCard
            label="Bank"
            value={account.bank_name}
          />

          <DetailCard
            label="Bank code"
            value={account.bank_code || "Not provided"}
          />
        </div>

        {!account.is_verified && account.is_active && (
          <div className="mt-5 flex gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xs font-black text-amber-700">
              !
            </div>

            <div>
              <p className="text-xs font-black text-amber-900">
                Verification pending
              </p>

              <p className="mt-1 text-xs font-medium leading-5 text-amber-700">
                Your withdrawal account has not been verified yet.
                Withdrawals may remain unavailable until verification is complete.
              </p>
            </div>
          </div>
        )}

        {account.is_verified && account.is_active && (
          <div className="mt-5 flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-700">
              ✓
            </div>

            <div>
              <p className="text-xs font-black text-emerald-900">
                Account verified
              </p>

              <p className="mt-1 text-xs font-medium leading-5 text-emerald-700">
                This account is verified and ready to receive eligible PayNova withdrawals.
              </p>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 border-t border-[#f2f4f7] pt-6 sm:flex-row">
          <button
            type="button"
            onClick={onEdit}
            disabled={deleting}
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-[#080b16] px-6 text-sm font-black text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#171b2b] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#080b16]/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit account
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="flex h-12 items-center justify-center rounded-xl border border-red-100 bg-white px-6 text-sm font-black text-red-600 transition duration-200 hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Disable account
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
    <section className="overflow-hidden rounded-[28px] border border-[#eaecf0] bg-white shadow-[0_20px_60px_rgba(16,24,40,0.06)]">
      <div className="relative overflow-hidden bg-[#080b16] px-6 py-8 text-white sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-[#635BFF]/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#8b83ff]" />

            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/50">
              {editing ? "Update account" : "Add withdrawal account"}
            </p>
          </div>

          <h2 className="mt-4 text-2xl font-black tracking-[-0.035em] sm:text-3xl">
            {editing
              ? "Update your bank details"
              : "Where should we send your money?"}
          </h2>

          <p className="mt-2 text-sm font-medium leading-6 text-white/50">
            {editing
              ? "Update your banking details carefully. Changes may require verification again."
              : "Add the Nigerian bank account you want to use for PayNova withdrawals."}
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <form
          onSubmit={onSubmit}
          noValidate
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              id="account_name"
              label="Account name"
              value={form.account_name}
              placeholder="e.g. John Doe"
              autoComplete="name"
              onChange={(value) =>
                onChange("account_name", value)
              }
            />

            <Input
              id="account_number"
              label="Account number"
              value={form.account_number}
              placeholder="Enter 10-digit account number"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              hint={`${form.account_number.length}/10 digits`}
              onChange={(value) =>
                onChange("account_number", value)
              }
            />

            <Input
              id="bank_name"
              label="Bank name"
              value={form.bank_name}
              placeholder="e.g. Access Bank"
              autoComplete="organization"
              onChange={(value) =>
                onChange("bank_name", value)
              }
            />

            <Input
              id="bank_code"
              label="Bank code"
              value={form.bank_code}
              placeholder="Optional"
              inputMode="numeric"
              autoComplete="off"
              maxLength={20}
              hint="Only enter this if required"
              onChange={(value) =>
                onChange("bank_code", value)
              }
            />
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#e8e7ff] bg-[#f8f7ff]">
            <div className="flex gap-3 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#635BFF]/10 text-sm font-black text-[#635BFF]">
                ✓
              </div>

              <div>
                <p className="text-xs font-black text-[#344054]">
                  Check your details before saving
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-[#667085]">
                  Make sure the account name and number belong to you.
                  Incorrect banking details can delay your withdrawal.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#f2f4f7] pt-6 sm:flex-row">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={saving}
                className="flex h-12 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white px-6 text-sm font-black text-[#344054] transition hover:bg-[#f9fafb] focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-32"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#080b16] px-6 text-sm font-black text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#171b2b] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#080b16]/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              )}

              {saving
                ? editing
                  ? "Saving changes..."
                  : "Adding account..."
                : editing
                  ? "Save changes"
                  : "Add withdrawal account"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Input({
  id,
  label,
  value,
  placeholder,
  inputMode,
  autoComplete,
  maxLength,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  inputMode?: "numeric" | "text";
  autoComplete?: string;
  maxLength?: number;
  hint?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center justify-between gap-3"
      >
        <span className="text-xs font-black text-[#344054]">
          {label}
        </span>

        {hint && (
          <span className="text-[10px] font-bold text-[#98A2B3]">
            {hint}
          </span>
        )}
      </label>

      <input
        id={id}
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="mt-2 h-14 w-full rounded-2xl border border-[#e4e7ec] bg-[#fbfcfe] px-4 text-sm font-semibold text-[#101828] outline-none transition duration-200 placeholder:text-[#98a2b3] hover:border-[#d0d5dd] focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
      />
    </div>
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
    <div className="group rounded-2xl border border-[#eaecf0] bg-[#fafbfc] p-4 transition duration-200 hover:border-[#d0d5dd] hover:bg-white">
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
      <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white/60">
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
        Disabled
      </span>
    );
  }

  if (verified) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/20">
          ✓
        </span>
        Verified
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
      Pending verification
    </span>
  );
}

function DeleteConfirmation({
  account,
  deleting,
  onCancel,
  onConfirm,
}: {
  account: WithdrawalAccount;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b16]/60 p-4 backdrop-blur-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="disable-withdrawal-account-title"
        className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/60 bg-white shadow-[0_30px_100px_rgba(16,24,40,0.25)]"
      >
        <div className="p-6 sm:p-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-lg font-black text-red-600">
            !
          </div>

          <h2
            id="disable-withdrawal-account-title"
            className="mt-5 text-xl font-black tracking-[-0.025em] text-[#101828]"
          >
            Disable withdrawal account?
          </h2>

          <p className="mt-2 text-sm font-medium leading-6 text-[#667085]">
            This will stop this account from being used for future withdrawals.
            You can add another withdrawal account later.
          </p>

          <div className="mt-5 rounded-2xl border border-[#eaecf0] bg-[#fafbfc] p-4">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#98a2b3]">
              Current account
            </p>

            <p className="mt-2 text-sm font-black text-[#101828]">
              {account.bank_name}
            </p>

            <p className="mt-1 text-xs font-medium text-[#667085]">
              {account.account_name} ·{" "}
              {maskAccountNumber(account.account_number)}
            </p>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="flex h-12 flex-1 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white px-5 text-sm font-black text-[#344054] transition hover:bg-[#f9fafb] disabled:opacity-50"
            >
              Keep account
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-black text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
              )}

              {deleting
                ? "Disabling..."
                : "Disable account"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#d0d5dd] hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4f3ff] text-[10px] font-black text-[#635BFF]">
          {icon}
        </div>

        <div>
          <p className="text-xs font-black text-[#101828]">
            {title}
          </p>

          <p className="mt-2 text-xs font-medium leading-5 text-[#667085]">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}