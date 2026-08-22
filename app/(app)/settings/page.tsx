"use client";

import { useEffect, useMemo, useState } from "react";
import { getToken } from "@/lib/auth";

/* ============================================================
   TYPES
============================================================ */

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
  icon: React.ReactNode;
};

/* ============================================================
   CONSTANTS
============================================================ */

const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  emailNotifications: true,
  transactionAlerts: true,
  securityAlerts: true,
  taskNotifications: true,
};

const settingsSections: SettingsSection[] = [
  {
    id: "profile",
    title: "Profile",
    description: "Manage your personal information and account details.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 21a8 8 0 0 0-16 0" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: "security",
    title: "Security",
    description: "Protect your account and manage your password.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M12 14v2" />
      </svg>
    ),
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Choose how PayNova keeps you informed.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </svg>
    ),
  },
  {
    id: "account",
    title: "Account",
    description: "View your account status and information.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 10v6" />
        <circle cx="12" cy="7" r=".7" fill="currentColor" />
      </svg>
    ),
  },
];

/* ============================================================
   API
============================================================ */

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(
      data?.detail ||
        data?.message ||
        "Something went wrong. Please try again.",
    );
  }

  return data as T;
}

/* ============================================================
   HELPERS
============================================================ */

function getInitials(profile: UserProfile) {
  const first = profile.first_name?.trim()?.[0] || "";
  const last = profile.last_name?.trim()?.[0] || "";

  return `${first}${last}`.toUpperCase() || "PN";
}

function getDisplayRole(role: string) {
  return role
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/* ============================================================
   MESSAGE
============================================================ */

function MessageBox({
  type,
  message,
}: {
  type: "success" | "error";
  message: string;
}) {
  const success = type === "success";

  return (
    <div
      role="alert"
      className={[
        "rounded-2xl border px-4 py-3.5",
        success
          ? "border-emerald-200 bg-emerald-50"
          : "border-red-200 bg-red-50",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <div
          className={[
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black",
            success
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-700",
          ].join(" ")}
        >
          {success ? "✓" : "!"}
        </div>

        <p
          className={[
            "pt-1 text-sm font-bold leading-5",
            success ? "text-emerald-700" : "text-red-700",
          ].join(" ")}
        >
          {message}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "green" | "orange" | "red" | "purple";
}) {
  const styles = {
    green: "border-emerald-100 bg-emerald-50 text-emerald-700",
    orange: "border-orange-100 bg-orange-50 text-orange-700",
    red: "border-red-100 bg-red-50 text-red-700",
    purple: "border-[#635BFF]/10 bg-[#635BFF]/10 text-[#635BFF]",
  };

  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-3 py-1.5",
        "text-[10px] font-black uppercase tracking-[0.12em]",
        styles[tone],
      ].join(" ")}
    >
      {children}
    </span>
  );
}

/* ============================================================
   SETTINGS CARD
============================================================ */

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
        "group w-full rounded-2xl border p-4 text-left",
        "transition-all duration-200",
        "focus:outline-none focus:ring-4 focus:ring-[#635BFF]/10",
        active
          ? "border-[#635BFF]/20 bg-[#635BFF]/[0.055] shadow-[0_12px_30px_rgba(99,91,255,0.08)]"
          : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-[0_12px_30px_rgba(15,23,42,0.06)]",
      ].join(" ")}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={[
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all",
            active
              ? "bg-[#635BFF] text-white shadow-[0_8px_20px_rgba(99,91,255,0.22)]"
              : "bg-gray-100 text-gray-500 group-hover:bg-[#635BFF]/10 group-hover:text-[#635BFF]",
          ].join(" ")}
        >
          <span className="h-5 w-5">{section.icon}</span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-gray-950">
            {section.title}
          </p>

          <p className="mt-1 line-clamp-2 text-xs font-medium leading-5 text-gray-400">
            {section.description}
          </p>
        </div>

        <svg
          className={[
            "h-4 w-4 shrink-0 transition-all",
            active
              ? "text-[#635BFF]"
              : "text-gray-300 group-hover:translate-x-0.5 group-hover:text-gray-500",
          ].join(" ")}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </div>
    </button>
  );
}

/* ============================================================
   TOGGLE
============================================================ */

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
        "relative h-7 w-12 shrink-0 rounded-full",
        "transition-all duration-200",
        "focus:outline-none focus:ring-4 focus:ring-[#635BFF]/10",
        disabled
          ? "cursor-not-allowed opacity-50"
          : "cursor-pointer",
        enabled ? "bg-[#635BFF]" : "bg-gray-200",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-1 h-5 w-5 rounded-full bg-white",
          "shadow-[0_2px_8px_rgba(15,23,42,0.18)]",
          "transition-all duration-200",
          enabled ? "left-6" : "left-1",
        ].join(" ")}
      />
    </button>
  );
}

