"use client";

import { useEffect, useState } from "react";

import { getToken } from "@/lib/auth";

type UserProfile = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
};

type SettingsSection = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

const settingsSections: SettingsSection[] = [
  {
    id: "profile",
    title: "Profile",
    description: "Manage your personal information and account details.",
    icon: "◉",
  },
  {
    id: "security",
    title: "Security",
    description: "Protect your account and manage your password.",
    icon: "⌾",
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Choose how PayNova keeps you informed.",
    icon: "♢",
  },
  {
    id: "account",
    title: "Account",
    description: "View your account status and account information.",
    icon: "▣",
  },
];

function SettingsCard({
  section,
  active,
  onClick,
}: {
  section: SettingsSection;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group w-full rounded-2xl border p-4 text-left transition duration-200",
        active
          ? "border-[#635BFF]/30 bg-[#635BFF]/5 shadow-sm"
          : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm",
      ].join(" ")}
    >
      <div className="flex items-center gap-4">
        <div
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-black transition",
            active
              ? "bg-[#635BFF] text-white"
              : "bg-gray-100 text-gray-500 group-hover:bg-[#635BFF]/10 group-hover:text-[#635BFF]",
          ].join(" ")}
        >
          {section.icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-gray-950">
            {section.title}
          </p>

          <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
            {section.description}
          </p>
        </div>

        <span
          className={[
            "text-lg transition",
            active
              ? "text-[#635BFF]"
              : "text-gray-300 group-hover:translate-x-0.5 group-hover:text-gray-500",
          ].join(" ")}
        >
          →
        </span>
      </div>
    </button>
  );
}

function Toggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      aria-pressed={enabled}
      className={[
        "relative h-7 w-12 rounded-full transition",
        enabled ? "bg-[#635BFF]" : "bg-gray-200",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition",
          enabled ? "left-6" : "left-1",
        ].join(" ")}
      />
    </button>
  );
}

