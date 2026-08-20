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
      className={`relative h-7 w-12 rounded-full transition ${
        enabled ? "bg-[#635BFF]" : "bg-gray-300"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
      aria-label={enabled ? "Disable setting" : "Enable setting"}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
          enabled ? "left-6" : "left-1"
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
      />
    </div>
  );
}

function TextAreaField({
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
    <div>
      <label className="mb-2 block text-xs font-black uppercase tracking-[0.12em] text-gray-500">
        {label}
      </label>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={5}
        className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium leading-6 text-gray-900 outline-none transition placeholder:text-gray-300 focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10"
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
    <div className="mb-6">
      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-xl font-black tracking-tight text-gray-950">
        {title}
      </h2>

      <p className="mt-1 max-w-2xl text-sm font-medium leading-6 text-gray-400">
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
      className="rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {saving ? "Saving..." : "Save changes"}
    </button>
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

    const response = await fetch(
      `/api${endpoint}`,
      {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
        cache: "no-store",
      }
    );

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
        // Keep the default withdrawal state if the
        // optional settings lookup fails.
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
        "Contact settings updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update contact settings."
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
      icon: "⚙",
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
      label: "Social links",
      icon: "↗",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="border-b border-gray-200 bg-white">
          <div className="px-4 py-7 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1500px]">
              <div className="h-3 w-28 animate-pulse rounded bg-gray-200" />

              <div className="mt-3 h-10 w-72 animate-pulse rounded bg-gray-200" />

              <div className="mt-3 h-5 w-full max-w-xl animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        </div>

        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
              <div className="h-80 animate-pulse rounded-2xl bg-gray-100" />
              <div className="h-[500px] animate-pulse rounded-2xl bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* HEADER */}

      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#635BFF]" />

                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
                    Control center
                  </span>
                </div>

                <h1 className="text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  System Settings
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Configure PayNova&apos;s platform,
                  payment availability, maintenance mode,
                  support channels, and public links.
                </p>
              </div>

              <div
                className={`rounded-2xl border px-4 py-3 ${
                  maintenance.enabled
                    ? "border-amber-200 bg-amber-50"
                    : "border-emerald-200 bg-emerald-50"
                }`}
              >
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                  Platform status
                </p>

                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      maintenance.enabled
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />

                  <p
                    className={`text-sm font-black ${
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
      </div>

      {/* CONTENT */}

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1500px]">
          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 font-black text-red-600">
                  !
                </div>

                <div>
                  <p className="text-sm font-black text-red-800">
                    Settings update failed
                  </p>

                  <p className="mt-1 text-sm font-medium text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 font-black text-emerald-600">
                  ✓
                </div>

                <p className="text-sm font-black text-emerald-700">
                  {success}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
            {/* SIDEBAR */}

            <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
              <div className="px-3 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400">
                  Configuration
                </p>
              </div>

              <div className="space-y-1">
                {tabs.map((tab) => {
                  const active =
                    activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() =>
                        setActiveTab(tab.id)
                      }
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                        active
                          ? "bg-[#635BFF] text-white shadow-sm"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-950"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-gray-100 text-gray-500"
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
            </aside>

            {/* SETTINGS CONTENT */}

            <main className="min-w-0">
              {/* GENERAL */}

              {activeTab === "general" && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeader
                    eyebrow="General configuration"
                    title="Platform identity"
                    description="Control the public-facing platform name and announcement displayed across PayNova."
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
                    />

                    <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <div>
                        <p className="text-sm font-black text-gray-950">
                          Enable announcement
                        </p>

                        <p className="mt-1 text-xs font-medium text-gray-400">
                          Show the announcement to users.
                        </p>
                      </div>

                      <Toggle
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
                    </div>

                    <TextAreaField
                      label="Announcement"
                      value={general.announcement}
                      onChange={(value) =>
                        setGeneral({
                          ...general,
                          announcement: value,
                        })
                      }
                      placeholder="Enter a message you want users to see..."
                    />

                    <div className="flex justify-end border-t border-gray-100 pt-5">
                      <SaveButton
                        saving={saving}
                        onClick={saveGeneral}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* MAINTENANCE */}

              {activeTab === "maintenance" && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeader
                    eyebrow="Platform availability"
                    title="Maintenance mode"
                    description="Temporarily restrict normal platform activity while you perform maintenance or deploy updates."
                  />

                  <div
                    className={`mb-6 rounded-2xl border p-5 ${
                      maintenance.enabled
                        ? "border-amber-200 bg-amber-50"
                        : "border-emerald-200 bg-emerald-50"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-black text-gray-950">
                          Maintenance mode
                        </p>

                        <p className="mt-1 text-xs font-medium text-gray-500">
                          {maintenance.enabled
                            ? "The platform is currently marked as under maintenance."
                            : "The platform is currently operating normally."}
                        </p>
                      </div>

                      <Toggle
                        enabled={maintenance.enabled}
                        onChange={(value) =>
                          setMaintenance({
                            ...maintenance,
                            enabled: value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <TextAreaField
                    label="Maintenance message"
                    value={maintenance.message}
                    onChange={(value) =>
                      setMaintenance({
                        ...maintenance,
                        message: value,
                      })
                    }
                    placeholder="Enter the message users should see..."
                  />

                  <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
                    <SaveButton
                      saving={saving}
                      onClick={saveMaintenance}
                    />
                  </div>
                </section>
              )}

              {/* DEPOSIT */}

              {activeTab === "deposit" && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeader
                    eyebrow="Funding configuration"
                    title="Deposit settings"
                    description="Configure whether deposits are available and provide the bank details users should use."
                  />

                  <div className="mb-6 flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <div>
                      <p className="text-sm font-black text-gray-950">
                        Accept deposits
                      </p>

                      <p className="mt-1 text-xs font-medium text-gray-400">
                        Users can create new deposit requests.
                      </p>
                    </div>

                    <Toggle
                      enabled={deposit.enabled}
                      onChange={(value) =>
                        setDeposit({
                          ...deposit,
                          enabled: value,
                        })
                      }
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <InputField
                      label="Bank name"
                      value={deposit.bank_name || ""}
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
                        deposit.account_number || ""
                      }
                      onChange={(value) =>
                        setDeposit({
                          ...deposit,
                          account_number: value,
                        })
                      }
                      placeholder="Enter account number"
                    />
                  </div>

                  <div className="mt-5">
                    <TextAreaField
                      label="Deposit instructions"
                      value={deposit.instructions}
                      onChange={(value) =>
                        setDeposit({
                          ...deposit,
                          instructions: value,
                        })
                      }
                      placeholder="Tell users how to complete their deposit..."
                    />
                  </div>

                  <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
                    <SaveButton
                      saving={saving}
                      onClick={saveDeposit}
                    />
                  </div>
                </section>
              )}

              {/* WITHDRAWAL */}

              {activeTab === "withdrawal" && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeader
                    eyebrow="Payout configuration"
                    title="Withdrawal settings"
                    description="Control whether users can submit withdrawal requests."
                  />

                  <div
                    className={`rounded-2xl border p-5 ${
                      withdrawalEnabled
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-red-200 bg-red-50"
                    }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-black text-gray-950">
                          Withdrawals enabled
                        </p>

                        <p className="mt-1 max-w-xl text-xs font-medium leading-5 text-gray-500">
                          {withdrawalEnabled
                            ? "Users can currently submit withdrawal requests."
                            : "New withdrawal requests are currently disabled."}
                        </p>
                      </div>

                      <Toggle
                        enabled={withdrawalEnabled}
                        onChange={
                          setWithdrawalEnabled
                        }
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
                    <SaveButton
                      saving={saving}
                      onClick={saveWithdrawal}
                    />
                  </div>
                </section>
              )}

              {/* CONTACT */}

              {activeTab === "contact" && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeader
                    eyebrow="Customer support"
                    title="Support channels"
                    description="Configure the contact information users can use when they need help."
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

                  <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
                    <SaveButton
                      saving={saving}
                      onClick={saveContact}
                    />
                  </div>
                </section>
              )}

              {/* SOCIAL */}

              {activeTab === "social" && (
                <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeader
                    eyebrow="Public presence"
                    title="Social links"
                    description="Manage the official PayNova social media and website links displayed to users."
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

                  <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
                    <SaveButton
                      saving={saving}
                      onClick={saveSocial}
                    />
                  </div>
                </section>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}