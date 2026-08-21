"use client";

import {
  ChangeEvent,
  useState,
} from "react";

interface PasswordInputProps {
  label?: string;
  name?: string;
  value: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement>,
  ) => void;
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}

export default function PasswordInput({
  label = "Password",
  name = "password",
  value,
  onChange,
  disabled = false,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  required = true,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-[13px] font-black tracking-[-0.01em] text-slate-800"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className="
            h-12
            w-full
            rounded-[14px]
            border
            border-slate-200
            bg-white
            px-4
            pr-14
            text-sm
            font-semibold
            text-slate-950
            shadow-sm
            shadow-slate-950/[0.02]
            outline-none
            transition-all
            duration-200

            placeholder:text-slate-400
            placeholder:font-medium

            hover:border-slate-300

            focus:border-green-500
            focus:ring-4
            focus:ring-green-500/10

            disabled:cursor-not-allowed
            disabled:border-slate-200
            disabled:bg-slate-50
            disabled:text-slate-400
            disabled:opacity-70
          "
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            setShowPassword((current) => !current)
          }
          aria-label={
            showPassword
              ? "Hide password"
              : "Show password"
          }
          aria-pressed={showPassword}
          className="
            absolute
            right-2
            top-1/2
            flex
            h-9
            w-9
            -translate-y-1/2
            items-center
            justify-center
            rounded-xl
            text-slate-400
            transition-all
            duration-200

            hover:bg-slate-100
            hover:text-slate-700

            focus:outline-none
            focus:ring-2
            focus:ring-green-500/20

            disabled:pointer-events-none
            disabled:opacity-40
          "
        >
          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   ICONS
============================================================ */

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-[19px] w-[19px]"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.5 12s3.22-8 9.5-8 9.5 8 9.5 8-3.22 8-9.5 8-9.5-8-9.5-8Z"
      />

      <circle
        cx="12"
        cy="12"
        r="3"
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-[19px] w-[19px]"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3l18 18"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.58 10.58a2 2 0 0 0 2.83 2.83"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.88 4.24A9.77 9.77 0 0 1 12 4c5.05 0 8.27 4.5 9.5 8a16.5 16.5 0 0 1-2.06 3.58"
      />

      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.61 6.61C4.74 7.9 3.38 9.94 2.5 12c1.23 3.5 4.45 8 9.5 8a9.77 9.77 0 0 0 4.12-.91"
      />
    </svg>
  );
}