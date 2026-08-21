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
        className="block text-[13px] font-black tracking-[-0.01em] text-slate-800"
      >
        {label}
      </label>

      <input
        {...rest}
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        aria-disabled={disabled}
        className="
          h-12
          w-full
          rounded-[14px]
          border
          border-slate-200
          bg-white
          px-4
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
          focus:shadow-[0_0_0_1px_rgba(34,197,94,0.08)]

          disabled:cursor-not-allowed
          disabled:border-slate-200
          disabled:bg-slate-50
          disabled:text-slate-400
          disabled:opacity-70
        "
      />
    </div>
  );
}