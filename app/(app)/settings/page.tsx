"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronRight,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  Trash2,
  User,
  WalletCards,
  X,
} from "lucide-react";

import {
  changeMyPassword,
  createWithdrawalAccount,
  deleteWithdrawalAccount,
  getMyProfile,
  getNotificationPreferences,
  getWithdrawalAccount,
  updateMyProfile,
  updateNotificationPreferences,
  updateWithdrawalAccount,
  type NotificationPreferences,
  type Profile,
  type WithdrawalAccount,
} from "@/lib/api";

/* ============================================================
   TYPES
============================================================ */

type SettingsTab =
  | "profile"
  | "security"
  | "withdrawal"
  | "notifications";

/* ============================================================
   HELPERS
============================================================ */

function getInitials(
  firstName?: string,
  lastName?: string,
) {
  const first = firstName?.charAt(0) ?? "";
  const last = lastName?.charAt(0) ?? "";

  return `${first}${last}`.toUpperCase() || "U";
}

function maskAccountNumber(
  accountNumber?: string | null,
) {
  if (!accountNumber) {
    return "Not configured";
  }

  const clean = accountNumber.replace(/\s/g, "");

  if (clean.length <= 4) {
    return clean;
  }

  return `•••• •••• ${clean.slice(-4)}`;
}

function formatDate(
  value?: string | null,
) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/* ============================================================
   ICON
============================================================ */

type IconName =
  | "user"
  | "security"
  | "wallet"
  | "notifications"
  | "mail"
  | "check";

function Icon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );

    case "security":
      return (
        <svg {...common}>
          <path d="M12 3 20 6v5c0 5-3.2 8.5-8 10-4.8-1.5-8-5-8-10V6l8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "wallet":
      return (
        <svg {...common}>
          <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19a2 2 0 0 1 2 2v12H5a2 2 0 0 1-2-2V7.5Z" />
          <path d="M3 8h17" />
          <path d="M16 12h5v4h-5a2 2 0 1 1 0-4Z" />
        </svg>
      );

    case "notifications":
      return (
        <svg {...common}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
      );

    case "mail":
      return (
        <svg {...common}>
          <rect
            x="3"
            y="5"
            width="18"
            height="14"
            rx="2"
          />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4.5 4.5L19 7" />
        </svg>
      );

    default:
      return null;
  }
}

/* ============================================================
   PAGE
============================================================ */

