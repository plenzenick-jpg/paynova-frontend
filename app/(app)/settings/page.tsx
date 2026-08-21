"use client";

import { useEffect, useMemo, useState } from "react";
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

type NotificationPreferences = {
  emailNotifications: boolean;
  transactionAlerts: boolean;
  securityAlerts: boolean;
  taskNotifications: boolean;
};

type SettingsSectionId =
  | "profile"
  | "security"
  | "notifications"
  | "account";

type SettingsSection = {
  id: SettingsSectionId;
  title: string;
  description: string;
  icon: string;
};

const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  emailNotifications: true,
  transactionAlerts: true,
  securityAlerts: true,
  taskNotifications: true,
};

const NOTIFICATION_STORAGE_KEY = "paynova_notification_preferences";

const settingsSections: SettingsSection[] = [
  {
    id: "profile",
    title: "Profile",
    description:
      "Manage your personal information and account details.",
    icon: "◉",
  },
  {
    id: "security",
    title: "Security",
    description:
      "Protect your account and manage your password.",
    icon: "⌾",
  },
  {
    id: "notifications",
    title: "Notifications",
    description:
      "Choose how PayNova keeps you informed.",
    icon: "♢",
  },
  {
    id: "account",
    title: "Account",
    description:
      "View your account status and account information.",
    icon: "▣",
  },
];

function getInitials(profile: UserProfile) {
  const first = profile.first_name?.trim()?.[0] || "";
  const last = profile.last_name?.trim()?.[0] || "";

  return `${first}${last}`.toUpperCase() || "PN";
}

function getNotificationPreferences(): NotificationPreferences {
  if (typeof window === "undefined") {
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }

  try {
    const stored = window.localStorage.getItem(
      NOTIFICATION_STORAGE_KEY,
    );

    if (!stored) {
      return DEFAULT_NOTIFICATION_PREFERENCES;
    }

    const parsed = JSON.parse(stored);

    return {
      ...DEFAULT_NOTIFICATION_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }
}

function saveNotificationPreferences(
  preferences: NotificationPreferences,
) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    NOTIFICATION_STORAGE_KEY,
    JSON.stringify(preferences),
  );
}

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
      aria-current={active ? "page" : undefined}
      className={[
        "group w-full rounded-2xl border p-4 text-left transition-all duration-200",
        "focus:outline-none focus:ring-4 focus:ring-[#635BFF]/10",
        active
          ? "border-[#635BFF]/25 bg-[#635BFF]/[0.055] shadow-[0_8px_30px_rgba(99,91,255,0.08)]"
          : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-[0_8px_25px_rgba(15,23,42,0.06)]",
      ].join(" ")}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-black transition-all",
            active
              ? "bg-[#635BFF] text-white shadow-[0_8px_18px_rgba(99,91,255,0.24)]"
              : "bg-gray-100 text-gray-500 group-hover:bg-[#635BFF]/10 group-hover:text-[#635BFF]",
          ].join(" ")}
        >
          {section.icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-gray-950">
            {section.title}
          </p>

          <p className="mt-1 line-clamp-2 text-xs font-medium leading-5 text-gray-400">
            {section.description}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={[
            "shrink-0 text-lg transition-all",
            active
              ? "translate-x-0 text-[#635BFF]"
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
  disabled = false,
  label,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      className={[
        "relative h-7 w-12 shrink-0 rounded-full transition-all duration-200",
        "focus:outline-none focus:ring-4 focus:ring-[#635BFF]/10",
        disabled
          ? "cursor-not-allowed opacity-50"
          : "cursor-pointer",
        enabled ? "bg-[#635BFF]" : "bg-gray-200",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow-[0_2px_7px_rgba(15,23,42,0.16)] transition-all duration-200",
          enabled ? "left-6" : "left-1",
        ].join(" ")}
      />
    </button>
  );
}

function StatusBadge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "green" | "orange" | "red" | "purple";
}) {
  const styles = {
    green:
      "bg-emerald-50 text-emerald-700 border-emerald-100",
    orange:
      "bg-orange-50 text-orange-700 border-orange-100",
    red: "bg-red-50 text-red-700 border-red-100",
    purple:
      "bg-[#635BFF]/10 text-[#635BFF] border-[#635BFF]/10",
  };

  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em]",
        styles[tone],
      ].join(" ")}
    >
      {children}
    </span>
  );
}