function ProfileSection({
  profile,
  onSaved,
}: {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}) {
  const [firstName, setFirstName] = useState(profile.first_name);
  const [lastName, setLastName] = useState(profile.last_name);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function saveProfile() {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error("Authentication session not found.");
      }

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to update your profile."
        );
      }

      onSaved({
        ...profile,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      });

      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Profile
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950">
          Personal information
        </h2>

        <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
          Keep your PayNova account information up to date.
        </p>
      </div>

      {message && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            First name
          </span>

          <input
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Last name
          </span>

          <input
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>
      </div>

      <div>
        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Email address
          </span>

          <input
            value={profile.email}
            disabled
            className="mt-2 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-500"
          />
        </label>

        <p className="mt-2 text-xs font-medium text-gray-400">
          Your email address is used for authentication and important
          PayNova notifications.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <div>
          <p className="text-sm font-black text-gray-900">
            Email verification
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {profile.is_verified
              ? "Your email address is verified."
              : "Your email address has not been verified."}
          </p>
        </div>

        <span
          className={[
            "rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider",
            profile.is_verified
              ? "bg-emerald-100 text-emerald-700"
              : "bg-orange-100 text-orange-700",
          ].join(" ")}
        >
          {profile.is_verified ? "Verified" : "Unverified"}
        </span>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={saveProfile}
          disabled={saving}
          className="rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}

function SecuritySection() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function changePassword() {
    try {
      setMessage("");
      setError("");

      if (!currentPassword || !newPassword || !confirmPassword) {
        setError("Please complete all password fields.");
        return;
      }

      if (newPassword.length < 8) {
        setError(
          "Your new password must contain at least 8 characters."
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        setError("The new passwords do not match.");
        return;
      }

      const token = getToken();

      if (!token) {
        throw new Error("Authentication session not found.");
      }

      setSaving(true);

      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to change your password."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Your password has been changed successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change your password."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Security
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950">
          Protect your account
        </h2>

        <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
          Update your password regularly to keep your account secure.
        </p>
      </div>

      {message && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-5">
        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Current password
          </span>

          <input
            type="password"
            value={currentPassword}
            onChange={(event) =>
              setCurrentPassword(event.target.value)
            }
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            New password
          </span>

          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Confirm new password
          </span>

          <input
            type="password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
            autoComplete="new-password"
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm font-black text-blue-900">
          Password recommendation
        </p>

        <p className="mt-1 text-xs font-medium leading-5 text-blue-700">
          Use a unique password containing a combination of uppercase
          and lowercase letters, numbers, and symbols.
        </p>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={changePassword}
          disabled={saving}
          className="rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Updating..." : "Update password"}
        </button>
      </div>
    </div>
  );
}

function NotificationsSection() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [transactionAlerts, setTransactionAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [taskNotifications, setTaskNotifications] = useState(true);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Notifications
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950">
          Notification preferences
        </h2>

        <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
          Control which updates you receive from PayNova.
        </p>
      </div>

      <div className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-5 p-5">
          <div>
            <p className="text-sm font-black text-gray-900">
              Email notifications
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
              Receive important PayNova updates through email.
            </p>
          </div>

          <Toggle
            enabled={emailNotifications}
            onChange={setEmailNotifications}
          />
        </div>

        <div className="flex items-center justify-between gap-5 p-5">
          <div>
            <p className="text-sm font-black text-gray-900">
              Transaction alerts
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
              Get notified when deposits, withdrawals, or payments
              change.
            </p>
          </div>

          <Toggle
            enabled={transactionAlerts}
            onChange={setTransactionAlerts}
          />
        </div>

        <div className="flex items-center justify-between gap-5 p-5">
          <div>
            <p className="text-sm font-black text-gray-900">
              Security alerts
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
              Receive alerts about important account security events.
            </p>
          </div>

          <Toggle
            enabled={securityAlerts}
            onChange={setSecurityAlerts}
          />
        </div>

        <div className="flex items-center justify-between gap-5 p-5">
          <div>
            <p className="text-sm font-black text-gray-900">
              Task notifications
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
              Receive updates about task submissions and rewards.
            </p>
          </div>

          <Toggle
            enabled={taskNotifications}
            onChange={setTaskNotifications}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
        <p className="text-sm font-black text-amber-900">
          Security notifications cannot be fully disabled
        </p>

        <p className="mt-1 text-xs font-medium leading-5 text-amber-700">
          PayNova may still send critical security messages when
          necessary to protect your account.
        </p>
      </div>
    </div>
  );
}

function AccountSection({
  profile,
}: {
  profile: UserProfile;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Account
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950">
          Account information
        </h2>

        <p className="mt-1 text-sm font-medium leading-6 text-gray-400">
          Review the current status of your PayNova account.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account ID
          </p>

          <p className="mt-2 text-lg font-black text-gray-950">
            #{profile.id}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account type
          </p>

          <p className="mt-2 text-lg font-black text-gray-950">
            {profile.role}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account status
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span
              className={[
                "h-2.5 w-2.5 rounded-full",
                profile.is_active
                  ? "bg-emerald-500"
                  : "bg-red-500",
              ].join(" ")}
            />

            <span className="text-lg font-black text-gray-950">
              {profile.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Verification
          </p>

          <p className="mt-2 text-lg font-black text-gray-950">
            {profile.is_verified ? "Verified" : "Pending"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
        <p className="text-sm font-black text-red-900">
          Need to close your account?
        </p>

        <p className="mt-1 text-xs font-medium leading-5 text-red-700">
          Contact PayNova support if you need to permanently close your
          account. Account closure should only be performed after your
          balance and pending transactions have been resolved.
        </p>

        <button
          type="button"
          className="mt-4 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-black text-red-600 transition hover:bg-red-100"
        >
          Contact support
        </button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeSection, setActiveSection] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error("Authentication session not found.");
        }

        const response = await fetch("/api/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.detail || "Unable to load your profile."
          );
        }

        setProfile(data as UserProfile);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-52 rounded-lg bg-gray-200" />
            <div className="h-5 w-80 rounded-lg bg-gray-100" />

            <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
              <div className="h-[420px] rounded-2xl bg-gray-100" />
              <div className="h-[520px] rounded-2xl bg-gray-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm font-black text-red-800">
              Settings unavailable
            </p>

            <p className="mt-1 text-sm font-medium text-red-600">
              {error || "Unable to load your account settings."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
              Account center
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
              Settings
            </h1>

            <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
              Manage your PayNova profile, security, notifications,
              and account preferences.
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1400px] gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
          <aside className="space-y-3">
            {settingsSections.map((section) => (
              <SettingsCard
                key={section.id}
                section={section}
                active={activeSection === section.id}
                onClick={() => setActiveSection(section.id)}
              />
            ))}
          </aside>

          <main className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            {activeSection === "profile" && (
              <ProfileSection
                profile={profile}
                onSaved={setProfile}
              />
            )}

            {activeSection === "security" && <SecuritySection />}

            {activeSection === "notifications" && (
              <NotificationsSection />
            )}

            {activeSection === "account" && (
              <AccountSection profile={profile} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}