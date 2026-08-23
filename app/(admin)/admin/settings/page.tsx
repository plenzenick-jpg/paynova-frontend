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

type SettingTone =
  | "neutral"
  | "green"
  | "amber"
  | "red";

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
  const [settings, setSettings] =
    useState<SystemSettings | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  /* GENERAL */

  const [siteName, setSiteName] =
    useState("PayNova");

  const [supportEmail, setSupportEmail] =
    useState("");

  const [supportPhone, setSupportPhone] =
    useState("");

  /* SYSTEM */

  const [maintenance, setMaintenance] =
    useState(false);

  const [
    maintenanceMessage,
    setMaintenanceMessage,
  ] = useState("");

  /* USERS */

  const [
    registrationEnabled,
    setRegistrationEnabled,
  ] = useState(true);

  const [
    emailVerificationRequired,
    setEmailVerificationRequired,
  ] = useState(false);

  /* DEPOSIT ACCOUNT */

  const [
    depositAccountActive,
    setDepositAccountActive,
  ] = useState(false);

  const [
    depositBankName,
    setDepositBankName,
  ] = useState("");

  const [
    depositAccountName,
    setDepositAccountName,
  ] = useState("");

  const [
    depositAccountNumber,
    setDepositAccountNumber,
  ] = useState("");

  /* WALLET */

  const [depositsEnabled, setDepositsEnabled] =
    useState(true);

  const [
    withdrawalsEnabled,
    setWithdrawalsEnabled,
  ] = useState(true);

  const [
    minimumWithdrawal,
    setMinimumWithdrawal,
  ] = useState("7500");

  /* ==========================================================
     LOAD
  ========================================================== */

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const data =
        await getAdminSystemSettings();

      setSettings(data);

      setSiteName(
        data.site_name ?? "",
      );

      setSupportEmail(
        data.support_email ?? "",
      );

      setSupportPhone(
        data.support_phone ?? "",
      );

      setMaintenance(
        data.maintenance,
      );

      setMaintenanceMessage(
        data.maintenance_message ??
          "",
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
        data.deposit_account_number ??
          "",
      );

      setDepositsEnabled(
        data.deposits_enabled,
      );

      setWithdrawalsEnabled(
        data.withdrawals_enabled,
      );

      setMinimumWithdrawal(
        String(
          data.minimum_withdrawal ??
            7500,
        ),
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

  /* ==========================================================
     SAVE
  ========================================================== */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const minimum =
      Number(minimumWithdrawal);

    if (
      !Number.isFinite(minimum) ||
      minimum <= 0
    ) {
      setError(
        "Minimum withdrawal must be greater than zero.",
      );
      return;
    }

    if (!siteName.trim()) {
      setError(
        "Application name is required.",
      );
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

    if (
      depositsEnabled &&
      !depositAccountActive
    ) {
      setError(
        "Deposits are enabled, but the deposit account is inactive. Activate the deposit account or disable deposits.",
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updated =
        await updateAdminSystemSettings({
          site_name:
            siteName.trim(),

          support_email:
            supportEmail.trim() ||
            null,

          support_phone:
            supportPhone.trim() ||
            null,

          maintenance,

          maintenance_message:
            maintenanceMessage.trim() ||
            null,

          registration_enabled:
            registrationEnabled,

          email_verification_required:
            emailVerificationRequired,

          deposit_account_active:
            depositAccountActive,

          deposit_bank_name:
            depositBankName.trim() ||
            null,

          deposit_account_name:
            depositAccountName.trim() ||
            null,

          deposit_account_number:
            depositAccountNumber.trim() ||
            null,

          deposits_enabled:
            depositsEnabled,

          withdrawals_enabled:
            withdrawalsEnabled,

          minimum_withdrawal:
            minimum,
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

  /* ==========================================================
     STATUS
  ========================================================== */

  const systemStatus = useMemo(() => {
    if (maintenance) {
      return {
        label: "Maintenance mode",
        description:
          "User access is restricted",
        tone: "amber" as SettingTone,
      };
    }

    return {
      label: "System operational",
      description:
        "Platform is available",
      tone: "green" as SettingTone,
    };
  }, [maintenance]);

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return <SettingsSkeleton />;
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

        <div className="absolute right-[-100px] top-[25%] h-[380px] w-[380px] rounded-full bg-blue-500/5 blur-[130px]" />

        <div className="absolute bottom-[-160px] left-[40%] h-[360px] w-[360px] rounded-full bg-emerald-500/5 blur-[130px]" />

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

      <div className="relative mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black shadow-lg shadow-violet-500/20">
                  ⚙
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
                    PayNova administration
                  </p>

                  <p className="text-[10px] font-bold text-white/25">
                    Platform configuration
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                    System settings
                  </span>

                  <span
                    className={[
                      "rounded-full border px-2.5 py-1.5 text-[9px] font-black",
                      maintenance
                        ? "border-amber-400/20 bg-amber-400/10 text-amber-300"
                        : "border-emerald-400/15 bg-emerald-400/5 text-emerald-300",
                    ].join(" ")}
                  >
                    {systemStatus.label}
                  </span>
                </div>

                <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl lg:text-5xl">
                  System settings.
                </h1>

                <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-white/35">
                  Control PayNova's platform behavior, user access,
                  deposit account, wallet operations, and maintenance
                  configuration from one secure workspace.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                href="/admin/support"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 text-xs font-black text-white/55 transition hover:border-violet-400/25 hover:bg-violet-400/10 hover:text-white"
              >
                Support
              </Link>
            </div>
          </div>
        </header>

        {/* ====================================================
            STATUS SUMMARY
        ==================================================== */}

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatusCard
            label="System"
            value={
              maintenance
                ? "Maintenance"
                : "Operational"
            }
            description={
              systemStatus.description
            }
            tone={
              maintenance
                ? "amber"
                : "green"
            }
          />

          <StatusCard
            label="Registrations"
            value={
              registrationEnabled
                ? "Enabled"
                : "Disabled"
            }
            description="New account creation"
            tone={
              registrationEnabled
                ? "green"
                : "neutral"
            }
          />

          <StatusCard
            label="Deposits"
            value={
              depositsEnabled
                ? "Enabled"
                : "Disabled"
            }
            description="Wallet funding requests"
            tone={
              depositsEnabled
                ? "green"
                : "neutral"
            }
          />

          <StatusCard
            label="Withdrawals"
            value={
              withdrawalsEnabled
                ? "Enabled"
                : "Disabled"
            }
            description="User payout requests"
            tone={
              withdrawalsEnabled
                ? "green"
                : "neutral"
            }
          />
        </section>

        {/* ====================================================
            FEEDBACK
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
            FORM
        ==================================================== */}

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5"
        >
          {/* ==================================================
              GENERAL
          ================================================== */}

          <SettingsSection
            eyebrow="General"
            title="Application information"
            description="Basic identity and support details used across PayNova."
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
                placeholder="support@example.com"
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

          {/* ==================================================
              SYSTEM
          ================================================== */}

          <SettingsSection
            eyebrow="System"
            title="Maintenance mode"
            description="Temporarily restrict normal user activity while important maintenance is being performed."
          >
            <div className="space-y-5">
              <div
                className={[
                  "rounded-[22px] border p-4 sm:p-5",
                  maintenance
                    ? "border-amber-400/20 bg-amber-500/[0.07]"
                    : "border-white/10 bg-black/[0.08]",
                ].join(" ")}
              >
                <Toggle
                  label="Enable maintenance mode"
                  description="Users will be prevented from using the platform while maintenance mode is active."
                  checked={maintenance}
                  onChange={setMaintenance}
                  tone="amber"
                />
              </div>

              {maintenance && (
                <div className="rounded-[22px] border border-amber-400/20 bg-amber-500/[0.05] p-4">
                  <TextareaField
                    label="Maintenance message"
                    value={
                      maintenanceMessage
                    }
                    onChange={
                      setMaintenanceMessage
                    }
                    placeholder="PayNova is currently undergoing maintenance. Please check back shortly."
                    disabled={saving}
                  />
                </div>
              )}
            </div>
          </SettingsSection>

          {/* ==================================================
              USERS
          ================================================== */}

          <SettingsSection
            eyebrow="Users"
            title="User access"
            description="Control registration and account verification behavior."
          >
            <div className="divide-y divide-white/[0.07]">
              <Toggle
                label="Allow new registrations"
                description="Allow new users to create PayNova accounts."
                checked={
                  registrationEnabled
                }
                onChange={
                  setRegistrationEnabled
                }
                tone="green"
              />

              <Toggle
                label="Require email verification"
                description="Require users to verify their email address before their account can become fully active."
                checked={
                  emailVerificationRequired
                }
                onChange={
                  setEmailVerificationRequired
                }
                tone="green"
              />
            </div>
          </SettingsSection>

          {/* ==================================================
              DEPOSIT ACCOUNT
          ================================================== */}

          <SettingsSection
            eyebrow="Wallet funding"
            title="Deposit account"
            description="Configure the bank account users see when creating a wallet deposit."
          >
            <div className="space-y-5">
              <div
                className={[
                  "rounded-[22px] border p-4 sm:p-5",
                  depositAccountActive
                    ? "border-emerald-400/20 bg-emerald-500/[0.06]"
                    : "border-white/10 bg-black/[0.08]",
                ].join(" ")}
              >
                <Toggle
                  label="Make deposit account active"
                  description="Users can see and use this account when funding their wallets."
                  checked={
                    depositAccountActive
                  }
                  onChange={
                    setDepositAccountActive
                  }
                  tone="green"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <InputField
                  label="Bank name"
                  value={
                    depositBankName
                  }
                  onChange={
                    setDepositBankName
                  }
                  placeholder="e.g. Opay"
                  disabled={saving}
                />

                <InputField
                  label="Account name"
                  value={
                    depositAccountName
                  }
                  onChange={
                    setDepositAccountName
                  }
                  placeholder="PayNova Technologies"
                  disabled={saving}
                />

                <div className="md:col-span-2">
                  <InputField
                    label="Account number"
                    value={
                      depositAccountNumber
                    }
                    onChange={
                      setDepositAccountNumber
                    }
                    placeholder="0123456789"
                    inputMode="numeric"
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="rounded-[22px] border border-white/10 bg-black/[0.08] p-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.15em] text-violet-300">
                      User-facing preview
                    </p>

                    <p className="mt-1 text-[10px] text-white/20">
                      This is the information users can reference when
                      funding their wallets.
                    </p>
                  </div>

                  <span
                    className={[
                      "w-fit rounded-full border px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.1em]",
                      depositAccountActive
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-white/25",
                    ].join(" ")}
                  >
                    {depositAccountActive
                      ? "Visible"
                      : "Inactive"}
                  </span>
                </div>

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

          {/* ==================================================
              WALLET CONTROLS
          ================================================== */}

          <SettingsSection
            eyebrow="Wallet"
            title="Wallet controls"
            description="Enable or disable financial operations across the platform."
          >
            <div className="divide-y divide-white/[0.07]">
              <Toggle
                label="Enable deposits"
                description="Allow users to submit new wallet deposit requests."
                checked={
                  depositsEnabled
                }
                onChange={
                  setDepositsEnabled
                }
                tone="green"
              />

              <Toggle
                label="Enable withdrawals"
                description="Allow users to submit new withdrawal requests."
                checked={
                  withdrawalsEnabled
                }
                onChange={
                  setWithdrawalsEnabled
                }
                tone="green"
              />
            </div>

            {depositsEnabled &&
              !depositAccountActive && (
                <div className="mt-5 rounded-[20px] border border-amber-400/20 bg-amber-500/[0.06] p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-sm font-black text-amber-300">
                      !
                    </div>

                    <div>
                      <p className="text-xs font-black text-amber-300">
                        Deposit configuration warning
                      </p>

                      <p className="mt-1 text-[10px] leading-5 text-amber-200/45">
                        Deposits are enabled but the deposit account is
                        inactive. Activate a valid deposit account before
                        accepting new funding requests.
                      </p>
                    </div>
                  </div>
                </div>
              )}
          </SettingsSection>

          {/* ==================================================
              WITHDRAWALS
          ================================================== */}

          <SettingsSection
            eyebrow="Withdrawals"
            title="Withdrawal rules"
            description="Configure the minimum amount that users can request."
          >
            <div className="max-w-md">
              <InputField
                label="Minimum withdrawal"
                value={
                  minimumWithdrawal
                }
                onChange={
                  setMinimumWithdrawal
                }
                inputMode="decimal"
                prefix="₦"
                disabled={saving}
              />

              <div className="mt-3 rounded-xl border border-white/10 bg-black/[0.08] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/20">
                    Current minimum
                  </span>

                  <span className="text-sm font-black text-violet-300">
                    {formatNaira(
                      Number(
                        minimumWithdrawal,
                      ) || 0,
                    )}
                  </span>
                </div>
              </div>
            </div>
          </SettingsSection>

          {/* ==================================================
              SAVE BAR
          ================================================== */}

          <div className="sticky bottom-3 z-20">
            <div className="flex flex-col gap-4 rounded-[24px] border border-white/10 bg-[#111514]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={[
                      "h-2 w-2 rounded-full",
                      maintenance
                        ? "bg-amber-400"
                        : "bg-emerald-400",
                    ].join(" ")}
                  />

                  <p className="text-xs font-black text-white/75">
                    System configuration
                  </p>
                </div>

                <p className="mt-1 text-[10px] leading-5 text-white/25">
                  Save your changes to apply this configuration across
                  PayNova.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-violet-500 px-6 text-xs font-black text-white shadow-lg shadow-violet-500/20 transition hover:-translate-y-0.5 hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving changes..."
                  : "Save settings"}

                {!saving && (
                  <span
                    className="ml-2 text-sm"
                    aria-hidden="true"
                  >
                    →
                  </span>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* ====================================================
            FOOTER
        ==================================================== */}

        <footer className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black text-white/30">
              PayNova Admin
            </p>

            <p className="mt-1 text-[9px] text-white/15">
              Platform configuration center
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/support"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[10px] font-black text-white/35 transition hover:bg-white/[0.06] hover:text-white"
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
    <section className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.035] shadow-[0_18px_55px_rgba(0,0,0,0.05)]">
      <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7 sm:py-6">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-violet-300">
          {eyebrow}
        </p>

        <h2 className="mt-2 text-lg font-black tracking-tight text-white/85 sm:text-xl">
          {title}
        </h2>

        <p className="mt-1 max-w-2xl text-[10px] leading-5 text-white/25">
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
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  prefix?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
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
          onChange={(event) =>
            onChange(
              event.target.value,
            )
          }
          placeholder={
            placeholder
          }
          inputMode={
            inputMode
          }
          disabled={disabled}
          className={[
            "min-h-12 w-full rounded-xl border border-white/10 bg-black/15 text-sm font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-black/20 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50",
            prefix
              ? "pl-9 pr-4"
              : "px-4",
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
  onChange: (
    value: string,
  ) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
        {label}
      </span>

      <textarea
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={
          placeholder
        }
        rows={4}
        disabled={disabled}
        className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-black/15 px-4 py-3 text-sm font-medium leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-violet-400/40 focus:bg-black/20 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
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
      ? "bg-amber-500"
      : tone === "red"
        ? "bg-red-500"
        : "bg-emerald-500";

  return (
    <div className="flex items-center justify-between gap-5 py-1">
      <div className="min-w-0">
        <p className="text-sm font-black text-white/75">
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
        onClick={() =>
          onChange(!checked)
        }
        className={[
          "relative h-7 w-12 shrink-0 rounded-full p-1 transition",
          checked
            ? activeClasses
            : "bg-white/10",
        ].join(" ")}
      >
        <span
          className={[
            "block h-5 w-5 rounded-full bg-white shadow-sm transition",
            checked
              ? "translate-x-5"
              : "translate-x-0",
          ].join(" ")}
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
    <div className="min-w-0 rounded-xl border border-white/10 bg-black/[0.08] p-3">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/20">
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
  default: "bg-gray-100 text-gray-500",
  neutral: "bg-gray-100 text-gray-500",
  green: "bg-emerald-400/10 text-emerald-300",
  amber: "bg-amber-400/10 text-amber-300",
  red: "bg-red-400/10 text-red-300",
}[tone];

  return (
    <div className="rounded-[24px] border border-white/10 bg-white/[0.035] p-5 transition hover:border-white/15 hover:bg-white/[0.05]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.17em] text-white/30">
            {label}
          </p>

          <p className="mt-3 truncate text-lg font-black tracking-tight text-white/80">
            {value}
          </p>

          <p className="mt-1 text-[10px] leading-5 text-white/20">
            {description}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${classes}`}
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
  const isSuccess =
    type === "success";

  return (
    <div
      className={[
        "mt-5 flex items-start gap-3 rounded-[22px] border p-4",
        isSuccess
          ? "border-emerald-400/20 bg-emerald-500/[0.07]"
          : "border-red-400/20 bg-red-500/[0.07]",
      ].join(" ")}
      role={
        isSuccess
          ? "status"
          : "alert"
      }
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
            ? "Settings saved"
            : "Settings update failed"}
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
   SKELETON
============================================================ */

function SettingsSkeleton() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080b0a] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px] animate-pulse">
        <div className="h-4 w-32 rounded bg-white/[0.06]" />

        <div className="mt-8 h-10 w-64 rounded-xl bg-white/[0.06]" />

        <div className="mt-3 h-4 w-full max-w-2xl rounded bg-white/[0.04]" />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div
              key={index}
              className="h-28 rounded-[24px] border border-white/10 bg-white/[0.035]"
            />
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {Array.from({
            length: 5,
          }).map((_, index) => (
            <div
              key={index}
              className="rounded-[28px] border border-white/10 bg-white/[0.035] p-6"
            >
              <div className="h-3 w-24 rounded bg-white/[0.06]" />

              <div className="mt-3 h-6 w-48 rounded bg-white/[0.05]" />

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

function formatNaira(
  amount: number,
) {
  const value =
    Number.isFinite(amount)
      ? amount
      : 0;

  return new Intl.NumberFormat(
    "en-NG",
    {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(value);
}