/* ============================================================
   PROFILE
============================================================ */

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

  useEffect(() => {
    setFirstName(profile.first_name);
    setLastName(profile.last_name);
  }, [profile.first_name, profile.last_name]);

  const cleanFirstName = firstName.trim();
  const cleanLastName = lastName.trim();

  const hasChanges =
    cleanFirstName !== profile.first_name ||
    cleanLastName !== profile.last_name;

  async function saveProfile() {
    setMessage("");
    setError("");

    if (!cleanFirstName || !cleanLastName) {
      setError("First name and last name are required.");
      return;
    }

    if (cleanFirstName.length < 2) {
      setError("First name must contain at least 2 characters.");
      return;
    }

    if (cleanLastName.length < 2) {
      setError("Last name must contain at least 2 characters.");
      return;
    }

    if (!hasChanges) {
      setMessage("Your profile is already up to date.");
      return;
    }

    try {
      setSaving(true);

      const updated = await apiRequest<UserProfile>("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          first_name: cleanFirstName,
          last_name: cleanLastName,
        }),
      });

      onSaved(updated);
      setMessage("Your profile has been updated successfully.");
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
      <SectionHeader
        eyebrow="Profile"
        title="Personal information"
        description="Keep your PayNova account information accurate and up to date."
        trailing={
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#635BFF]/10 text-sm font-black text-[#635BFF]">
            {getInitials(profile)}
          </div>
        }
      />

      {message && <MessageBox type="success" message={message} />}
      {error && <MessageBox type="error" message={error} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          label="First name"
          value={firstName}
          onChange={(value) => {
            setFirstName(value);
            setMessage("");
            setError("");
          }}
          maxLength={50}
          autoComplete="given-name"
        />

        <InputField
          label="Last name"
          value={lastName}
          onChange={(value) => {
            setLastName(value);
            setMessage("");
            setError("");
          }}
          maxLength={50}
          autoComplete="family-name"
        />
      </div>

      <div>
        <FieldLabel>Email address</FieldLabel>

        <div className="relative">
          <input
            value={profile.email}
            disabled
            className="mt-2 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3.5 pr-28 text-sm font-semibold text-gray-500"
          />

          <span className="absolute right-3 top-1/2 mt-1 -translate-y-1/2">
            <StatusBadge tone={profile.is_verified ? "green" : "orange"}>
              {profile.is_verified ? "Verified" : "Pending"}
            </StatusBadge>
          </span>
        </div>

        <p className="mt-2 text-xs font-medium leading-5 text-gray-400">
          Your email is used for authentication, receipts, and important
          PayNova account notifications.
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

          <StatusBadge tone={profile.is_verified ? "green" : "orange"}>
            {profile.is_verified ? "Verified" : "Unverified"}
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
          className="w-full rounded-xl bg-[#635BFF] px-5 py-3.5 text-sm font-black text-white shadow-[0_8px_20px_rgba(99,91,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   REUSABLE FIELD
============================================================ */

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs font-black uppercase tracking-wider text-gray-500">
      {children}
    </span>
  );
}

function InputField({
  label,
  value,
  onChange,
  maxLength,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
      />
    </label>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
  trailing,
}: {
  eyebrow: string;
  title: string;
  description: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#635BFF]">
          {eyebrow}
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
          {title}
        </h2>

        <p className="mt-1 max-w-xl text-sm font-medium leading-6 text-gray-400">
          {description}
        </p>
      </div>

      {trailing}
    </div>
  );
}

