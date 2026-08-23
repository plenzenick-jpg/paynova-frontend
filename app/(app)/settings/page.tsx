"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
} from "react";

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
  firstName: string,
  lastName: string,
) {
  const first =
    firstName?.charAt(0) || "";

  const last =
    lastName?.charAt(0) || "";

  return (
    `${first}${last}`.toUpperCase() ||
    "U"
  );
}

function maskAccountNumber(
  accountNumber?: string | null,
) {
  if (!accountNumber) {
    return "Not configured";
  }

  if (accountNumber.length <= 4) {
    return accountNumber;
  }

  return `•••• •••• ${accountNumber.slice(-4)}`;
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

  return new Intl.DateTimeFormat(
    "en-NG",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(date);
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

  /* PROFILE FORM */

  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  /* WITHDRAWAL FORM */

  const [bankName, setBankName] =
    useState("");

  const [accountName, setAccountName] =
    useState("");

  const [accountNumber, setAccountNumber] =
    useState("");

  const [bankCode, setBankCode] =
    useState("");

  /* PASSWORD FORM */

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  /* ============================================================
     LOAD SETTINGS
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
        profileData.first_name,
      );

      setLastName(
        profileData.last_name,
      );

      setWithdrawalAccount(
        withdrawalData,
      );

      if (withdrawalData) {
        setBankName(
          withdrawalData.bank_name,
        );

        setAccountName(
          withdrawalData.account_name,
        );

        setAccountNumber(
          withdrawalData.account_number,
        );

        setBankCode(
          withdrawalData.bank_code || "",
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
     PROFILE
  ============================================================ */

  async function handleProfileSave() {
    const cleanFirstName =
      firstName.trim();

    const cleanLastName =
      lastName.trim();

    if (!cleanFirstName) {
      setError(
        "First name is required.",
      );
      return;
    }

    if (!cleanLastName) {
      setError(
        "Last name is required.",
      );
      return;
    }

    try {
      setSavingProfile(true);
      setError("");
      setSuccess("");

      const response =
        await updateMyProfile({
          first_name: cleanFirstName,
          last_name: cleanLastName,
        });

      setProfile(
        response.profile,
      );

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
     WITHDRAWAL ACCOUNT
  ============================================================ */

  async function handleWithdrawalSave() {
    const cleanBankName =
      bankName.trim();

    const cleanAccountName =
      accountName.trim();

    const cleanAccountNumber =
      accountNumber.trim();

    const cleanBankCode =
      bankCode.trim();

    if (!cleanBankName) {
      setError(
        "Bank name is required.",
      );
      return;
    }

    if (!cleanAccountName) {
      setError(
        "Account name is required.",
      );
      return;
    }

    if (!cleanAccountNumber) {
      setError(
        "Account number is required.",
      );
      return;
    }

    if (!/^\d+$/.test(cleanAccountNumber)) {
      setError(
        "Account number must contain only digits.",
      );
      return;
    }

    try {
      setSavingWithdrawal(true);
      setError("");
      setSuccess("");

      let updatedAccount:
        | WithdrawalAccount
        | null = null;

      if (withdrawalAccount) {
        updatedAccount =
          await updateWithdrawalAccount({
            account_name:
              cleanAccountName,
            account_number:
              cleanAccountNumber,
            bank_name:
              cleanBankName,
            bank_code:
              cleanBankCode || null,
          });
      } else {
        updatedAccount =
          await createWithdrawalAccount({
            account_name:
              cleanAccountName,
            account_number:
              cleanAccountNumber,
            bank_name:
              cleanBankName,
            bank_code:
              cleanBankCode || null,
          });
      }

      setWithdrawalAccount(
        updatedAccount,
      );

      setBankName(
        updatedAccount.bank_name,
      );

      setAccountName(
        updatedAccount.account_name,
      );

      setAccountNumber(
        updatedAccount.account_number,
      );

      setBankCode(
        updatedAccount.bank_code || "",
      );

      setSuccess(
        withdrawalAccount
          ? "Your withdrawal account was updated successfully."
          : "Your withdrawal account was added successfully.",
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

  async function handleDeleteWithdrawalAccount() {
    const confirmed =
      window.confirm(
        "Remove this withdrawal account? You will need to add another payout account before requesting a withdrawal.",
      );

    if (!confirmed) {
      return;
    }

    try {
      setSavingWithdrawal(true);
      setError("");
      setSuccess("");

      await deleteWithdrawalAccount();

      setWithdrawalAccount(
        null,
      );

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
      setError("");
      setSuccess("");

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
    const next = {
      ...notifications,
      [key]: !notifications[key],
    };

    setNotifications(next);

    try {
      setSavingNotifications(true);
      setError("");
      setSuccess("");

      const saved =
        await updateNotificationPreferences(
          next,
        );

      setNotifications(
        saved,
      );

      setSuccess(
        "Notification preferences updated.",
      );
    } catch (err) {
      setNotifications(
        notifications,
      );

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
    return (
      <SettingsLoading />
    );
  }

  const initials = profile
    ? getInitials(
        profile.first_name,
        profile.last_name,
      )
    : "U";

  return (
    <main className="min-h-screen bg-[#f6f7fb] text-slate-950">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="mb-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                Account
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                Settings
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Manage your profile, security, payout account,
                and notification preferences from one place.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex min-h-11 w-fit items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-black text-slate-600 shadow-sm transition hover:border-[#635BFF]/25 hover:text-[#635BFF]"
            >
              ← Back to dashboard
            </Link>
          </div>
        </header>

        {/* =====================================================
            ALERTS
        ===================================================== */}

        {error && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-600">
                !
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-red-900">
                  Something went wrong
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-red-700">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setError("")
                }
                className="ml-auto text-lg font-bold text-red-400 hover:text-red-600"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-black text-emerald-600">
                ✓
              </div>

              <div className="min-w-0">
                <p className="text-sm font-black text-emerald-900">
                  Settings updated
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-emerald-700">
                  {success}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSuccess("")
                }
                className="ml-auto text-lg font-bold text-emerald-400 hover:text-emerald-600"
                aria-label="Dismiss success"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* =====================================================
            PROFILE SUMMARY
        ===================================================== */}

        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="bg-slate-950 p-5 text-white sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#635BFF] to-[#4F46E5] text-lg font-black shadow-lg shadow-[#635BFF]/20">
                  {initials}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-black">
                      {profile?.first_name}{" "}
                      {profile?.last_name}
                    </h2>

                    {profile?.is_verified && (
                      <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-emerald-300">
                        Verified
                      </span>
                    )}
                  </div>

                  <p className="mt-1 break-all text-xs font-medium text-white/45">
                    {profile?.email}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-black text-white/45">
                      User #{profile?.id}
                    </span>

                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-black text-white/45">
                      {profile?.telegram_connected
                        ? `@${profile.telegram_username}`
                        : "Telegram not connected"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===================================================
              TABS
          =================================================== */}

          <div className="overflow-x-auto border-b border-slate-100">
            <nav className="flex min-w-max px-3 sm:px-5">
              <SettingsTab
                active={
                  activeTab ===
                  "profile"
                }
                label="Profile"
                onClick={() =>
                  setActiveTab(
                    "profile",
                  )
                }
              />

              <SettingsTab
                active={
                  activeTab ===
                  "security"
                }
                label="Security"
                onClick={() =>
                  setActiveTab(
                    "security",
                  )
                }
              />

              <SettingsTab
                active={
                  activeTab ===
                  "withdrawal"
                }
                label="Withdrawal account"
                onClick={() =>
                  setActiveTab(
                    "withdrawal",
                  )
                }
              />

              <SettingsTab
                active={
                  activeTab ===
                  "notifications"
                }
                label="Notifications"
                onClick={() =>
                  setActiveTab(
                    "notifications",
                  )
                }
              />
            </nav>
          </div>
        </section>

        {/* =====================================================
            PROFILE TAB
        ===================================================== */}

        {activeTab ===
          "profile" && (
          <section className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <SettingsSectionHeader
              eyebrow="Profile"
              title="Personal information"
              description="Update the name displayed on your PayNova account."
            />

            <div className="p-5 sm:p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  label="First name"
                  value={firstName}
                  onChange={
                    setFirstName
                  }
                  placeholder="Your first name"
                />

                <InputField
                  label="Last name"
                  value={lastName}
                  onChange={
                    setLastName
                  }
                  placeholder="Your last name"
                />

                <div className="sm:col-span-2">
                  <InputField
                    label="Email address"
                    value={
                      profile?.email ||
                      ""
                    }
                    onChange={() => {}}
                    disabled
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    Your email is managed through the
                    email verification process.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    void handleProfileSave()
                  }
                  disabled={
                    savingProfile
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-5 text-xs font-black text-white shadow-sm transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingProfile
                    ? "Saving..."
                    : "Save profile"}
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50 p-5 sm:p-7">
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-xs font-black text-blue-900">
                  Telegram connection
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-700">
                  {profile?.telegram_connected
                    ? `Your Telegram account is connected as @${profile.telegram_username}.`
                    : "Your Telegram account is not connected yet."}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            SECURITY TAB
        ===================================================== */}

        {activeTab ===
          "security" && (
          <section className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <SettingsSectionHeader
              eyebrow="Security"
              title="Change password"
              description="Keep your account protected with a strong password."
            />

            <div className="p-5 sm:p-7">
              <div className="max-w-2xl space-y-5">
                <InputField
                  label="Current password"
                  type="password"
                  value={
                    currentPassword
                  }
                  onChange={
                    setCurrentPassword
                  }
                  placeholder="Enter your current password"
                />

                <InputField
                  label="New password"
                  type="password"
                  value={
                    newPassword
                  }
                  onChange={
                    setNewPassword
                  }
                  placeholder="At least 8 characters"
                />

                <InputField
                  label="Confirm new password"
                  type="password"
                  value={
                    confirmPassword
                  }
                  onChange={
                    setConfirmPassword
                  }
                  placeholder="Repeat your new password"
                />

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-black text-amber-900">
                    Security reminder
                  </p>

                  <p className="mt-1 text-xs leading-5 text-amber-700">
                    Never share your password, PIN, OTP,
                    or security codes with anyone.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    void handlePasswordSave()
                  }
                  disabled={
                    savingPassword
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-5 text-xs font-black text-white transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingPassword
                    ? "Updating..."
                    : "Change password"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            WITHDRAWAL TAB
        ===================================================== */}

        {activeTab ===
          "withdrawal" && (
          <section className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <SettingsSectionHeader
              eyebrow="Payout account"
              title="Withdrawal account"
              description="This is the bank account PayNova will use for your approved withdrawals."
            />

            <div className="p-5 sm:p-7">
              {withdrawalAccount && (
                <div className="mb-6 rounded-[24px] border border-[#635BFF]/15 bg-gradient-to-br from-[#635BFF]/[0.06] to-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#635BFF]">
                        Current payout account
                      </p>

                      <p className="mt-2 text-lg font-black text-slate-950">
                        {withdrawalAccount.bank_name}
                      </p>

                      <p className="mt-1 text-xs font-bold text-slate-500">
                        {withdrawalAccount.account_name}
                      </p>

                      <p className="mt-1 font-mono text-sm font-black text-slate-700">
                        {maskAccountNumber(
                          withdrawalAccount.account_number,
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[9px] font-black uppercase tracking-wide ${
                          withdrawalAccount.is_verified
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {withdrawalAccount.is_verified
                          ? "Verified"
                          : "Verification pending"}
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-black uppercase tracking-wide text-slate-500">
                        Added{" "}
                        {formatDate(
                          withdrawalAccount.created_at,
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  label="Bank name"
                  value={bankName}
                  onChange={
                    setBankName
                  }
                  placeholder="e.g. Opay"
                />

                <InputField
                  label="Account name"
                  value={
                    accountName
                  }
                  onChange={
                    setAccountName
                  }
                  placeholder="Account holder name"
                />

                <InputField
                  label="Account number"
                  value={
                    accountNumber
                  }
                  onChange={(value) =>
                    setAccountNumber(
                      value.replace(
                        /\D/g,
                        "",
                      ),
                    )
                  }
                  placeholder="0123456789"
                  inputMode="numeric"
                />

                <InputField
                  label="Bank code"
                  value={bankCode}
                  onChange={
                    setBankCode
                  }
                  placeholder="Optional"
                />
              </div>

              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs font-black text-amber-900">
                  Important
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Changing your payout details can require
                  the account to be verified again. Make sure
                  these details belong to you before saving.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
                {withdrawalAccount ? (
                  <button
                    type="button"
                    onClick={() =>
                      void handleDeleteWithdrawalAccount()
                    }
                    disabled={
                      savingWithdrawal
                    }
                    className="min-h-11 rounded-xl border border-red-200 px-5 text-xs font-black text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Remove account
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={() =>
                    void handleWithdrawalSave()
                  }
                  disabled={
                    savingWithdrawal
                  }
                  className="min-h-11 rounded-xl bg-[#635BFF] px-5 text-xs font-black text-white shadow-lg shadow-[#635BFF]/15 transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingWithdrawal
                    ? "Saving..."
                    : withdrawalAccount
                      ? "Update payout account"
                      : "Add payout account"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            NOTIFICATIONS TAB
        ===================================================== */}

        {activeTab ===
          "notifications" && (
          <section className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <SettingsSectionHeader
              eyebrow="Notifications"
              title="Notification preferences"
              description="Choose the PayNova alerts you want to receive."
            />

            <div className="divide-y divide-slate-100 p-5 sm:p-7">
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
              />

              <PreferenceRow
                title="Transaction alerts"
                description="Get alerts about deposits, withdrawals, wallet activity, and payments."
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
                security
              />

              <PreferenceRow
                title="Task notifications"
                description="Receive updates about tasks, submissions, reviews, and rewards."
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
              />
            </div>
          </section>
        )}

        {/* =====================================================
            ACCOUNT FOOTER
        ===================================================== */}

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">
              Account status
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />

              <p className="text-sm font-black text-slate-900">
                Active account
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              Your PayNova account is currently active.
            </p>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400">
              Verification
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  profile?.is_verified
                    ? "bg-emerald-500"
                    : "bg-amber-500"
                }`}
              />

              <p className="text-sm font-black text-slate-900">
                {profile?.is_verified
                  ? "Verified account"
                  : "Verification pending"}
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              {profile?.is_verified
                ? "Your account verification has been completed."
                : "Some account features may require verification."}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

/* ============================================================
   SETTINGS TAB
============================================================ */

function SettingsTab({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative min-h-12 px-4 text-xs font-black transition ${
        active
          ? "text-[#635BFF]"
          : "text-slate-400 hover:text-slate-700"
      }`}
    >
      {label}

      {active && (
        <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-[#635BFF]" />
      )}
    </button>
  );
}

/* ============================================================
   SECTION HEADER
============================================================ */

function SettingsSectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-slate-100 px-5 py-5 sm:px-7 sm:py-6">
      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
        {eyebrow}
      </p>

      <h2 className="mt-2 text-lg font-black tracking-tight text-slate-950 sm:text-xl">
        {title}
      </h2>

      <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-400">
        {description}
      </p>
    </div>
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
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-black text-slate-700">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value,
          )
        }
        placeholder={placeholder}
        inputMode={inputMode}
        disabled={disabled}
        className={`mt-2 min-h-12 w-full rounded-xl border px-4 text-sm font-semibold outline-none transition ${
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
            : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-300 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
        }`}
      />
    </label>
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
  security = false,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
  security?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-5 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-black text-slate-950">
            {title}
          </p>

          {security && (
            <span className="rounded-full bg-amber-50 px-2 py-1 text-[8px] font-black uppercase tracking-wide text-amber-700">
              Important
            </span>
          )}
        </div>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-400">
          {description}
        </p>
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
            ? "bg-[#635BFF]"
            : "bg-slate-200"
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
   LOADING
============================================================ */

function SettingsLoading() {
  return (
    <main className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px] animate-pulse">
        <div className="h-3 w-20 rounded bg-slate-200" />

        <div className="mt-4 h-10 w-48 rounded-xl bg-slate-200" />

        <div className="mt-3 h-4 w-full max-w-xl rounded bg-slate-100" />

        <div className="mt-7 overflow-hidden rounded-[28px] border border-slate-200 bg-white">
          <div className="h-36 bg-slate-950" />

          <div className="h-14 border-b border-slate-100" />
        </div>

        <div className="mt-6 rounded-[28px] border border-slate-200 bg-white p-6">
          <div className="h-3 w-20 rounded bg-slate-200" />

          <div className="mt-3 h-6 w-48 rounded bg-slate-200" />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="h-12 rounded-xl bg-slate-100" />
            <div className="h-12 rounded-xl bg-slate-100" />
          </div>

          <div className="mt-5 h-12 rounded-xl bg-slate-100" />
        </div>
      </div>
    </main>
  );
}