export default function SettingsPage() {
  const [activeTab, setActiveTab] =
    useState<SettingsTab>("profile");

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [withdrawalAccount, setWithdrawalAccount] =
    useState<WithdrawalAccount | null>(null);

  const [notifications, setNotifications] =
    useState<NotificationPreferences>({
      emailNotifications: true,
      transactionAlerts: true,
      securityAlerts: true,
      taskNotifications: true,
    });

  const [loading, setLoading] =
    useState(true);

  const [savingProfile, setSavingProfile] =
    useState(false);

  const [savingWithdrawal, setSavingWithdrawal] =
    useState(false);

  const [savingNotifications, setSavingNotifications] =
    useState(false);

  const [savingPassword, setSavingPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  /* PROFILE */

  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  /* WITHDRAWAL */

  const [bankName, setBankName] =
    useState("");

  const [accountName, setAccountName] =
    useState("");

  const [accountNumber, setAccountNumber] =
    useState("");

  const [bankCode, setBankCode] =
    useState("");

  /* PASSWORD */

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  /* ============================================================
     LOAD
  ============================================================ */

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const [
        profileData,
        withdrawalData,
        notificationData,
      ] = await Promise.all([
        getMyProfile(),
        getWithdrawalAccount(),
        getNotificationPreferences(),
      ]);

      setProfile(profileData);

      setFirstName(
        profileData.first_name ?? "",
      );

      setLastName(
        profileData.last_name ?? "",
      );

      setWithdrawalAccount(
        withdrawalData,
      );

      if (withdrawalData) {
        setBankName(
          withdrawalData.bank_name ?? "",
        );

        setAccountName(
          withdrawalData.account_name ?? "",
        );

        setAccountNumber(
          withdrawalData.account_number ?? "",
        );

        setBankCode(
          withdrawalData.bank_code ?? "",
        );
      } else {
        setBankName("");
        setAccountName("");
        setAccountNumber("");
        setBankCode("");
      }

      setNotifications(
        notificationData,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your settings.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSettings();
  }, []);

  /* ============================================================
     FEEDBACK
  ============================================================ */

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  /* ============================================================
     PROFILE SAVE
  ============================================================ */

  async function handleProfileSave() {
    const cleanFirstName =
      firstName.trim();

    const cleanLastName =
      lastName.trim();

    clearMessages();

    if (!cleanFirstName) {
      setError("First name is required.");
      return;
    }

    if (!cleanLastName) {
      setError("Last name is required.");
      return;
    }

    try {
      setSavingProfile(true);

      const response =
        await updateMyProfile({
          first_name: cleanFirstName,
          last_name: cleanLastName,
        });

      setProfile(response.profile);

      setFirstName(
        response.profile.first_name,
      );

      setLastName(
        response.profile.last_name,
      );

      setSuccess(
        "Your profile was updated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  /* ============================================================
     WITHDRAWAL SAVE
     NOTE:
     No verification requirement.
  ============================================================ */

  async function handleWithdrawalSave() {
    const cleanBankName =
      bankName.trim();

    const cleanAccountName =
      accountName.trim();

    const cleanAccountNumber =
      accountNumber
        .trim()
        .replace(/\s/g, "");

    const cleanBankCode =
      bankCode.trim();

    clearMessages();

    if (!cleanBankName) {
      setError("Bank name is required.");
      return;
    }

    if (!cleanAccountName) {
      setError("Account name is required.");
      return;
    }

    if (!cleanAccountNumber) {
      setError("Account number is required.");
      return;
    }

    if (!/^\d{10}$/.test(cleanAccountNumber)) {
      setError(
        "Enter a valid 10-digit Nigerian bank account number.",
      );
      return;
    }

    try {
      setSavingWithdrawal(true);

      const payload = {
        account_name: cleanAccountName,
        account_number: cleanAccountNumber,
        bank_name: cleanBankName,
        bank_code:
          cleanBankCode || null,
      };

      const savedAccount =
        withdrawalAccount
          ? await updateWithdrawalAccount(
              payload,
            )
          : await createWithdrawalAccount(
              payload,
            );

      setWithdrawalAccount(
        savedAccount,
      );

      setBankName(
        savedAccount.bank_name ?? "",
      );

      setAccountName(
        savedAccount.account_name ?? "",
      );

      setAccountNumber(
        savedAccount.account_number ?? "",
      );

      setBankCode(
        savedAccount.bank_code ?? "",
      );

      setSuccess(
        withdrawalAccount
          ? "Your withdrawal account was updated successfully."
          : "Your withdrawal account was saved successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your withdrawal account.",
      );
    } finally {
      setSavingWithdrawal(false);
    }
  }

  /* ============================================================
     DELETE WITHDRAWAL
  ============================================================ */

  async function handleDeleteWithdrawalAccount() {
    const confirmed =
      window.confirm(
        "Remove this withdrawal account?",
      );

    if (!confirmed) {
      return;
    }

    try {
      setSavingWithdrawal(true);
      clearMessages();

      await deleteWithdrawalAccount();

      setWithdrawalAccount(null);
      setBankName("");
      setAccountName("");
      setAccountNumber("");
      setBankCode("");

      setSuccess(
        "Your withdrawal account was removed successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove your withdrawal account.",
      );
    } finally {
      setSavingWithdrawal(false);
    }
  }

  /* ============================================================
     PASSWORD
  ============================================================ */

  async function handlePasswordSave() {
    clearMessages();

    if (!currentPassword) {
      setError(
        "Enter your current password.",
      );
      return;
    }

    if (newPassword.length < 8) {
      setError(
        "Your new password must contain at least 8 characters.",
      );
      return;
    }

    if (
      newPassword !==
      confirmPassword
    ) {
      setError(
        "Your new passwords do not match.",
      );
      return;
    }

    try {
      setSavingPassword(true);

      await changeMyPassword({
        current_password:
          currentPassword,
        new_password:
          newPassword,
        confirm_password:
          confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccess(
        "Your password was changed successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change your password.",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  /* ============================================================
     NOTIFICATIONS
  ============================================================ */

  async function handleNotificationChange(
    key: keyof NotificationPreferences,
  ) {
    const previous =
      notifications;

    const next = {
      ...notifications,
      [key]: !notifications[key],
    };

    setNotifications(next);
    clearMessages();

    try {
      setSavingNotifications(true);

      const saved =
        await updateNotificationPreferences(
          next,
        );

      setNotifications(saved);

      setSuccess(
        "Notification preferences updated.",
      );
    } catch (err) {
      setNotifications(previous);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notification preferences.",
      );
    } finally {
      setSavingNotifications(false);
    }
  }

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return <SettingsLoading />;
  }

  const initials = getInitials(
    profile?.first_name,
    profile?.last_name,
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050b14] text-[#0b1728]">
      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-120px] top-[-120px] h-[340px] w-[340px] rounded-full bg-[#12365e]/25 blur-[110px]" />

        <div className="absolute right-[-120px] top-[35%] h-[320px] w-[320px] rounded-full bg-[#102d50]/20 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto min-h-screen w-full max-w-[1180px] bg-[#f5f7fa] px-4 pb-12 pt-5 sm:px-5 sm:pt-7 lg:px-7 lg:pt-8">
        {/* ========================================================
            HEADER
        ======================================================== */}

        <header className="mb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#55708c]">
                Account
              </p>

              <h1 className="mt-1 text-[28px] font-black tracking-[-0.05em] text-[#0b1f3a] sm:text-[34px]">
                Settings
              </h1>

              <p className="mt-1 max-w-xl text-xs leading-5 text-[#7b8c9d] sm:text-sm">
                Manage your PayNova profile, security,
                payout account and notifications.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#dce3eb] bg-white px-4 text-[10px] font-black text-[#49627b] shadow-sm transition hover:border-[#b8c8d8] hover:text-[#0b1f3a]"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">
                Dashboard
              </span>
            </Link>
          </div>
        </header>

        {/* ========================================================
            ALERTS
        ======================================================== */}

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

        {/* ========================================================
            PROFILE HERO
        ======================================================== */}

        <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_14px_45px_rgba(15,35,58,.07)]">
          <div className="relative overflow-hidden bg-[#0b1f3a] p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#285b8f]/25 blur-[80px]" />

            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-48 w-48 rounded-full bg-[#557da8]/15 blur-[70px]" />

            <div className="relative flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-white/10 text-lg font-black text-white ring-1 ring-white/10">
                {initials}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-black text-white sm:text-xl">
                    {profile?.first_name}{" "}
                    {profile?.last_name}
                  </h2>

                  {profile?.is_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[8px] font-black uppercase tracking-wide text-emerald-300">
                      <Check size={10} />
                      Verified
                    </span>
                  )}
                </div>

                <p className="mt-1 truncate text-xs text-white/40">
                  {profile?.email}
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[8px] font-black text-white/45">
                    User #{profile?.id}
                  </span>

                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[8px] font-black text-white/45">
                    {profile?.telegram_connected
                      ? `@${profile.telegram_username}`
                      : "Telegram not connected"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ======================================================
              TABS
          ====================================================== */}

          <div className="overflow-x-auto border-b border-[#edf0f3] bg-white">
            <div className="flex min-w-max px-2 sm:px-4">
              <SettingsTab
                active={
                  activeTab === "profile"
                }
                label="Profile"
                icon="user"
                onClick={() =>
                  setActiveTab("profile")
                }
              />

              <SettingsTab
                active={
                  activeTab === "security"
                }
                label="Security"
                icon="security"
                onClick={() =>
                  setActiveTab("security")
                }
              />

              <SettingsTab
                active={
                  activeTab === "withdrawal"
                }
                label="Withdrawal"
                icon="wallet"
                onClick={() =>
                  setActiveTab("withdrawal")
                }
              />

              <SettingsTab
                active={
                  activeTab === "notifications"
                }
                label="Notifications"
                icon="notifications"
                onClick={() =>
                  setActiveTab("notifications")
                }
              />
            </div>
          </div>
        </section>

        {/* ========================================================
            PROFILE
        ======================================================== */}

        {activeTab === "profile" && (
          <SettingsCard
            eyebrow="Profile"
            title="Personal information"
            description="Update the personal details associated with your PayNova account."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="First name"
                value={firstName}
                onChange={setFirstName}
                placeholder="First name"
              />

              <InputField
                label="Last name"
                value={lastName}
                onChange={setLastName}
                placeholder="Last name"
              />

              <div className="sm:col-span-2">
                <InputField
                  label="Email address"
                  value={
                    profile?.email ?? ""
                  }
                  onChange={() => {}}
                  disabled
                />

                <p className="mt-2 text-[10px] leading-5 text-[#9aa6b3]">
                  Your email address is managed through
                  PayNova's account verification system.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#dce5ed] bg-[#f7f9fb] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#3176b5]">
                  <Mail size={16} />
                </div>

                <div>
                  <p className="text-xs font-black text-[#213951]">
                    Email status
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-[#8797a7]">
                    {profile?.is_verified
                      ? "Your email address is verified and protected."
                      : "Your email address has not been fully verified yet."}
                  </p>
                </div>
              </div>
            </div>

            <SaveButton
              loading={savingProfile}
              onClick={() =>
                void handleProfileSave()
              }
            >
              Save profile
            </SaveButton>
          </SettingsCard>
        )}

        {/* ========================================================
            SECURITY
        ======================================================== */}

        {activeTab === "security" && (
          <SettingsCard
            eyebrow="Security"
            title="Protect your account"
            description="Change your password and keep your PayNova credentials secure."
          >
            <div className="max-w-2xl space-y-4">
              <InputField
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
                placeholder="Current password"
              />

              <InputField
                label="New password"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="At least 8 characters"
              />

              <InputField
                label="Confirm new password"
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Repeat your new password"
              />

              <div className="rounded-2xl border border-[#dce5ed] bg-[#f7f9fb] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3fb] text-[#3176b5]">
                    <ShieldCheck size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-black text-[#213951]">
                      Security reminder
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-[#8797a7]">
                      Never share your password, OTP,
                      PIN or verification codes with
                      anyone.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <SaveButton
              loading={savingPassword}
              onClick={() =>
                void handlePasswordSave()
              }
            >
              Change password
            </SaveButton>
          </SettingsCard>
        )}

        {/* ========================================================
            WITHDRAWAL
        ======================================================== */}

        {activeTab === "withdrawal" && (
          <SettingsCard
            eyebrow="Payout account"
            title="Withdrawal account"
            description="Save the bank account that should receive your PayNova withdrawals."
          >
            {withdrawalAccount && (
              <div className="relative overflow-hidden rounded-[24px] border border-[#dce4ec] bg-[#eef3f8] p-5">
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#cdddec] blur-3xl" />

                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b1f3a] text-white">
                        <WalletCards size={18} />
                      </div>

                      <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#71859a]">
                          Saved payout account
                        </p>

                        <p className="mt-1 text-sm font-black text-[#0b1f3a]">
                          {withdrawalAccount.bank_name}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[8px] font-black uppercase tracking-wide text-emerald-700">
                      Active
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <SavedDetail
                      label="Account name"
                      value={
                        withdrawalAccount.account_name
                      }
                    />

                    <SavedDetail
                      label="Account number"
                      value={maskAccountNumber(
                        withdrawalAccount.account_number,
                      )}
                    />

                    <SavedDetail
                      label="Bank code"
                      value={
                        withdrawalAccount.bank_code ||
                        "Not provided"
                      }
                    />
                  </div>

                  <p className="mt-4 text-[9px] font-medium text-[#8596a7]">
                    Added{" "}
                    {formatDate(
                      withdrawalAccount.created_at,
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <InputField
                label="Bank name"
                value={bankName}
                onChange={setBankName}
                placeholder="e.g. Access Bank"
              />

              <InputField
                label="Account name"
                value={accountName}
                onChange={setAccountName}
                placeholder="Account holder name"
              />

              <InputField
                label="Account number"
                value={accountNumber}
                onChange={(value) =>
                  setAccountNumber(
                    value
                      .replace(/\D/g, "")
                      .slice(0, 10),
                  )
                }
                placeholder="10-digit account number"
                inputMode="numeric"
              />

              <InputField
                label="Bank code"
                value={bankCode}
                onChange={setBankCode}
                placeholder="Optional"
                inputMode="numeric"
              />
            </div>

            <div className="mt-5 rounded-2xl border border-[#dce5ed] bg-[#f7f9fb] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#55708c] shadow-sm">
                  <ShieldCheck size={16} />
                </div>

                <div>
                  <p className="text-xs font-black text-[#213951]">
                    Payout details
                  </p>

                  <p className="mt-1 text-[10px] leading-5 text-[#8797a7]">
                    Make sure the details belong to the
                    account you want PayNova to send
                    withdrawals to. No separate payout
                    verification step is required here.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-[#edf0f3] pt-5 sm:flex-row sm:items-center sm:justify-between">
              {withdrawalAccount ? (
                <button
                  type="button"
                  onClick={() =>
                    void handleDeleteWithdrawalAccount()
                  }
                  disabled={
                    savingWithdrawal
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 text-xs font-black text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={15} />
                  Remove account
                </button>
              ) : (
                <div />
              )}

              <SaveButton
                loading={savingWithdrawal}
                onClick={() =>
                  void handleWithdrawalSave()
                }
              >
                {withdrawalAccount
                  ? "Update payout account"
                  : "Save payout account"}
              </SaveButton>
            </div>
          </SettingsCard>
        )}

        {/* ========================================================
            NOTIFICATIONS
        ======================================================== */}

        {activeTab === "notifications" && (
          <SettingsCard
            eyebrow="Notifications"
            title="Stay informed"
            description="Choose which PayNova notifications you want to receive."
          >
            <div className="divide-y divide-[#edf0f3]">
              <PreferenceRow
                title="Email notifications"
                description="Receive important PayNova updates by email."
                checked={
                  notifications.emailNotifications
                }
                disabled={
                  savingNotifications
                }
                onChange={() =>
                  void handleNotificationChange(
                    "emailNotifications",
                  )
                }
                icon="mail"
              />

              <PreferenceRow
                title="Transaction alerts"
                description="Get alerts about deposits, withdrawals, payments and wallet activity."
                checked={
                  notifications.transactionAlerts
                }
                disabled={
                  savingNotifications
                }
                onChange={() =>
                  void handleNotificationChange(
                    "transactionAlerts",
                  )
                }
                icon="wallet"
              />

              <PreferenceRow
                title="Security alerts"
                description="Receive important notices about account security and sensitive activity."
                checked={
                  notifications.securityAlerts
                }
                disabled={
                  savingNotifications
                }
                onChange={() =>
                  void handleNotificationChange(
                    "securityAlerts",
                  )
                }
                icon="security"
                important
              />

              <PreferenceRow
                title="Task notifications"
                description="Receive updates about tasks, submissions, reviews and rewards."
                checked={
                  notifications.taskNotifications
                }
                disabled={
                  savingNotifications
                }
                onChange={() =>
                  void handleNotificationChange(
                    "taskNotifications",
                  )
                }
                icon="notifications"
              />
            </div>
          </SettingsCard>
        )}

        {/* ========================================================
            ACCOUNT STATUS
        ======================================================== */}

        <section className="mt-5 grid gap-3 sm:grid-cols-2">
          <StatusCard
            label="Account status"
            value="Active account"
            description="Your PayNova account is currently active."
            icon={
              <Check
                size={17}
              />
            }
            tone="green"
          />

          <StatusCard
            label="Verification"
            value={
              profile?.is_verified
                ? "Verified account"
                : "Verification pending"
            }
            description={
              profile?.is_verified
                ? "Your account verification has been completed."
                : "Your email verification is still pending."
            }
            icon={
              <ShieldCheck
                size={17}
              />
            }
            tone={
              profile?.is_verified
                ? "green"
                : "amber"
            }
          />
        </section>

        {/* ========================================================
            MOBILE FOOTER SPACE
        ======================================================== */}

        <div className="h-16 lg:hidden" />
      </div>
    </main>
  );
}

/* ============================================================
   SETTINGS CARD
============================================================ */

function SettingsCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-5 overflow-hidden rounded-[28px] border border-[#dfe5eb] bg-white shadow-[0_8px_30px_rgba(15,35,58,.045)]">
      <div className="border-b border-[#edf0f3] px-5 py-5 sm:px-6 sm:py-6">
        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#55708c]">
          {eyebrow}
        </p>

        <div className="mt-1 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-black tracking-[-0.035em] text-[#0b1f3a]">
              {title}
            </h2>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-[#8797a7] sm:text-sm">
              {description}
            </p>
          </div>

          <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#edf2f7] text-[#55708c] sm:flex">
            <ChevronRight size={16} />
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}

/* ============================================================
   SETTINGS TAB
============================================================ */

function SettingsTab({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: IconName;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex min-h-[56px] items-center gap-2 px-4 text-[10px] font-black transition ${
        active
          ? "text-[#0b1f3a]"
          : "text-[#8b99a8] hover:text-[#314861]"
      }`}
    >
      <Icon
        name={icon}
        size={14}
      />

      <span>{label}</span>

      {active && (
        <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#285b8f]" />
      )}
    </button>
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
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?:
    | React.HTMLAttributes<HTMLInputElement>["inputMode"];
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-black uppercase tracking-[0.11em] text-[#65778a]">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        placeholder={placeholder}
        inputMode={inputMode}
        disabled={disabled}
        className={`mt-2 min-h-12 w-full rounded-2xl border px-4 text-sm font-semibold outline-none transition ${
          disabled
            ? "cursor-not-allowed border-[#e0e6ec] bg-[#f1f4f7] text-[#a0acb7]"
            : "border-[#dce3eb] bg-[#f7f9fb] text-[#162c43] placeholder:text-[#b1bac4] hover:border-[#c5d1dd] focus:border-[#285b8f] focus:bg-white focus:ring-4 focus:ring-[#285b8f]/10"
        }`}
      />
    </label>
  );
}

/* ============================================================
   SAVED DETAIL
============================================================ */

function SavedDetail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#d8e1e9] bg-white/70 p-3">
      <p className="text-[8px] font-black uppercase tracking-[0.12em] text-[#8b99a8]">
        {label}
      </p>

      <p className="mt-1 break-words text-xs font-black text-[#19324b]">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   SAVE BUTTON
============================================================ */

function SaveButton({
  children,
  loading,
  onClick,
}: {
  children: ReactNode;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <div className="mt-5 flex justify-end border-t border-[#edf0f3] pt-5">
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0b1f3a] px-5 text-xs font-black text-white shadow-[0_7px_20px_rgba(11,31,58,.12)] transition hover:bg-[#12345c] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save size={14} />

        {loading
          ? "Saving..."
          : children}
      </button>
    </div>
  );
}

/* ============================================================
   PREFERENCE ROW
============================================================ */

function PreferenceRow({
  title,
  description,
  checked,
  disabled,
  onChange,
  icon,
  important = false,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  icon: IconName;
  important?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-5 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            checked
              ? "bg-[#eaf3fb] text-[#3176b5]"
              : "bg-[#f0f3f6] text-[#8b99a8]"
          }`}
        >
          <Icon
            name={icon}
            size={16}
          />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-black text-[#19324b]">
              {title}
            </p>

            {important && (
              <span className="rounded-full bg-[#fff4e2] px-2 py-1 text-[8px] font-black uppercase tracking-wide text-[#a96b20]">
                Important
              </span>
            )}
          </div>

          <p className="mt-1 max-w-2xl text-[10px] leading-5 text-[#8a98a7] sm:text-xs">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        onClick={onChange}
        className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition ${
          checked
            ? "bg-[#285b8f]"
            : "bg-[#dfe5eb]"
        } ${
          disabled
            ? "cursor-not-allowed opacity-50"
            : ""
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
   STATUS CARD
============================================================ */

function StatusCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
  tone: "green" | "amber";
}) {
  const styles =
    tone === "green"
      ? {
          icon: "bg-[#eaf5ef] text-[#32825a]",
          dot: "bg-[#32825a]",
        }
      : {
          icon: "bg-[#fff3e5] text-[#bc6f24]",
          dot: "bg-[#bc6f24]",
        };

  return (
    <div className="rounded-[23px] border border-[#dfe5eb] bg-white p-5 shadow-[0_6px_22px_rgba(15,35,58,.04)]">
      <p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#8797a7]">
        {label}
      </p>

      <div className="mt-3 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles.icon}`}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${styles.dot}`}
            />

            <p className="text-sm font-black text-[#19324b]">
              {value}
            </p>
          </div>

          <p className="mt-1 text-[10px] leading-5 text-[#92a0ad]">
            {description}
          </p>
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
  type: "error" | "success";
  message: string;
  onClose: () => void;
}) {
  const error =
    type === "error";

  return (
    <div
      role={
        error
          ? "alert"
          : "status"
      }
      className={`mb-5 rounded-2xl border p-4 ${
        error
          ? "border-red-200 bg-red-50"
          : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
            error
              ? "bg-red-100 text-red-600"
              : "bg-emerald-100 text-emerald-600"
          }`}
        >
          {error ? (
            <X size={16} />
          ) : (
            <Check size={16} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={`text-xs font-black ${
              error
                ? "text-red-900"
                : "text-emerald-900"
            }`}
          >
            {error
              ? "Something went wrong"
              : "Settings updated"}
          </p>

          <p
            className={`mt-1 text-[10px] leading-5 ${
              error
                ? "text-red-700"
                : "text-emerald-700"
            }`}
          >
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`rounded-lg p-1 ${
            error
              ? "text-red-400 hover:bg-red-100"
              : "text-emerald-400 hover:bg-emerald-100"
          }`}
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function SettingsLoading() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#050b14]">
      <div className="mx-auto min-h-screen w-full max-w-[1180px] bg-[#f5f7fa] px-4 pb-12 pt-5 sm:px-5 sm:pt-7 lg:px-7">
        <div className="animate-pulse">
          <div className="h-3 w-16 rounded bg-[#dce3eb]" />

          <div className="mt-3 h-9 w-44 rounded-xl bg-[#dce3eb]" />

          <div className="mt-2 h-4 w-full max-w-xl rounded bg-[#e8edf2]" />

          <div className="mt-6 overflow-hidden rounded-[28px] bg-white">
            <div className="h-32 bg-[#0b1f3a]" />

            <div className="h-14 border-b border-[#edf0f3]" />
          </div>

          <div className="mt-5 rounded-[28px] bg-white p-6">
            <div className="h-3 w-20 rounded bg-[#dce3eb]" />

            <div className="mt-3 h-7 w-52 rounded bg-[#dce3eb]" />

            <div className="mt-2 h-4 w-full max-w-xl rounded bg-[#edf0f3]" />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="h-12 rounded-2xl bg-[#edf0f3]" />
              <div className="h-12 rounded-2xl bg-[#edf0f3]" />
            </div>

            <div className="mt-5 h-11 w-32 rounded-xl bg-[#dce3eb]" />
          </div>
        </div>
      </div>
    </main>
  );
}