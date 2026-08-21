"use client";

import { useEffect, useState } from "react";

import { getToken } from "@/lib/auth";

type MaintenanceSettings = {
  enabled: boolean;
  message: string;
};

type DepositSettings = {
  enabled: boolean;
  bank_name: string | null;
  account_name: string | null;
  account_number: string | null;
  instructions: string;
};

type ContactSettings = {
  support_email: string;
  support_phone: string;
  support_whatsapp: string;
  support_telegram: string;
};

type SocialSettings = {
  telegram_link: string;
  whatsapp_link: string;
  facebook_link: string;
  instagram_link: string;
  tiktok_link: string;
  twitter_link: string;
  website_url: string;
};

type GeneralSettings = {
  platform_name: string;
  announcement: string;
  announcement_enabled: boolean;
};

type SettingsTab =
  | "general"
  | "maintenance"
  | "deposit"
  | "withdrawal"
  | "contact"
  | "social";

const BRAND = "#635BFF";

function Toggle({
  enabled,
  onChange,
  disabled = false,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      aria-pressed={enabled}
      className={`relative h-7 w-12 shrink-0 rounded-full p-0.5 transition-all duration-200 ${
        enabled ? "bg-[#635BFF]" : "bg-gray-300"
      } ${
        disabled
          ? "cursor-not-allowed opacity-50"
          : "cursor-pointer"
      }`}
    >
      <span
        className={`block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  description,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  description?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </label>

      {description && (
        <p className="mb-2 text-xs font-medium leading-5 text-gray-400">
          {description}
        </p>
      )}

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition-all placeholder:text-gray-300 hover:border-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  description,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  description?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </label>

      {description && (
        <p className="mb-2 text-xs font-medium leading-5 text-gray-400">
          {description}
        </p>
      )}

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={5}
        className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm font-semibold leading-6 text-gray-900 outline-none transition-all placeholder:text-gray-300 hover:border-gray-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
      />
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7">
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[#635BFF]" />

        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          {eyebrow}
        </p>
      </div>

      <h2 className="mt-2 text-xl font-black tracking-[-0.025em] text-gray-950 sm:text-2xl">
        {title}
      </h2>

      <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-400">
        {description}
      </p>
    </div>
  );
}

function SaveButton({
  saving,
  onClick,
}: {
  saving: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={saving}
      onClick={onClick}
      className="inline-flex min-w-[140px] items-center justify-center rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#635BFF]/15 transition-all hover:-translate-y-0.5 hover:bg-[#5148e8] hover:shadow-xl hover:shadow-[#635BFF]/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
    >
      {saving ? (
        <>
          <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          Saving...
        </>
      ) : (
        "Save changes"
      )}
    </button>
  );
}

function SettingCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-gray-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

function ToggleRow({
  title,
  description,
  enabled,
  onChange,
  tone = "default",
}: {
  title: string;
  description: string;
  enabled: boolean;
  onChange: (value: boolean) => void;
  tone?: "default" | "warning" | "danger";
}) {
  const styles = {
    default: enabled
      ? "border-[#635BFF]/15 bg-[#635BFF]/[0.035]"
      : "border-gray-200 bg-gray-50",
    warning: enabled
      ? "border-amber-200 bg-amber-50"
      : "border-emerald-200 bg-emerald-50",
    danger: enabled
      ? "border-emerald-200 bg-emerald-50"
      : "border-red-200 bg-red-50",
  };

  return (
    <div
      className={`flex flex-col gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${styles[tone]}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
            tone === "warning"
              ? enabled
                ? "bg-amber-100 text-amber-600"
                : "bg-emerald-100 text-emerald-600"
              : tone === "danger"
                ? enabled
                  ? "bg-emerald-100 text-emerald-600"
                  : "bg-red-100 text-red-600"
                : "bg-[#635BFF]/10 text-[#635BFF]"
          }`}
        >
          {enabled ? "✓" : "—"}
        </div>

        <div>
          <p className="text-sm font-black text-gray-950">
            {title}
          </p>

          <p className="mt-1 max-w-xl text-xs font-medium leading-5 text-gray-500">
            {description}
          </p>
        </div>
      </div>

      <Toggle enabled={enabled} onChange={onChange} />
    </div>
  );
}

function MobileTabBar({
  tabs,
  activeTab,
  setActiveTab,
}: {
  tabs: {
    id: SettingsTab;
    label: string;
    icon: string;
  }[];
  activeTab: SettingsTab;
  setActiveTab: (tab: SettingsTab) => void;
}) {
  return (
    <div className="mb-5 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm lg:hidden">
      <div className="flex min-w-max gap-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition ${
                active
                  ? "bg-[#635BFF] text-white shadow-md shadow-[#635BFF]/20"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] =
    useState<SettingsTab>("general");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [maintenance, setMaintenance] =
    useState<MaintenanceSettings>({
      enabled: false,
      message:
        "PayNova is currently under maintenance. Please try again later.",
    });

  const [deposit, setDeposit] =
    useState<DepositSettings>({
      enabled: true,
      bank_name: "",
      account_name: "",
      account_number: "",
      instructions: "",
    });

  const [withdrawalEnabled, setWithdrawalEnabled] =
    useState(true);

  const [contact, setContact] =
    useState<ContactSettings>({
      support_email: "",
      support_phone: "",
      support_whatsapp: "",
      support_telegram: "",
    });

  const [social, setSocial] =
    useState<SocialSettings>({
      telegram_link: "",
      whatsapp_link: "",
      facebook_link: "",
      instagram_link: "",
      tiktok_link: "",
      twitter_link: "",
      website_url: "",
    });

  const [general, setGeneral] =
    useState<GeneralSettings>({
      platform_name: "PayNova",
      announcement: "",
      announcement_enabled: false,
    });

  async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
  ) {
    const token = getToken();

    if (!token) {
      throw new Error(
        "Authentication session not found."
      );
    }

    const response = await fetch(`/api${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
      cache: "no-store",
    });

    const data = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.detail ||
          data?.message ||
          "Unable to complete this request."
      );
    }

    return data;
  }

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const [
        maintenanceData,
        depositData,
        generalData,
        contactData,
        socialData,
      ] = await Promise.all([
        apiRequest("/admin/settings/maintenance"),
        apiRequest("/admin/settings/deposit"),
        apiRequest("/admin/settings/general"),
        apiRequest("/admin/settings/contact"),
        apiRequest("/admin/settings/social"),
      ]);

      setMaintenance(maintenanceData);
      setDeposit(depositData);
      setGeneral(generalData);
      setContact(contactData);
      setSocial(socialData);

      try {
        const allSettings = await apiRequest(
          "/admin/settings"
        );

        const withdrawalSetting =
          allSettings.find(
            (setting: {
              key: string;
              value: string | null;
            }) =>
              setting.key ===
              "withdrawal_enabled"
          );

        if (withdrawalSetting) {
          setWithdrawalEnabled(
            withdrawalSetting.value === "true"
          );
        }
      } catch {
        // Preserve default withdrawal state.
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load system settings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function showSuccess(message: string) {
    setSuccess(message);

    window.setTimeout(() => {
      setSuccess("");
    }, 3500);
  }

  async function saveMaintenance() {
    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        "/admin/settings/maintenance",
        {
          method: "PUT",
          body: JSON.stringify({
            enabled: maintenance.enabled,
            message: maintenance.message,
          }),
        }
      );

      setMaintenance(data);

      showSuccess(
        "Maintenance settings updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update maintenance settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveDeposit() {
    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        "/admin/settings/deposit",
        {
          method: "PUT",
          body: JSON.stringify({
            enabled: deposit.enabled,
            bank_name: deposit.bank_name || "",
            account_name:
              deposit.account_name || "",
            account_number:
              deposit.account_number || "",
            instructions: deposit.instructions,
          }),
        }
      );

      setDeposit(data);

      showSuccess(
        "Deposit settings updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update deposit settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveWithdrawal() {
    try {
      setSaving(true);
      setError("");

      await apiRequest(
        "/admin/settings/withdrawal",
        {
          method: "PUT",
          body: JSON.stringify({
            enabled: withdrawalEnabled,
          }),
        }
      );

      showSuccess(
        "Withdrawal settings updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update withdrawal settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveContact() {
    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        "/admin/settings/contact",
        {
          method: "PUT",
          body: JSON.stringify(contact),
        }
      );

      setContact(data);

      showSuccess(
        "Support settings updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update support settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveSocial() {
    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        "/admin/settings/social",
        {
          method: "PUT",
          body: JSON.stringify(social),
        }
      );

      setSocial(data);

      showSuccess(
        "Social links updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update social links."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveGeneral() {
    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        "/admin/settings/general",
        {
          method: "PUT",
          body: JSON.stringify(general),
        }
      );

      setGeneral(data);

      showSuccess(
        "General settings updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update general settings."
      );
    } finally {
      setSaving(false);
    }
  }

  const tabs: {
    id: SettingsTab;
    label: string;
    icon: string;
  }[] = [
    {
      id: "general",
      label: "General",
      icon: "⌘",
    },
    {
      id: "maintenance",
      label: "Maintenance",
      icon: "◐",
    },
    {
      id: "deposit",
      label: "Deposits",
      icon: "↓",
    },
    {
      id: "withdrawal",
      label: "Withdrawals",
      icon: "↑",
    },
    {
      id: "contact",
      label: "Support",
      icon: "◎",
    },
    {
      id: "social",
      label: "Social",
      icon: "↗",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f9fc]">
        <div className="border-b border-gray-200 bg-white">
          <div className="px-4 py-7 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px]">
              <div className="h-3 w-28 animate-pulse rounded-full bg-gray-200" />
              <div className="mt-4 h-10 w-72 animate-pulse rounded-xl bg-gray-200" />
              <div className="mt-3 h-5 w-full max-w-2xl animate-pulse rounded-lg bg-gray-100" />
            </div>
          </div>
        </div>

        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
              <div className="h-[440px] animate-pulse rounded-2xl bg-gray-100" />
              <div className="h-[600px] animate-pulse rounded-2xl bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc]">
      {/* HEADER */}

      <header className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-[#635BFF] shadow-[0_0_0_4px_rgba(99,91,255,0.10)]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                    Control center
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.045em] text-gray-950 sm:text-4xl">
                  System Settings
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Configure PayNova&apos;s platform identity,
                  funding controls, availability, support
                  channels, and public presence.
                </p>
              </div>

              <div
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                  maintenance.enabled
                    ? "border-amber-200 bg-amber-50"
                    : "border-emerald-200 bg-emerald-50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    maintenance.enabled
                      ? "bg-amber-100 text-amber-600"
                      : "bg-emerald-100 text-emerald-600"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      maintenance.enabled
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />
                </span>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.16em] text-gray-400">
                    Platform status
                  </p>

                  <p
                    className={`mt-0.5 text-sm font-black ${
                      maintenance.enabled
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {maintenance.enabled
                      ? "Maintenance mode"
                      : "Operational"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENT */}

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {/* ALERTS */}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
                  !
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-black text-red-900">
                    Settings update failed
                  </p>

                  <p className="mt-1 text-sm font-medium leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-black text-emerald-600">
                  ✓
                </div>

                <p className="text-sm font-black text-emerald-700">
                  {success}
                </p>
              </div>
            </div>
          )}

          <MobileTabBar
            tabs={tabs}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
            {/* DESKTOP NAVIGATION */}

            <aside className="hidden h-fit rounded-2xl border border-gray-200 bg-white p-2 shadow-sm lg:block">
              <div className="px-3 py-4">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">
                  Configuration
                </p>
              </div>

              <div className="space-y-1">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        setActiveTab(tab.id)
                      }
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all ${
                        active
                          ? "bg-[#635BFF] text-white shadow-lg shadow-[#635BFF]/15"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-950"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black transition ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                        }`}
                      >
                        {tab.icon}
                      </span>

                      <span className="text-sm font-black">
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-gray-100 px-3 py-4">
                <p className="text-[10px] font-bold leading-5 text-gray-400">
                  Changes made here affect the live PayNova
                  platform.
                </p>
              </div>
            </aside>

            {/* MAIN SETTINGS */}

            <main className="min-w-0">
              {/* GENERAL */}

              {activeTab === "general" && (
                <SettingCard>
                  <div className="p-5 sm:p-7">
                    <SectionHeader
                      eyebrow="Platform identity"
                      title="General configuration"
                      description="Define how PayNova presents itself to users and control the platform-wide announcement."
                    />

                    <div className="space-y-6">
                      <InputField
                        label="Platform name"
                        value={general.platform_name}
                        onChange={(value) =>
                          setGeneral({
                            ...general,
                            platform_name: value,
                          })
                        }
                        placeholder="PayNova"
                        description="The primary name displayed throughout the platform."
                      />

                      <ToggleRow
                        title="Platform announcement"
                        description="Show a platform-wide announcement to users."
                        enabled={
                          general.announcement_enabled
                        }
                        onChange={(value) =>
                          setGeneral({
                            ...general,
                            announcement_enabled:
                              value,
                          })
                        }
                      />

                      <TextAreaField
                        label="Announcement message"
                        value={general.announcement}
                        onChange={(value) =>
                          setGeneral({
                            ...general,
                            announcement: value,
                          })
                        }
                        placeholder="Enter an important message for your users..."
                        description="Keep announcements short, useful, and easy to understand."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-4 sm:px-7">
                    <SaveButton
                      saving={saving}
                      onClick={saveGeneral}
                    />
                  </div>
                </SettingCard>
              )}

              {/* MAINTENANCE */}

              {activeTab === "maintenance" && (
                <SettingCard>
                  <div className="p-5 sm:p-7">
                    <SectionHeader
                      eyebrow="Platform availability"
                      title="Maintenance mode"
                      description="Temporarily place the platform into maintenance mode when deploying updates or performing operational work."
                    />

                    <div className="space-y-6">
                      <ToggleRow
                        title="Maintenance mode"
                        description={
                          maintenance.enabled
                            ? "The platform is currently marked as unavailable for normal activity."
                            : "The platform is operating normally."
                        }
                        enabled={maintenance.enabled}
                        onChange={(value) =>
                          setMaintenance({
                            ...maintenance,
                            enabled: value,
                          })
                        }
                        tone="warning"
                      />

                      {maintenance.enabled && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                          <div className="flex gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-sm font-black text-amber-600">
                              !
                            </div>

                            <div>
                              <p className="text-xs font-black text-amber-800">
                                Maintenance mode is active
                              </p>

                              <p className="mt-1 text-xs font-medium leading-5 text-amber-700">
                                Make sure your maintenance
                                message clearly explains what
                                users should expect.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      <TextAreaField
                        label="Maintenance message"
                        value={maintenance.message}
                        onChange={(value) =>
                          setMaintenance({
                            ...maintenance,
                            message: value,
                          })
                        }
                        placeholder="PayNova is currently under maintenance..."
                        description="This message can be displayed to users while the platform is unavailable."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-4 sm:px-7">
                    <SaveButton
                      saving={saving}
                      onClick={saveMaintenance}
                    />
                  </div>
                </SettingCard>
              )}

              {/* DEPOSIT */}

              {activeTab === "deposit" && (
                <SettingCard>
                  <div className="p-5 sm:p-7">
                    <SectionHeader
                      eyebrow="Funding configuration"
                      title="Deposit settings"
                      description="Control deposit availability and configure the payment instructions shown to users."
                    />

                    <div className="space-y-6">
                      <ToggleRow
                        title="Accept deposits"
                        description="Allow users to create new deposit requests."
                        enabled={deposit.enabled}
                        onChange={(value) =>
                          setDeposit({
                            ...deposit,
                            enabled: value,
                          })
                        }
                        tone="default"
                      />

                      <div className="rounded-2xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5">
                        <div className="mb-5">
                          <p className="text-sm font-black text-gray-950">
                            Receiving account
                          </p>

                          <p className="mt-1 text-xs font-medium text-gray-400">
                            These details are used when users
                            are instructed to make a bank
                            transfer.
                          </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <InputField
                            label="Bank name"
                            value={
                              deposit.bank_name || ""
                            }
                            onChange={(value) =>
                              setDeposit({
                                ...deposit,
                                bank_name: value,
                              })
                            }
                            placeholder="Enter bank name"
                          />

                          <InputField
                            label="Account name"
                            value={
                              deposit.account_name || ""
                            }
                            onChange={(value) =>
                              setDeposit({
                                ...deposit,
                                account_name: value,
                              })
                            }
                            placeholder="Enter account name"
                          />

                          <InputField
                            label="Account number"
                            value={
                              deposit.account_number ||
                              ""
                            }
                            onChange={(value) =>
                              setDeposit({
                                ...deposit,
                                account_number: value,
                              })
                            }
                            placeholder="Enter account number"
                            type="text"
                          />
                        </div>
                      </div>

                      <TextAreaField
                        label="Deposit instructions"
                        value={deposit.instructions}
                        onChange={(value) =>
                          setDeposit({
                            ...deposit,
                            instructions: value,
                          })
                        }
                        placeholder="Tell users exactly how to complete their deposit..."
                        description="Give users clear instructions about payment, references, and confirmation."
                      />

                      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                        <div className="flex gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-black text-blue-600">
                            i
                          </div>

                          <p className="text-xs font-medium leading-5 text-blue-700">
                            Verify the receiving bank details
                            carefully before saving. Incorrect
                            details can cause users to send
                            funds to the wrong account.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-4 sm:px-7">
                    <SaveButton
                      saving={saving}
                      onClick={saveDeposit}
                    />
                  </div>
                </SettingCard>
              )}

              {/* WITHDRAWAL */}

              {activeTab === "withdrawal" && (
                <SettingCard>
                  <div className="p-5 sm:p-7">
                    <SectionHeader
                      eyebrow="Payout configuration"
                      title="Withdrawal settings"
                      description="Control whether users can submit new withdrawal requests."
                    />

                    <div className="space-y-5">
                      <ToggleRow
                        title="Withdrawals enabled"
                        description={
                          withdrawalEnabled
                            ? "Users can currently submit withdrawal requests."
                            : "New withdrawal requests are currently disabled."
                        }
                        enabled={withdrawalEnabled}
                        onChange={
                          setWithdrawalEnabled
                        }
                        tone="danger"
                      />

                      <div
                        className={`rounded-2xl border p-4 ${
                          withdrawalEnabled
                            ? "border-emerald-200 bg-emerald-50"
                            : "border-red-200 bg-red-50"
                        }`}
                      >
                        <div className="flex gap-3">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                              withdrawalEnabled
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-red-100 text-red-600"
                            }`}
                          >
                            {withdrawalEnabled
                              ? "✓"
                              : "!"}
                          </div>

                          <div>
                            <p
                              className={`text-xs font-black ${
                                withdrawalEnabled
                                  ? "text-emerald-800"
                                  : "text-red-800"
                              }`}
                            >
                              {withdrawalEnabled
                                ? "Withdrawal requests are available"
                                : "Withdrawal requests are disabled"}
                            </p>

                            <p
                              className={`mt-1 text-xs font-medium leading-5 ${
                                withdrawalEnabled
                                  ? "text-emerald-700"
                                  : "text-red-700"
                              }`}
                            >
                              {withdrawalEnabled
                                ? "Users may continue submitting withdrawals according to your platform rules."
                                : "Users will not be able to submit new withdrawal requests until this setting is enabled."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-4 sm:px-7">
                    <SaveButton
                      saving={saving}
                      onClick={saveWithdrawal}
                    />
                  </div>
                </SettingCard>
              )}

              {/* CONTACT */}

              {activeTab === "contact" && (
                <SettingCard>
                  <div className="p-5 sm:p-7">
                    <SectionHeader
                      eyebrow="Customer support"
                      title="Support channels"
                      description="Configure the official contact channels users can use when they need assistance."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                      <InputField
                        label="Support email"
                        value={contact.support_email}
                        onChange={(value) =>
                          setContact({
                            ...contact,
                            support_email: value,
                          })
                        }
                        placeholder="support@paynova.com"
                        type="email"
                      />

                      <InputField
                        label="Support phone"
                        value={contact.support_phone}
                        onChange={(value) =>
                          setContact({
                            ...contact,
                            support_phone: value,
                          })
                        }
                        placeholder="+234..."
                      />

                      <InputField
                        label="WhatsApp"
                        value={
                          contact.support_whatsapp
                        }
                        onChange={(value) =>
                          setContact({
                            ...contact,
                            support_whatsapp: value,
                          })
                        }
                        placeholder="WhatsApp number"
                      />

                      <InputField
                        label="Telegram"
                        value={
                          contact.support_telegram
                        }
                        onChange={(value) =>
                          setContact({
                            ...contact,
                            support_telegram: value,
                          })
                        }
                        placeholder="@PayNovaSupport"
                      />
                    </div>

                    <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-xs font-black text-gray-700">
                        Support consistency
                      </p>

                      <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
                        Use official PayNova support accounts
                        only. These details may be visible to
                        users throughout the platform.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-4 sm:px-7">
                    <SaveButton
                      saving={saving}
                      onClick={saveContact}
                    />
                  </div>
                </SettingCard>
              )}

              {/* SOCIAL */}

              {activeTab === "social" && (
                <SettingCard>
                  <div className="p-5 sm:p-7">
                    <SectionHeader
                      eyebrow="Public presence"
                      title="Social links"
                      description="Manage the official PayNova social media accounts and website shown to users."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                      <InputField
                        label="Telegram"
                        value={social.telegram_link}
                        onChange={(value) =>
                          setSocial({
                            ...social,
                            telegram_link: value,
                          })
                        }
                        placeholder="https://t.me/..."
                      />

                      <InputField
                        label="WhatsApp"
                        value={social.whatsapp_link}
                        onChange={(value) =>
                          setSocial({
                            ...social,
                            whatsapp_link: value,
                          })
                        }
                        placeholder="https://wa.me/..."
                      />

                      <InputField
                        label="Facebook"
                        value={social.facebook_link}
                        onChange={(value) =>
                          setSocial({
                            ...social,
                            facebook_link: value,
                          })
                        }
                        placeholder="https://facebook.com/..."
                      />

                      <InputField
                        label="Instagram"
                        value={social.instagram_link}
                        onChange={(value) =>
                          setSocial({
                            ...social,
                            instagram_link: value,
                          })
                        }
                        placeholder="https://instagram.com/..."
                      />

                      <InputField
                        label="TikTok"
                        value={social.tiktok_link}
                        onChange={(value) =>
                          setSocial({
                            ...social,
                            tiktok_link: value,
                          })
                        }
                        placeholder="https://tiktok.com/@..."
                      />

                      <InputField
                        label="X / Twitter"
                        value={social.twitter_link}
                        onChange={(value) =>
                          setSocial({
                            ...social,
                            twitter_link: value,
                          })
                        }
                        placeholder="https://x.com/..."
                      />

                      <div className="sm:col-span-2">
                        <InputField
                          label="Website"
                          value={social.website_url}
                          onChange={(value) =>
                            setSocial({
                              ...social,
                              website_url: value,
                            })
                          }
                          placeholder="https://paynova.com"
                        />
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-[#635BFF]/10 bg-[#635BFF]/[0.035] p-4">
                      <div className="flex gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#635BFF]/10 text-xs font-black text-[#635BFF]">
                          ↗
                        </div>

                        <div>
                          <p className="text-xs font-black text-gray-800">
                            Official links only
                          </p>

                          <p className="mt-1 text-xs font-medium leading-5 text-gray-500">
                            Double-check each URL before
                            publishing it. These links represent
                            PayNova publicly.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-5 py-4 sm:px-7">
                    <SaveButton
                      saving={saving}
                      onClick={saveSocial}
                    />
                  </div>
                </SettingCard>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}