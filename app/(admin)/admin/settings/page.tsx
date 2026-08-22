"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

import {
  getAdminSystemSettings,
  updateAdminSystemSettings,
  type SystemSettings,
} from "@/lib/api";

export default function AdminSettingsPage() {
  const [settings, setSettings] =
    useState<SystemSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [siteName, setSiteName] = useState("PayNova");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportPhone, setSupportPhone] = useState("");

  const [maintenance, setMaintenance] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] =
    useState("");

  const [registrationEnabled, setRegistrationEnabled] =
    useState(true);

  const [
    emailVerificationRequired,
    setEmailVerificationRequired,
  ] = useState(false);

  const [depositAccountActive, setDepositAccountActive] =
    useState(false);

  const [depositBankName, setDepositBankName] =
    useState("");

  const [depositAccountName, setDepositAccountName] =
    useState("");

  const [depositAccountNumber, setDepositAccountNumber] =
    useState("");

  const [depositsEnabled, setDepositsEnabled] =
    useState(true);

  const [withdrawalsEnabled, setWithdrawalsEnabled] =
    useState(true);

  const [minimumWithdrawal, setMinimumWithdrawal] =
    useState("7500");

  useEffect(() => {
    void loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminSystemSettings();

      setSettings(data);

      setSiteName(data.site_name ?? "");
      setSupportEmail(data.support_email ?? "");
      setSupportPhone(data.support_phone ?? "");

      setMaintenance(data.maintenance);
      setMaintenanceMessage(
        data.maintenance_message ?? "",
      );

      setRegistrationEnabled(
        data.registration_enabled,
      );

      setEmailVerificationRequired(
        data.email_verification_required,
      );

      setDepositAccountActive(
        data.deposit_account_active,
      );

      setDepositBankName(
        data.deposit_bank_name ?? "",
      );

      setDepositAccountName(
        data.deposit_account_name ?? "",
      );

      setDepositAccountNumber(
        data.deposit_account_number ?? "",
      );

      setDepositsEnabled(
        data.deposits_enabled,
      );

      setWithdrawalsEnabled(
        data.withdrawals_enabled,
      );

      setMinimumWithdrawal(
        String(data.minimum_withdrawal ?? 7500),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load system settings.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const minimum = Number(minimumWithdrawal);

      if (!Number.isFinite(minimum) || minimum <= 0) {
        setError(
          "Minimum withdrawal must be greater than zero.",
        );
        return;
      }

      const updated =
        await updateAdminSystemSettings({
          site_name: siteName.trim(),

          support_email:
            supportEmail.trim() || null,

          support_phone:
            supportPhone.trim() || null,

          maintenance,

          maintenance_message:
            maintenanceMessage.trim() || null,

          registration_enabled:
            registrationEnabled,

          email_verification_required:
            emailVerificationRequired,

          deposit_account_active:
            depositAccountActive,

          deposit_bank_name:
            depositBankName.trim() || null,

          deposit_account_name:
            depositAccountName.trim() || null,

          deposit_account_number:
            depositAccountNumber.trim() || null,

          deposits_enabled:
            depositsEnabled,

          withdrawals_enabled:
            withdrawalsEnabled,

          minimum_withdrawal: minimum,
        });

      setSettings(updated);

      setSuccess(
        "System settings updated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save system settings.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <main className="min-h-screen bg-[#f5f9f7] text-[#102018]">
      <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header>
          <Link
            href="/admin"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl text-xs font-black text-gray-500 transition hover:text-[#16834b]"
          >
            <span aria-hidden="true">←</span>
            Admin dashboard
          </Link>

          <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#16834b] text-lg font-black text-white shadow-lg shadow-[#16834b]/20">
                  ⚙
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#16834b]">
                    Administration
                  </p>

                  <h1 className="mt-1 text-3xl font-black tracking-[-0.045em] sm:text-4xl">
                    System settings
                  </h1>
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-500">
                Manage PayNova's core application behavior,
                wallet controls, deposit account, withdrawals,
                registration, and maintenance settings.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-black ${
                  maintenance
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    maintenance
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                />

                {maintenance
                  ? "Maintenance mode"
                  : "System operational"}
              </div>
            </div>
          </div>
        </header>

        {/* =====================================================
            FEEDBACK
        ===================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm font-black text-red-800">
              Settings update failed
            </p>

            <p className="mt-1 break-words text-xs leading-5 text-red-700">
              {error}
            </p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
          >
            <p className="text-sm font-black text-emerald-800">
              Settings saved
            </p>

            <p className="mt-1 text-xs leading-5 text-emerald-700">
              {success}
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-7 space-y-6"
        >
          {/* =================================================
              GENERAL
          ================================================= */}

          <SettingsSection
            eyebrow="General"
            title="Application information"
            description="Basic information displayed throughout PayNova."
          >
            <div className="grid gap-5 md:grid-cols-2">
              <InputField
                label="Application name"
                value={siteName}
                onChange={setSiteName}
                placeholder="PayNova"
              />

              <InputField
                label="Support email"
                type="email"
                value={supportEmail}
                onChange={setSupportEmail}
                placeholder="support@example.com"
              />

              <InputField
                label="Support phone"
                value={supportPhone}
                onChange={setSupportPhone}
                placeholder="+234..."
              />
            </div>
          </SettingsSection>

          {/* =================================================
              MAINTENANCE
          ================================================= */}

          <SettingsSection
            eyebrow="System"
            title="Maintenance mode"
            description="Temporarily restrict access while maintenance or major updates are being performed."
          >
            <div className="space-y-5">
              <Toggle
                label="Enable maintenance mode"
                description="Users will be prevented from using the application while maintenance mode is active."
                checked={maintenance}
                onChange={setMaintenance}
                danger
              />

              {maintenance && (
                <TextareaField
                  label="Maintenance message"
                  value={maintenanceMessage}
                  onChange={setMaintenanceMessage}
                  placeholder="PayNova is currently undergoing maintenance. Please check back shortly."
                />
              )}
            </div>
          </SettingsSection>

          {/* =================================================
              USER MANAGEMENT
          ================================================= */}

          <SettingsSection
            eyebrow="Users"
            title="User access"
            description="Control how new and existing users interact with the platform."
          >
            <div className="divide-y divide-gray-100">
              <Toggle
                label="Allow new registrations"
                description="Allow new users to create PayNova accounts."
                checked={registrationEnabled}
                onChange={setRegistrationEnabled}
              />

              <Toggle
                label="Require email verification"
                description="Require users to verify their email address before account activation."
                checked={emailVerificationRequired}
                onChange={
                  setEmailVerificationRequired
                }
              />
            </div>
          </SettingsSection>

          {/* =================================================
              DEPOSIT ACCOUNT
          ================================================= */}

          <SettingsSection
            eyebrow="Wallet funding"
            title="Deposit account"
            description="This account is shown to users when they create a wallet deposit. New deposits automatically snapshot the currently configured account."
          >
            <div className="space-y-6">

              <div className="rounded-2xl border border-[#b9dfc9] bg-[#f1faf5] p-4 sm:p-5">
                <Toggle
                  label="Make deposit account active"
                  description="Users can see this account and use it when funding their wallet."
                  checked={depositAccountActive}
                  onChange={setDepositAccountActive}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <InputField
                  label="Bank name"
                  value={depositBankName}
                  onChange={setDepositBankName}
                  placeholder="e.g. Opay"
                />

                <InputField
                  label="Account name"
                  value={depositAccountName}
                  onChange={setDepositAccountName}
                  placeholder="PayNova Technologies"
                />

                <div className="md:col-span-2">
                  <InputField
                    label="Account number"
                    value={depositAccountNumber}
                    onChange={setDepositAccountNumber}
                    placeholder="0123456789"
                    inputMode="numeric"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                  User-facing preview
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <PreviewValue
                    label="Bank"
                    value={
                      depositBankName ||
                      "Not configured"
                    }
                  />

                  <PreviewValue
                    label="Account name"
                    value={
                      depositAccountName ||
                      "Not configured"
                    }
                  />

                  <PreviewValue
                    label="Account number"
                    value={
                      depositAccountNumber ||
                      "Not configured"
                    }
                  />
                </div>
              </div>
            </div>
          </SettingsSection>

          {/* =================================================
              WALLET
          ================================================= */}

          <SettingsSection
            eyebrow="Wallet"
            title="Wallet controls"
            description="Enable or disable funding and withdrawal operations across the platform."
          >
            <div className="divide-y divide-gray-100">
              <Toggle
                label="Enable deposits"
                description="Allow users to create new wallet deposit requests."
                checked={depositsEnabled}
                onChange={setDepositsEnabled}
              />

              <Toggle
                label="Enable withdrawals"
                description="Allow users to submit withdrawal requests."
                checked={withdrawalsEnabled}
                onChange={setWithdrawalsEnabled}
              />
            </div>
          </SettingsSection>

          {/* =================================================
              WITHDRAWALS
          ================================================= */}

          <SettingsSection
            eyebrow="Withdrawals"
            title="Withdrawal rules"
            description="Configure the minimum amount users can request."
          >
            <div className="max-w-md">
              <InputField
                label="Minimum withdrawal"
                value={minimumWithdrawal}
                onChange={setMinimumWithdrawal}
                inputMode="decimal"
                prefix="₦"
              />

              <p className="mt-2 text-xs text-gray-400">
                Current minimum:{" "}
                <span className="font-bold text-gray-600">
                  {formatNaira(
                    Number(minimumWithdrawal) || 0,
                  )}
                </span>
              </p>
            </div>
          </SettingsSection>

          {/* =================================================
              SAVE
          ================================================= */}

          <div className="sticky bottom-4 z-20">
            <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <p className="text-sm font-black text-[#102018]">
                  System configuration
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Changes take effect across the application
                  after they are saved.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-[#16834b] px-6 text-xs font-black text-white shadow-lg shadow-[#16834b]/20 transition hover:-translate-y-0.5 hover:bg-[#116d3e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving changes..."
                  : "Save settings"}

                {!saving && (
                  <span
                    className="ml-2"
                    aria-hidden="true"
                  >
                    →
                  </span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}

/* ============================================================
   SECTION
============================================================ */

function SettingsSection({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[26px] border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-5 py-5 sm:px-7 sm:py-6">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#16834b]">
          {eyebrow}
        </p>

        <h2 className="mt-2 text-lg font-black tracking-tight sm:text-xl">
          {title}
        </h2>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-gray-400">
          {description}
        </p>
      </div>

      <div className="p-5 sm:p-7">
        {children}
      </div>
    </section>
  );
}

/* ============================================================
   INPUT
============================================================ */

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  prefix?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-black text-gray-700">
        {label}
      </span>

      <div className="relative mt-2">
        {prefix && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-gray-400">
            {prefix}
          </span>
        )}

        <input
          type={type}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          inputMode={inputMode}
          className={`min-h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm font-semibold text-[#102018] outline-none transition placeholder:text-gray-300 focus:border-[#16834b] focus:bg-white focus:ring-4 focus:ring-[#16834b]/10 ${
            prefix ? "pl-9" : ""
          }`}
        />
      </div>
    </label>
  );
}

/* ============================================================
   TEXTAREA
============================================================ */

function TextareaField({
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
      <span className="text-xs font-black text-gray-700">
        {label}
      </span>

      <textarea
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        rows={4}
        className="mt-2 w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium leading-6 text-[#102018] outline-none transition placeholder:text-gray-300 focus:border-[#16834b] focus:bg-white focus:ring-4 focus:ring-[#16834b]/10"
      />
    </label>
  );
}

/* ============================================================
   TOGGLE
============================================================ */

function Toggle({
  label,
  description,
  checked,
  onChange,
  danger = false,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-1">
      <div className="min-w-0">
        <p
          className={`text-sm font-black ${
            danger && checked
              ? "text-amber-800"
              : "text-[#102018]"
          }`}
        >
          {label}
        </p>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-gray-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition ${
          checked
            ? danger
              ? "bg-amber-500"
              : "bg-[#16834b]"
            : "bg-gray-200"
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow-sm transition ${
            checked
              ? "translate-x-5"
              : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

/* ============================================================
   PREVIEW
============================================================ */

function PreviewValue({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3">
      <p className="text-[9px] font-black uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-2 break-words text-xs font-black text-[#102018]">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function SettingsSkeleton() {
  return (
    <main className="min-h-screen bg-[#f5f9f7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px] animate-pulse">
        <div className="h-4 w-32 rounded bg-gray-200" />

        <div className="mt-8 h-10 w-64 rounded-xl bg-gray-200" />

        <div className="mt-3 h-4 w-full max-w-xl rounded bg-gray-200" />

        <div className="mt-8 space-y-6">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-[26px] border border-gray-200 bg-white p-6"
            >
              <div className="h-3 w-24 rounded bg-gray-200" />

              <div className="mt-3 h-6 w-48 rounded bg-gray-200" />

              <div className="mt-2 h-3 w-80 max-w-full rounded bg-gray-200" />

              <div className="mt-7 grid gap-4 md:grid-cols-2">
                <div className="h-12 rounded-xl bg-gray-100" />
                <div className="h-12 rounded-xl bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   CURRENCY
============================================================ */

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}