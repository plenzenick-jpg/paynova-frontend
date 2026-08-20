"use client";

import type {
  ChangeEvent,
  InputHTMLAttributes,
} from "react";

interface AuthInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "onChange"
  > {
  label: string;
  name: string;
  value: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement>,
  ) => void;
}

export default function AuthInput({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  required = true,
  disabled = false,
  ...rest
}: AuthInputProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-sm font-bold text-gray-800"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        {...rest}
        className="
          h-13
          w-full
          rounded-2xl
          border
          border-gray-200
          bg-white
          px-4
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
    </div>
  );
}