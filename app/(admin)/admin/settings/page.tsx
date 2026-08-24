"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getAdminSystemSettings,
  updateAdminSystemSettings,
  type SystemSettings,
} from "@/lib/api";

/* ============================================================
   TYPES
============================================================ */

type SettingTone = "neutral" | "green" | "amber" | "red";

type ToggleProps = {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  tone?: SettingTone;
};

/* ============================================================
   PAGE
============================================================ */

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* GENERAL */

  const [siteName, setSiteName] = useState("PayNova");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportPhone, setSupportPhone] = useState("");

  /* SYSTEM */

  const [maintenance, setMaintenance] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState("");

  /* USERS */

  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [emailVerificationRequired, setEmailVerificationRequired] =
    useState(false);

  /* DEPOSIT ACCOUNT */

  const [depositAccountActive, setDepositAccountActive] = useState(false);
  const [depositBankName, setDepositBankName] = useState("");
  const [depositAccountName, setDepositAccountName] = useState("");
  const [depositAccountNumber, setDepositAccountNumber] = useState("");

  /* WALLET */

  const [depositsEnabled, setDepositsEnabled] = useState(true);
  const [withdrawalsEnabled, setWithdrawalsEnabled] = useState(true);
  const [minimumWithdrawal, setMinimumWithdrawal] = useState("7500");

  /* ============================================================
     LOAD
  ============================================================ */

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminSystemSettings();

      setSettings(data);

      setSiteName(data.site_name ?? "PayNova");
      setSupportEmail(data.support_email ?? "");
      setSupportPhone(data.support_phone ?? "");

      setMaintenance(data.maintenance);
      setMaintenanceMessage(data.maintenance_message ?? "");

      setRegistrationEnabled(data.registration_enabled);
      setEmailVerificationRequired(data.email_verification_required);

      setDepositAccountActive(data.deposit_account_active);
      setDepositBankName(data.deposit_bank_name ?? "");
      setDepositAccountName(data.deposit_account_name ?? "");
      setDepositAccountNumber(data.deposit_account_number ?? "");

      setDepositsEnabled(data.deposits_enabled);
      setWithdrawalsEnabled(data.withdrawals_enabled);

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

  useEffect(() => {
    void loadSettings();
  }, []);

  /* ============================================================
     SAVE
  ============================================================ */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const minimum = Number(minimumWithdrawal);

    if (!siteName.trim()) {
      setError("Application name is required.");
      return;
    }

    if (!Number.isFinite(minimum) || minimum <= 0) {
      setError("Minimum withdrawal must be greater than zero.");
      return;
    }

    if (
      depositAccountActive &&
      (!depositBankName.trim() ||
        !depositAccountName.trim() ||
        !depositAccountNumber.trim())
    ) {
      setError(
        "Complete the deposit account details before activating the deposit account.",
      );
      return;
    }

    if (depositsEnabled && !depositAccountActive) {
      setError(
        "Deposits are enabled, but the deposit account is inactive. Activate the account or disable deposits.",
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updated = await updateAdminSystemSettings({
        site_name: siteName.trim(),

        support_email: supportEmail.trim() || null,
        support_phone: supportPhone.trim() || null,

        maintenance,

        maintenance_message:
          maintenanceMessage.trim() || null,

        registration_enabled: registrationEnabled,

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

        deposits_enabled: depositsEnabled,
        withdrawals_enabled: withdrawalsEnabled,

        minimum_withdrawal: minimum,
      });

      setSettings(updated);

      setSuccess("Your PayNova configuration has been updated.");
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

  /* ============================================================
     STATUS
  ============================================================ */

  const systemStatus = useMemo(() => {
    if (maintenance) {
      return {
        label: "Maintenance",
        description: "User activity is restricted",
        tone: "amber" as SettingTone,
      };
    }

    return {
      label: "Operational",
      description: "All systems available",
      tone: "green" as SettingTone,
    };
  }, [maintenance]);

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return <SettingsSkeleton />;
  }

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#070908] text-white">
      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-32 h-[460px] w-[460px] rounded-full bg-violet-600/[0.09] blur-[150px]" />

        <div className="absolute right-[-180px] top-[20%] h-[440px] w-[440px] rounded-full bg-blue-500/[0.045] blur-[150px]" />

        <div className="absolute bottom-[-180px] left-[35%] h-[420px] w-[420px] rounded-full bg-emerald-500/[0.035] blur-[150px]" />

        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1380px] px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* ======================================================
            TOP HEADER
        ====================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-violet-400/20 bg-violet-500/10 text-lg shadow-lg shadow-violet-500/10">
                  ⚙
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.22em] text-violet-300">
                    Administration
                  </p>

                  <p className="mt-0.5 text-[10px] font-bold text-white/25">
                    PayNova control center
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    label="System settings"
                    tone="violet"
                  />

                  <StatusPill
                    label={systemStatus.label}
                    tone={maintenance ? "amber" : "green"}
                  />
                </div>

                <h1 className="mt-4 text-[2.1rem] font-black tracking-[-0.055em] text-white sm:text-5xl">
                  Settings
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Manage the core configuration of PayNova, including
                  user access, wallet operations, deposits, withdrawals,
                  support information, and maintenance controls.
                </p>
              </div>
            </div>

            <div className="flex w-full gap-2 lg:w-auto">
              <Link
                href="/admin"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/50 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white sm:flex-none"
              >
                Dashboard
              </Link>

              <Link
                href="/admin/support"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/[0.07] px-4 text-xs font-black text-violet-200 transition hover:border-violet-400/30 hover:bg-violet-500/10 sm:flex-none"
              >
                Support
              </Link>
            </div>
          </div>
        </header>

        {/* ======================================================
            SYSTEM OVERVIEW
        ====================================================== */}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20">
                Live configuration
              </p>

              <p className="mt-1 text-xs font-bold text-white/40">
                Current platform state
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatusCard
              label="System"
              value={maintenance ? "Maintenance" : "Operational"}
              description={systemStatus.description}
              tone={maintenance ? "amber" : "green"}
            />

            <StatusCard
              label="Registration"
              value={registrationEnabled ? "Enabled" : "Disabled"}
              description="New account creation"
              tone={registrationEnabled ? "green" : "neutral"}
            />

            <StatusCard
              label="Deposits"
              value={depositsEnabled ? "Enabled" : "Disabled"}
              description="Wallet funding requests"
              tone={depositsEnabled ? "green" : "neutral"}
            />

            <StatusCard
              label="Withdrawals"
              value={withdrawalsEnabled ? "Enabled" : "Disabled"}
              description="Payout requests"
              tone={withdrawalsEnabled ? "green" : "neutral"}
            />
          </div>
        </section>

        {/* ======================================================
            FEEDBACK
        ====================================================== */}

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

        {/* ======================================================
            SETTINGS
        ====================================================== */}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* GENERAL */}

          <SettingsSection
            icon="◈"
            eyebrow="General"
            title="Application identity"
            description="The basic information users associate with your PayNova platform."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="Application name"
                value={siteName}
                onChange={setSiteName}
                placeholder="PayNova"
                disabled={saving}
              />

              <InputField
                label="Support email"
                type="email"
                value={supportEmail}
                onChange={setSupportEmail}
                placeholder="support@paynova.com"
                disabled={saving}
              />

              <InputField
                label="Support phone"
                value={supportPhone}
                onChange={setSupportPhone}
                placeholder="+234..."
                disabled={saving}
              />
            </div>
          </SettingsSection>

          {/* MAINTENANCE */}

          <SettingsSection
            icon="◉"
            eyebrow="System"
            title="Platform availability"
            description="Control whether PayNova is available for normal user activity."
          >
            <div className="space-y-5">
              <div
                className={[
                  "rounded-[22px] border p-4 transition sm:p-5",
                  maintenance
                    ? "border-amber-400/20 bg-amber-500/[0.06]"
                    : "border-white/10 bg-white/[0.015]",
                ].join(" ")}
              >
                <Toggle
                  label="Maintenance mode"
                  description="Temporarily restrict normal platform activity while maintenance is being performed."
                  checked={maintenance}
                  onChange={setMaintenance}
                  tone="amber"
                />
              </div>

              {maintenance && (
                <div className="rounded-[22px] border border-amber-400/15 bg-amber-500/[0.035] p-4 sm:p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-sm font-black text-amber-300">
                      !
                    </div>

                    <div>
                      <p className="text-xs font-black text-amber-200/80">
                        Maintenance notice
                      </p>

                      <p className="mt-0.5 text-[10px] text-amber-100/30">
                        This message can be shown to affected users.
                      </p>
                    </div>
                  </div>

                  <TextareaField
                    label="Maintenance message"
                    value={maintenanceMessage}
                    onChange={setMaintenanceMessage}
                    placeholder="PayNova is currently undergoing maintenance. Please check back shortly."
                    disabled={saving}
                  />
                </div>
              )}
            </div>
          </SettingsSection>

          {/* USERS */}

          <SettingsSection
            icon="◎"
            eyebrow="Users"
            title="Access & verification"
            description="Define how new users enter and activate the platform."
          >
            <div className="divide-y divide-white/[0.07]">
              <Toggle
                label="Allow new registrations"
                description="Allow visitors to create new PayNova accounts."
                checked={registrationEnabled}
                onChange={setRegistrationEnabled}
                tone="green"
              />

              <Toggle
                label="Require email verification"
                description="Require users to verify their email before their account becomes fully active."
                checked={emailVerificationRequired}
                onChange={setEmailVerificationRequired}
                tone="green"
              />
            </div>
          </SettingsSection>

          {/* DEPOSIT ACCOUNT */}

          <SettingsSection
            icon="₦"
            eyebrow="Wallet funding"
            title="Deposit account"
            description="Configure the bank account users receive when funding their PayNova wallets."
          >
            <div className="space-y-5">
              <div
                className={[
                  "rounded-[22px] border p-4 transition sm:p-5",
                  depositAccountActive
                    ? "border-emerald-400/20 bg-emerald-500/[0.055]"
                    : "border-white/10 bg-white/[0.015]",
                ].join(" ")}
              >
                <Toggle
                  label="Deposit account active"
                  description="Allow users to view and use this account when making wallet deposits."
                  checked={depositAccountActive}
                  onChange={setDepositAccountActive}
                  tone="green"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <InputField
                  label="Bank name"
                  value={depositBankName}
                  onChange={setDepositBankName}
                  placeholder="e.g. Opay"
                  disabled={saving}
                />

                <InputField
                  label="Account name"
                  value={depositAccountName}
                  onChange={setDepositAccountName}
                  placeholder="PayNova Technologies"
                  disabled={saving}
                />

                <div className="md:col-span-2">
                  <InputField
                    label="Account number"
                    value={depositAccountNumber}
                    onChange={setDepositAccountNumber}
                    placeholder="0123456789"
                    inputMode="numeric"
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-[22px] border border-white/10 bg-black/15">
                <div className="flex flex-col gap-3 border-b border-white/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
                      User-facing preview
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-white/20">
                      Preview the account information users will see.
                    </p>
                  </div>

                  <StatusPill
                    label={
                      depositAccountActive
                        ? "Visible to users"
                        : "Inactive"
                    }
                    tone={
                      depositAccountActive
                        ? "green"
                        : "neutral"
                    }
                  />
                </div>

                <div className="grid gap-px bg-white/[0.06] sm:grid-cols-3">
                  <PreviewValue
                    label="Bank"
                    value={depositBankName || "Not configured"}
                  />

                  <PreviewValue
                    label="Account name"
                    value={
                      depositAccountName || "Not configured"
                    }
                  />

                  <PreviewValue
                    label="Account number"
                    value={
                      depositAccountNumber || "Not configured"
                    }
                  />
                </div>
              </div>
            </div>
          </SettingsSection>

          {/* WALLET */}

          <SettingsSection
            icon="◇"
            eyebrow="Wallet"
            title="Transaction controls"
            description="Control whether users can fund and withdraw from their PayNova wallets."
          >
            <div className="divide-y divide-white/[0.07]">
              <Toggle
                label="Enable deposits"
                description="Allow users to submit new wallet funding requests."
                checked={depositsEnabled}
                onChange={setDepositsEnabled}
                tone="green"
              />

              <Toggle
                label="Enable withdrawals"
                description="Allow users to submit new withdrawal requests."
                checked={withdrawalsEnabled}
                onChange={setWithdrawalsEnabled}
                tone="green"
              />
            </div>

            {depositsEnabled && !depositAccountActive && (
              <div className="mt-5 flex items-start gap-3 rounded-[20px] border border-amber-400/20 bg-amber-500/[0.055] p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-sm font-black text-amber-300">
                  !
                </div>

                <div>
                  <p className="text-xs font-black text-amber-300">
                    Action required
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-amber-100/40">
                    Deposits are enabled, but no active deposit
                    account is configured. Activate a valid account
                    before accepting deposits.
                  </p>
                </div>
              </div>
            )}
          </SettingsSection>

          {/* WITHDRAWAL */}

          <SettingsSection
            icon="↗"
            eyebrow="Withdrawals"
            title="Withdrawal rules"
            description="Set the minimum amount users can request for a withdrawal."
          >
            <div className="max-w-md">
              <InputField
                label="Minimum withdrawal"
                value={minimumWithdrawal}
                onChange={setMinimumWithdrawal}
                inputMode="decimal"
                prefix="₦"
                disabled={saving}
              />

              <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
                <span className="text-[9px] font-black uppercase tracking-[0.13em] text-white/20">
                  Current minimum
                </span>

                <span className="text-sm font-black text-violet-300">
                  {formatNaira(
                    Number(minimumWithdrawal) || 0,
                  )}
                </span>
              </div>
            </div>
          </SettingsSection>

          {/* SAVE */}

          <div className="sticky bottom-3 z-30 pt-2">
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-[#101311]/95 shadow-2xl shadow-black/50 backdrop-blur-2xl">
              <div className="h-px bg-gradient-to-r from-transparent via-violet-400/30 to-transparent" />

              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={[
                      "mt-1 h-2.5 w-2.5 shrink-0 rounded-full",
                      maintenance
                        ? "bg-amber-400 shadow-lg shadow-amber-400/40"
                        : "bg-emerald-400 shadow-lg shadow-emerald-400/40",
                    ].join(" ")}
                  />

                  <div className="min-w-0">
                    <p className="text-xs font-black text-white/75">
                      Configuration ready
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-white/25">
                      Save your changes to apply the updated
                      configuration across PayNova.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-violet-500 px-6 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {saving ? (
                    <>
                      <span className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Save changes
                      <span className="ml-2 text-sm">→</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* FOOTER */}

        <footer className="flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Administration
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Secure platform configuration
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/admin/support"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
            >
              Support
            </Link>

            <Link
              href="/admin"
              className="rounded-xl bg-white/[0.05] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-violet-500 hover:text-white"
            >
              Dashboard
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

/* ============================================================
   SETTINGS SECTION
============================================================ */

function SettingsSection({
  icon,
  eyebrow,
  title,
  description,
  children,
}: {
  icon: string;
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.032] shadow-[0_20px_70px_rgba(0,0,0,0.12)]">
      <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/[0.07] text-sm font-black text-violet-300">
            {icon}
          </div>

          <div className="min-w-0">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
              {eyebrow}
            </p>

            <h2 className="mt-1.5 text-lg font-black tracking-tight text-white/90 sm:text-xl">
              {title}
            </h2>

            <p className="mt-1 max-w-2xl text-[10px] leading-5 text-white/25">
              {description}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-7">{children}</div>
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
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  prefix?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.13em] text-white/30">
        {label}
      </span>

      <div className="relative mt-2">
        {prefix && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-white/25">
            {prefix}
          </span>
        )}

        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          inputMode={inputMode}
          disabled={disabled}
          className={[
            "min-h-12 w-full rounded-xl border border-white/10 bg-black/20 text-sm font-semibold text-white outline-none transition",
            "placeholder:text-white/15",
            "hover:border-white/15",
            "focus:border-violet-400/40 focus:bg-black/30 focus:ring-4 focus:ring-violet-500/[0.08]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            prefix ? "pl-9 pr-4" : "px-4",
          ].join(" ")}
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
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.13em] text-white/30">
        {label}
      </span>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        disabled={disabled}
        className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-medium leading-6 text-white outline-none transition placeholder:text-white/15 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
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
  tone = "green",
}: ToggleProps) {
  const activeClasses =
    tone === "amber"
      ? "bg-amber-500 shadow-lg shadow-amber-500/20"
      : tone === "red"
        ? "bg-red-500 shadow-lg shadow-red-500/20"
        : "bg-emerald-500 shadow-lg shadow-emerald-500/20";

  return (
    <div className="flex items-center justify-between gap-5 py-1">
      <div className="min-w-0">
        <p className="text-sm font-black text-white/80">
          {label}
        </p>

        <p className="mt-1 max-w-2xl text-[10px] leading-5 text-white/25">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          "relative h-7 w-12 shrink-0 rounded-full p-1 transition-all",
          checked ? activeClasses : "bg-white/10",
        ].join(" ")}
      >
        <span
          className={[
            "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

/* ============================================================
   STATUS PILL
============================================================ */

function StatusPill({
  label,
  tone,
}: {
  label: string;
  tone: "violet" | "green" | "amber" | "neutral";
}) {
  const classes = {
    violet:
      "border-violet-400/20 bg-violet-500/[0.08] text-violet-300",
    green:
      "border-emerald-400/20 bg-emerald-500/[0.07] text-emerald-300",
    amber:
      "border-amber-400/20 bg-amber-500/[0.07] text-amber-300",
    neutral:
      "border-white/10 bg-white/[0.035] text-white/30",
  };

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[8px] font-black uppercase tracking-[0.13em]",
        classes[tone],
      ].join(" ")}
    >
      {tone !== "neutral" && (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}

      {label}
    </span>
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
    <div className="min-w-0 bg-[#0c100e] p-4 sm:p-5">
      <p className="text-[8px] font-black uppercase tracking-[0.13em] text-white/20">
        {label}
      </p>

      <p className="mt-2 break-words text-xs font-black text-white/65">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   STATUS CARD
============================================================ */

function StatusCard({
  label,
  value,
  description,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  tone: SettingTone;
}) {
  const classes = {
    neutral: "bg-white/[0.04] text-white/30",
    green: "bg-emerald-400/10 text-emerald-300",
    amber: "bg-amber-400/10 text-amber-300",
    red: "bg-red-400/10 text-red-300",
  };

  return (
    <div className="group rounded-[24px] border border-white/10 bg-white/[0.032] p-5 transition hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.045]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/25">
            {label}
          </p>

          <p className="mt-3 truncate text-lg font-black tracking-tight text-white/85">
            {value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/20">
            {description}
          </p>
        </div>

        <div
          className={[
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            classes[tone],
          ].join(" ")}
        >
          <span className="h-2 w-2 rounded-full bg-current" />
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
  const successType = type === "success";

  return (
    <div
      className={[
        "mt-5 flex items-start gap-3 rounded-[22px] border p-4",
        successType
          ? "border-emerald-400/20 bg-emerald-500/[0.06]"
          : "border-red-400/20 bg-red-500/[0.06]",
      ].join(" ")}
      role={successType ? "status" : "alert"}
    >
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black",
          successType
            ? "bg-emerald-400/10 text-emerald-300"
            : "bg-red-400/10 text-red-300",
        ].join(" ")}
      >
        {successType ? "✓" : "!"}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={[
            "text-xs font-black",
            successType
              ? "text-emerald-300"
              : "text-red-300",
          ].join(" ")}
        >
          {successType
            ? "Settings saved"
            : "Unable to save settings"}
        </p>

        <p
          className={[
            "mt-1 break-words text-[11px] leading-5",
            successType
              ? "text-emerald-200/50"
              : "text-red-200/50",
          ].join(" ")}
        >
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-lg font-bold text-white/20 transition hover:text-white/70"
      >
        ×
      </button>
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function SettingsSkeleton() {
  return (
    <main className="min-h-screen bg-[#070908] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] animate-pulse">
        <div className="h-4 w-32 rounded bg-white/[0.06]" />

        <div className="mt-8 h-12 w-60 rounded-xl bg-white/[0.06]" />

        <div className="mt-4 h-4 w-full max-w-2xl rounded bg-white/[0.04]" />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 rounded-[24px] border border-white/10 bg-white/[0.035]"
            />
          ))}
        </div>

        <div className="mt-7 space-y-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="rounded-[28px] border border-white/10 bg-white/[0.035] p-6"
            >
              <div className="h-10 w-10 rounded-xl bg-white/[0.06]" />

              <div className="mt-5 h-5 w-48 rounded bg-white/[0.05]" />

              <div className="mt-2 h-3 w-80 max-w-full rounded bg-white/[0.04]" />

              <div className="mt-7 grid gap-4 md:grid-cols-2">
                <div className="h-12 rounded-xl bg-white/[0.04]" />

                <div className="h-12 rounded-xl bg-white/[0.04]" />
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
  const value = Number.isFinite(amount) ? amount : 0;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}