function MessageBox({
  type,
  message,
}: {
  type: "success" | "error";
  message: string;
}) {
  return (
    <div
      role="alert"
      className={[
        "rounded-2xl border px-4 py-3.5 text-sm font-bold",
        type === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-red-200 bg-red-50 text-red-700",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 text-base">
          {type === "success" ? "✓" : "!"}
        </span>

        <span>{message}</span>
      </div>
    </div>
  );
}

function ProfileSection({
  profile,
  onSaved,
}: {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}) {
  const [firstName, setFirstName] = useState(
    profile.first_name,
  );
  const [lastName, setLastName] = useState(
    profile.last_name,
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const hasChanges =
    firstName.trim() !== profile.first_name ||
    lastName.trim() !== profile.last_name;

  useEffect(() => {
    setFirstName(profile.first_name);
    setLastName(profile.last_name);
  }, [profile.first_name, profile.last_name]);

  async function saveProfile() {
    setMessage("");
    setError("");

    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();

    if (!cleanFirstName || !cleanLastName) {
      setError("First name and last name are required.");
      return;
    }

    if (cleanFirstName.length < 2) {
      setError(
        "First name must contain at least 2 characters.",
      );
      return;
    }

    if (cleanLastName.length < 2) {
      setError(
        "Last name must contain at least 2 characters.",
      );
      return;
    }

    if (!hasChanges) {
      setMessage("Your profile is already up to date.");
      return;
    }

    try {
      setSaving(true);

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found.",
        );
      }

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: cleanFirstName,
          last_name: cleanLastName,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to update your profile.",
        );
      }

      const updatedProfile: UserProfile = {
        ...profile,
        first_name: cleanFirstName,
        last_name: cleanLastName,
      };

      onSaved(updatedProfile);
      setMessage(
        "Your profile has been updated successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
              Profile
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
              Personal information
            </h2>

            <p className="mt-1 max-w-xl text-sm font-medium leading-6 text-gray-400">
              Keep your PayNova account information accurate
              and up to date.
            </p>
          </div>

          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-sm font-black text-[#635BFF] sm:flex">
            {getInitials(profile)}
          </div>
        </div>
      </div>

      {message && (
        <MessageBox type="success" message={message} />
      )}

      {error && <MessageBox type="error" message={error} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            First name
          </span>

          <input
            value={firstName}
            onChange={(event) => {
              setFirstName(event.target.value);
              setMessage("");
              setError("");
            }}
            autoComplete="given-name"
            maxLength={50}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Last name
          </span>

          <input
            value={lastName}
            onChange={(event) => {
              setLastName(event.target.value);
              setMessage("");
              setError("");
            }}
            autoComplete="family-name"
            maxLength={50}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
          />
        </label>
      </div>

      <div>
        <label className="block">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Email address
          </span>

          <div className="relative">
            <input
              value={profile.email}
              disabled
              className="mt-2 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3.5 pr-24 text-sm font-semibold text-gray-500"
            />

            <span className="absolute right-3 top-1/2 mt-1 -translate-y-1/2">
              <StatusBadge
                tone={
                  profile.is_verified
                    ? "green"
                    : "orange"
                }
              >
                {profile.is_verified
                  ? "Verified"
                  : "Pending"}
              </StatusBadge>
            </span>
          </div>
        </label>

        <p className="mt-2 text-xs font-medium leading-5 text-gray-400">
          Your email is used for authentication, receipts,
          and important PayNova account notifications.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-black text-gray-900">
              Email verification
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-gray-400">
              {profile.is_verified
                ? "Your email address is verified and ready for important account communications."
                : "Your email address has not been verified yet."}
            </p>
          </div>

          <StatusBadge
            tone={
              profile.is_verified
                ? "green"
                : "orange"
            }
          >
            {profile.is_verified
              ? "Verified"
              : "Unverified"}
          </StatusBadge>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-gray-400">
          {hasChanges
            ? "You have unsaved changes."
            : "Your profile is up to date."}
        </p>

        <button
          type="button"
          onClick={saveProfile}
          disabled={saving || !hasChanges}
          className="rounded-xl bg-[#635BFF] px-5 py-3.5 text-sm font-black text-white shadow-[0_8px_20px_rgba(99,91,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  showPassword,
  onToggleVisibility,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  showPassword: boolean;
  onToggleVisibility: () => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-black uppercase tracking-wider text-gray-500">
        {label}
      </span>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          autoComplete={autoComplete}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
        />

        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded-lg px-2 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400 transition hover:bg-gray-100 hover:text-[#635BFF] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

function PasswordStrength({
  password,
}: {
  password: string;
}) {
  const score = useMemo(() => {
    if (!password) return 0;

    let value = 0;

    if (password.length >= 8) value++;
    if (password.length >= 12) value++;
    if (/[a-z]/.test(password)) value++;
    if (/[A-Z]/.test(password)) value++;
    if (/[0-9]/.test(password)) value++;
    if (/[^A-Za-z0-9]/.test(password)) value++;

    if (value <= 2) return 1;
    if (value <= 4) return 2;

    return 3;
  }, [password]);

  const labels = {
    0: "Enter a password",
    1: "Weak password",
    2: "Good password",
    3: "Strong password",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-black text-gray-700">
          Password strength
        </p>

        <p
          className={[
            "text-[10px] font-black uppercase tracking-wider",
            score === 3
              ? "text-emerald-600"
              : score === 2
                ? "text-blue-600"
                : score === 1
                  ? "text-orange-600"
                  : "text-gray-400",
          ].join(" ")}
        >
          {labels[score as 0 | 1 | 2 | 3]}
        </p>
      </div>

      <div className="mt-3 flex gap-1.5">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className={[
              "h-1.5 flex-1 rounded-full transition",
              score >= item
                ? score === 3
                  ? "bg-emerald-500"
                  : score === 2
                    ? "bg-blue-500"
                    : "bg-orange-500"
                : "bg-gray-200",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}

function SecuritySection() {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] =
    useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);
  const [showNewPassword, setShowNewPassword] =
    useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const passwordsMatch =
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

  async function changePassword() {
    setMessage("");
    setError("");

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      setError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError(
        "Your new password must contain at least 8 characters.",
      );
      return;
    }

    if (newPassword === currentPassword) {
      setError(
        "Your new password must be different from your current password.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found.",
        );
      }

      const response = await fetch(
        "/api/auth/change-password",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        },
      );

      const data = await response.json().catch(
        () => null,
      );

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            "Unable to change your password.",
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage(
        "Your password has been changed successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change your password.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Security
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
          Protect your account
        </h2>

        <p className="mt-1 max-w-xl text-sm font-medium leading-6 text-gray-400">
          Keep your PayNova account secure by using a strong,
          unique password.
        </p>
      </div>

      {message && (
        <MessageBox type="success" message={message} />
      )}

      {error && <MessageBox type="error" message={error} />}

      <div className="space-y-5">
        <PasswordField
          label="Current password"
          value={currentPassword}
          onChange={(value) => {
            setCurrentPassword(value);
            setError("");
          }}
          autoComplete="current-password"
          showPassword={showCurrentPassword}
          onToggleVisibility={() =>
            setShowCurrentPassword((value) => !value)
          }
        />

        <PasswordField
          label="New password"
          value={newPassword}
          onChange={(value) => {
            setNewPassword(value);
            setError("");
          }}
          autoComplete="new-password"
          showPassword={showNewPassword}
          onToggleVisibility={() =>
            setShowNewPassword((value) => !value)
          }
        />

        <PasswordStrength password={newPassword} />

        <PasswordField
          label="Confirm new password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            setError("");
          }}
          autoComplete="new-password"
          showPassword={showConfirmPassword}
          onToggleVisibility={() =>
            setShowConfirmPassword((value) => !value)
          }
        />

        {confirmPassword && (
          <p
            className={[
              "text-xs font-bold",
              passwordsMatch
                ? "text-emerald-600"
                : "text-red-600",
            ].join(" ")}
          >
            {passwordsMatch
              ? "✓ Passwords match."
              : "Passwords do not match."}
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-black text-blue-700">
            i
          </div>

          <div>
            <p className="text-sm font-black text-blue-900">
              Security recommendation
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-blue-700">
              Use at least 8 characters with uppercase and
              lowercase letters, numbers, and symbols. Avoid
              reusing your PayNova password on other services.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={changePassword}
          disabled={saving}
          className="w-full rounded-xl bg-[#635BFF] px-5 py-3.5 text-sm font-black text-white shadow-[0_8px_20px_rgba(99,91,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
        >
          {saving ? "Updating..." : "Update password"}
        </button>
      </div>
    </div>
  );
}

function NotificationRow({
  title,
  description,
  enabled,
  onChange,
  disabled = false,
  required = false,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-5 p-5 transition hover:bg-gray-50/70">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-black text-gray-900">
            {title}
          </p>

          {required && (
            <span className="rounded-full bg-gray-100 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-gray-500">
              Required
            </span>
          )}
        </div>

        <p className="mt-1 max-w-xl text-xs font-medium leading-5 text-gray-400">
          {description}
        </p>
      </div>

      <Toggle
        enabled={enabled}
        onChange={onChange}
        disabled={disabled}
        label={`Toggle ${title}`}
      />
    </div>
  );
}

function NotificationsSection() {
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(
      DEFAULT_NOTIFICATION_PREFERENCES,
    );

  const [savedMessage, setSavedMessage] =
    useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPreferences(getNotificationPreferences());
  }, []);

  function updatePreference(
    key: keyof NotificationPreferences,
    value: boolean,
  ) {
    setPreferences((current) => {
      const updated = {
        ...current,
        [key]: value,
      };

      saveNotificationPreferences(updated);

      return updated;
    });

    setSavedMessage(
      "Notification preference saved.",
    );

    window.setTimeout(() => {
      setSavedMessage("");
    }, 2200);
  }

  async function savePreferences() {
    setSaving(true);

    saveNotificationPreferences(preferences);

    await new Promise((resolve) =>
      setTimeout(resolve, 350),
    );

    setSaving(false);
    setSavedMessage(
      "Your notification preferences are saved.",
    );

    window.setTimeout(() => {
      setSavedMessage("");
    }, 2500);
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Notifications
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
          Notification preferences
        </h2>

        <p className="mt-1 max-w-xl text-sm font-medium leading-6 text-gray-400">
          Choose which PayNova updates you want to receive.
        </p>
      </div>

      {savedMessage && (
        <MessageBox
          type="success"
          message={savedMessage}
        />
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <NotificationRow
          title="Email notifications"
          description="Receive important PayNova updates, account messages, and service communications through email."
          enabled={preferences.emailNotifications}
          onChange={(value) =>
            updatePreference(
              "emailNotifications",
              value,
            )
          }
        />

        <div className="border-t border-gray-100" />

        <NotificationRow
          title="Transaction alerts"
          description="Get notified when deposits, withdrawals, payments, or other wallet transactions change."
          enabled={preferences.transactionAlerts}
          onChange={(value) =>
            updatePreference(
              "transactionAlerts",
              value,
            )
          }
        />

        <div className="border-t border-gray-100" />

        <NotificationRow
          title="Security alerts"
          description="Receive important alerts about password changes, authentication, and other security events."
          enabled={preferences.securityAlerts}
          onChange={() =>
            updatePreference(
              "securityAlerts",
              true,
            )
          }
          disabled
          required
        />

        <div className="border-t border-gray-100" />

        <NotificationRow
          title="Task notifications"
          description="Receive updates about task submissions, verification results, rewards, and task activity."
          enabled={preferences.taskNotifications}
          onChange={(value) =>
            updatePreference(
              "taskNotifications",
              value,
            )
          }
        />
      </div>

      <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-sm font-black text-amber-700">
            !
          </div>

          <div>
            <p className="text-sm font-black text-amber-900">
              Security notifications stay enabled
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-amber-700">
              PayNova may send critical security messages when
              necessary to protect your account.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={savePreferences}
          disabled={saving}
          className="w-full rounded-xl bg-[#635BFF] px-5 py-3.5 text-sm font-black text-white shadow-[0_8px_20px_rgba(99,91,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
        >
          {saving ? "Saving..." : "Save preferences"}
        </button>
      </div>
    </div>
  );
}

function AccountSection({
  profile,
}: {
  profile: UserProfile;
}) {
  function contactSupport() {
    window.location.href =
      "mailto:support@paynova.com?subject=PayNova%20Account%20Support";
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          Account
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
          Account information
        </h2>

        <p className="mt-1 max-w-xl text-sm font-medium leading-6 text-gray-400">
          Review the current status and basic information
          associated with your PayNova account.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-gray-300 hover:bg-white">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account ID
          </p>

          <p className="mt-2 break-all text-xl font-black tracking-tight text-gray-950">
            #{profile.id}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-gray-300 hover:bg-white">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account type
          </p>

          <p className="mt-2 text-xl font-black capitalize tracking-tight text-gray-950">
            {profile.role}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-gray-300 hover:bg-white">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account status
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span
              className={[
                "h-2.5 w-2.5 rounded-full",
                profile.is_active
                  ? "bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]"
                  : "bg-red-500",
              ].join(" ")}
            />

            <span className="text-xl font-black tracking-tight text-gray-950">
              {profile.is_active
                ? "Active"
                : "Inactive"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 transition hover:border-gray-300 hover:bg-white">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Verification
          </p>

          <div className="mt-2">
            <StatusBadge
              tone={
                profile.is_verified
                  ? "green"
                  : "orange"
              }
            >
              {profile.is_verified
                ? "Verified"
                : "Pending"}
            </StatusBadge>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-black text-gray-900">
          Account email
        </p>

        <p className="mt-2 break-all text-sm font-semibold text-gray-600">
          {profile.email}
        </p>

        <p className="mt-2 text-xs font-medium leading-5 text-gray-400">
          This is the primary email associated with your
          PayNova account.
        </p>
      </div>

      <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-sm font-black text-red-700">
            !
          </div>

          <div>
            <p className="text-sm font-black text-red-900">
              Need to close your account?
            </p>

            <p className="mt-1 text-xs font-medium leading-5 text-red-700">
              Contact PayNova support if you need to permanently
              close your account. Account closure should only be
              performed after your balance and pending
              transactions have been resolved.
            </p>

            <button
              type="button"
              onClick={contactSupport}
              className="mt-4 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-black text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-500/10"
            >
              Contact support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        <div className="animate-pulse">
          <div className="h-3 w-28 rounded-full bg-gray-200" />
          <div className="mt-3 h-10 w-48 rounded-xl bg-gray-200" />
          <div className="mt-3 h-5 w-full max-w-2xl rounded-lg bg-gray-100" />

          <div className="mt-8 grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
            <div className="space-y-3">
              {Array.from({ length: 4 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="h-[94px] rounded-2xl bg-gray-100"
                  />
                ),
              )}
            </div>

            <div className="min-h-[550px] rounded-2xl bg-gray-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        <div className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-lg font-black text-red-600">
            !
          </div>

          <h1 className="mt-5 text-xl font-black tracking-tight text-gray-950">
            Settings unavailable
          </h1>

          <p className="mt-2 max-w-lg text-sm font-medium leading-6 text-gray-500">
            {message ||
              "We couldn't load your account settings. Please try again."}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-6 rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white transition hover:bg-[#5148e8] focus:outline-none focus:ring-4 focus:ring-[#635BFF]/10"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [profile, setProfile] =
    useState<UserProfile | null>(null);

  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>("profile");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        throw new Error(
          "Authentication session not found.",
        );
      }

      const response = await fetch("/api/profile", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json().catch(
        () => null,
      );

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            "Unable to load your profile.",
        );
      }

      if (!data || typeof data !== "object") {
        throw new Error(
          "Invalid profile response.",
        );
      }

      setProfile(data as UserProfile);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your profile.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProfile();
  }, []);

  if (loading) {
    return <SettingsSkeleton />;
  }

  if (error || !profile) {
    return (
      <SettingsError
        message={error}
        onRetry={loadProfile}
      />
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="px-4 py-7 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
                  Account center
                </p>

                <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-gray-950 sm:text-4xl">
                  Settings
                </h1>

                <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-gray-500">
                  Manage your PayNova profile, security,
                  notifications, and account preferences.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF] text-xs font-black text-white">
                  {getInitials(profile)}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-gray-900">
                    {profile.first_name}{" "}
                    {profile.last_name}
                  </p>

                  <p className="max-w-[180px] truncate text-xs font-medium text-gray-400">
                    {profile.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          <div className="mb-5 overflow-x-auto pb-1 lg:hidden">
            <div className="flex min-w-max gap-2">
              {settingsSections.map((section) => {
                const active =
                  activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() =>
                      setActiveSection(section.id)
                    }
                    className={[
                      "rounded-xl border px-4 py-2.5 text-xs font-black transition",
                      active
                        ? "border-[#635BFF] bg-[#635BFF] text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-900",
                    ].join(" ")}
                  >
                    {section.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
            <aside className="hidden space-y-3 lg:block">
              {settingsSections.map((section) => (
                <SettingsCard
                  key={section.id}
                  section={section}
                  active={
                    activeSection === section.id
                  }
                  onClick={() =>
                    setActiveSection(section.id)
                  }
                />
              ))}
            </aside>

            <main className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:p-7 lg:p-8">
              {activeSection === "profile" && (
                <ProfileSection
                  profile={profile}
                  onSaved={setProfile}
                />
              )}

              {activeSection === "security" && (
                <SecuritySection />
              )}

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
    </div>
  );
}