/* ============================================================
   PASSWORD FIELD
============================================================ */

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
      <FieldLabel>{label}</FieldLabel>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm font-semibold text-gray-900 outline-none transition focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10"
        />

        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={`${showPassword ? "Hide" : "Show"} ${label}`}
          className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded-lg px-2 py-1.5 text-[10px] font-black uppercase tracking-wider text-gray-400 transition hover:bg-gray-100 hover:text-[#635BFF]"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

/* ============================================================
   PASSWORD STRENGTH
============================================================ */

function PasswordStrength({ password }: { password: string }) {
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

  const labels = ["Enter a password", "Weak", "Good", "Strong"];

  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-black text-gray-700">Password strength</p>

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
          {labels[score]}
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

/* ============================================================
   SECURITY
============================================================ */

function SecuritySection() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  async function changePassword() {
    setMessage("");
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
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

      await apiRequest("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Your password has been changed successfully.");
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
      <SectionHeader
        eyebrow="Security"
        title="Protect your account"
        description="Keep your PayNova account secure with a strong and unique password."
      />

      {message && <MessageBox type="success" message={message} />}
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
          showPassword={showCurrent}
          onToggleVisibility={() => setShowCurrent((value) => !value)}
        />

        <PasswordField
          label="New password"
          value={newPassword}
          onChange={(value) => {
            setNewPassword(value);
            setError("");
          }}
          autoComplete="new-password"
          showPassword={showNew}
          onToggleVisibility={() => setShowNew((value) => !value)}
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
          showPassword={showConfirm}
          onToggleVisibility={() => setShowConfirm((value) => !value)}
        />

        {confirmPassword && (
          <p
            className={[
              "text-xs font-bold",
              passwordsMatch ? "text-emerald-600" : "text-red-600",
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
              Use at least 8 characters with uppercase and lowercase letters,
              numbers, and symbols. Never reuse your PayNova password on
              another service.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={changePassword}
          disabled={saving}
          className="w-full rounded-xl bg-[#635BFF] px-5 py-3.5 text-sm font-black text-white shadow-[0_8px_20px_rgba(99,91,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {saving ? "Updating..." : "Update password"}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   NOTIFICATION ROW
============================================================ */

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
          <p className="text-sm font-black text-gray-900">{title}</p>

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

/* ============================================================
   NOTIFICATIONS
============================================================ */

function NotificationsSection() {
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(
      DEFAULT_NOTIFICATION_PREFERENCES,
    );

  const [savedPreferences, setSavedPreferences] =
    useState<NotificationPreferences>(
      DEFAULT_NOTIFICATION_PREFERENCES,
    );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const hasChanges =
    JSON.stringify(preferences) !== JSON.stringify(savedPreferences);

  async function loadPreferences() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest<NotificationPreferences>(
        "/api/notifications/preferences",
      );

      const normalized = {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...data,
        securityAlerts: true,
      };

      setPreferences(normalized);
      setSavedPreferences(normalized);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notification preferences.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPreferences();
  }, []);

  function updatePreference(
    key: keyof NotificationPreferences,
    value: boolean,
  ) {
    if (key === "securityAlerts") return;

    setPreferences((current) => ({
      ...current,
      [key]: value,
    }));

    setMessage("");
    setError("");
  }

  async function savePreferences() {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...preferences,
        securityAlerts: true,
      };

      const data = await apiRequest<NotificationPreferences>(
        "/api/notifications/preferences",
        {
          method: "PUT",
          body: JSON.stringify(payload),
        },
      );

      const normalized = {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...data,
        securityAlerts: true,
      };

      setPreferences(normalized);
      setSavedPreferences(normalized);
      setMessage("Your notification preferences have been saved.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save notification preferences.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-3 w-28 animate-pulse rounded-full bg-gray-100" />
        <div className="h-9 w-64 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded-lg bg-gray-100" />

        <div className="mt-7 overflow-hidden rounded-2xl border border-gray-100">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse border-b border-gray-100 bg-gray-50 last:border-0"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <SectionHeader
        eyebrow="Notifications"
        title="Notification preferences"
        description="Choose which PayNova updates you want to receive."
      />

      {message && <MessageBox type="success" message={message} />}
      {error && <MessageBox type="error" message={error} />}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <NotificationRow
          title="Email notifications"
          description="Receive important PayNova updates, account messages, and service communications through email."
          enabled={preferences.emailNotifications}
          onChange={(value) =>
            updatePreference("emailNotifications", value)
          }
        />

        <div className="border-t border-gray-100" />

        <NotificationRow
          title="Transaction alerts"
          description="Get notified when deposits, withdrawals, payments, or other wallet transactions change."
          enabled={preferences.transactionAlerts}
          onChange={(value) =>
            updatePreference("transactionAlerts", value)
          }
        />

        <div className="border-t border-gray-100" />

        <NotificationRow
          title="Security alerts"
          description="Receive important alerts about password changes, authentication, and other security events."
          enabled
          onChange={() => undefined}
          disabled
          required
        />

        <div className="border-t border-gray-100" />

        <NotificationRow
          title="Task notifications"
          description="Receive updates about task submissions, verification results, rewards, and task activity."
          enabled={preferences.taskNotifications}
          onChange={(value) =>
            updatePreference("taskNotifications", value)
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
              Critical security messages cannot be disabled because they help
              protect your account.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-gray-400">
          {hasChanges
            ? "You have unsaved notification changes."
            : "Your notification preferences are up to date."}
        </p>

        <button
          type="button"
          onClick={savePreferences}
          disabled={saving || !hasChanges}
          className="w-full rounded-xl bg-[#635BFF] px-5 py-3.5 text-sm font-black text-white shadow-[0_8px_20px_rgba(99,91,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#5148e8] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {saving ? "Saving..." : "Save preferences"}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   ACCOUNT
============================================================ */

function AccountSection({ profile }: { profile: UserProfile }) {
  function contactSupport() {
    window.location.href =
      "mailto:support@paynova.com?subject=PayNova%20Account%20Support";
  }

  return (
    <div className="space-y-7">
      <SectionHeader
        eyebrow="Account"
        title="Account information"
        description="Review your current PayNova account status and information."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <AccountInfoCard
          label="Account ID"
          value={`#${profile.id}`}
          breakAll
        />

        <AccountInfoCard
          label="Account type"
          value={getDisplayRole(profile.role)}
        />

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Account status
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span
              className={[
                "h-2.5 w-2.5 rounded-full",
                profile.is_active ? "bg-emerald-500" : "bg-red-500",
              ].join(" ")}
            />

            <span className="text-xl font-black text-gray-950">
              {profile.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Verification
          </p>

          <div className="mt-2">
            <StatusBadge tone={profile.is_verified ? "green" : "orange"}>
              {profile.is_verified ? "Verified" : "Pending"}
            </StatusBadge>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-black text-gray-900">Account email</p>

        <p className="mt-2 break-all text-sm font-semibold text-gray-600">
          {profile.email}
        </p>

        <p className="mt-2 text-xs font-medium leading-5 text-gray-400">
          This is the primary email associated with your PayNova account.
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
              Contact PayNova support if you need to permanently close your
              account.
            </p>

            <button
              type="button"
              onClick={contactSupport}
              className="mt-4 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-black text-red-600 transition hover:bg-red-100"
            >
              Contact support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AccountInfoCard({
  label,
  value,
  breakAll = false,
}: {
  label: string;
  value: string;
  breakAll?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p
        className={[
          "mt-2 text-xl font-black text-gray-950",
          breakAll ? "break-all" : "",
        ].join(" ")}
      >
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function SettingsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px] animate-pulse">
        <div className="h-3 w-28 rounded-full bg-gray-200" />
        <div className="mt-3 h-10 w-48 rounded-xl bg-gray-200" />
        <div className="mt-3 h-5 w-full max-w-2xl rounded-lg bg-gray-100" />

        <div className="mt-8 grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[94px] rounded-2xl bg-gray-100"
              />
            ))}
          </div>

          <div className="min-h-[550px] rounded-2xl bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ERROR
============================================================ */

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

          <h1 className="mt-5 text-xl font-black text-gray-950">
            Settings unavailable
          </h1>

          <p className="mt-2 max-w-lg text-sm font-medium leading-6 text-gray-500">
            {message || "We couldn't load your account settings."}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-6 rounded-xl bg-[#635BFF] px-5 py-3 text-sm font-black text-white transition hover:bg-[#5148e8]"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE
============================================================ */

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>("profile");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest<UserProfile>("/api/profile");

      setProfile(data);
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
    return <SettingsError message={error} onRetry={loadProfile} />;
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-50">
      {/* HEADER */}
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
                  Manage your PayNova profile, security, notifications, and
                  account preferences.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF] text-xs font-black text-white">
                  {getInitials(profile)}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-gray-900">
                    {profile.first_name} {profile.last_name}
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

      {/* CONTENT */}
      <div className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          {/* MOBILE NAV */}
          <div className="mb-5 overflow-x-auto pb-1 lg:hidden">
            <div className="flex min-w-max gap-2">
              {settingsSections.map((section) => {
                const active = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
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
            {/* DESKTOP SIDEBAR */}
            <aside className="hidden space-y-3 lg:block">
              {settingsSections.map((section) => (
                <SettingsCard
                  key={section.id}
                  section={section}
                  active={activeSection === section.id}
                  onClick={() => setActiveSection(section.id)}
                />
              ))}
            </aside>

            {/* MAIN PANEL */}
            <main className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:p-7 lg:p-8">
              {activeSection === "profile" && (
                <ProfileSection profile={profile} onSaved={setProfile} />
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
    </div>
  );
}