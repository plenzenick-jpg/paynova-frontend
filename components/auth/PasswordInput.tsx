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
  const [showPassword, setShowPassword] =
    useState(false);

  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-sm font-bold text-gray-800"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={
            showPassword
              ? "text"
              : "password"
          }
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className="
            h-13
            w-full
            rounded-2xl
            border
            border-gray-200
            bg-white
            px-4
            pr-14
            text-sm
            font-medium
            text-gray-900
            outline-none
            transition
            placeholder:text-gray-400
            hover:border-gray-300
            focus:border-[#635BFF]
            focus:ring-4
            focus:ring-[#635BFF]/10
            disabled:cursor-not-allowed
            disabled:bg-gray-50
            disabled:text-gray-400
            disabled:opacity-70
          "
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            setShowPassword(
              (current) => !current,
            )
          }
          aria-label={
            showPassword
              ? "Hide password"
              : "Show password"
          }
          className="
            absolute
            right-3
            top-1/2
            flex
            h-9
            w-9
            -translate-y-1/2
            items-center
            justify-center
            rounded-xl
            text-gray-400
            transition
            hover:bg-gray-100
            hover:text-gray-700
            disabled:pointer-events-none
            disabled:opacity-40
          "
        >
          {showPassword ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3l18 18"
              />

              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.58 10.58a2 2 0 002.83 2.83"
              />

              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.88 4.24A9.77 9.77 0 0112 4c5.05 0 8.27 4.5 9.5 8a16.5 16.5 0 01-2.06 3.58"
              />

              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.61 6.61C4.74 7.9 3.38 9.94 2.5 12c1.23 3.5 4.45 8 9.5 8a9.77 9.77 0 004.12-.91"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.5 12s3.22-8 9.5-8 9.5 8 9.5 8-3.22 8-9.5 8-9.5-8-9.5-8z"
              />

              <circle
                cx="12"
                cy="12"
                r="3"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}