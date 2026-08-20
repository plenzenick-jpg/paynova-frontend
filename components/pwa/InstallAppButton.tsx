"use client";

import { usePWAInstall } from "./PWAInstallProvider";

export default function InstallAppButton() {
  const {
    canInstall,
    isInstalled,
    install,
  } = usePWAInstall();

  if (isInstalled || !canInstall) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={install}
      className="inline-flex items-center gap-2 rounded-xl bg-[#635BFF] px-4 py-2.5 text-xs font-black text-white shadow-lg shadow-[#635BFF]/20 transition hover:-translate-y-0.5 hover:bg-[#554de8] focus:outline-none focus:ring-4 focus:ring-[#635BFF]/20"
    >
      <span
        aria-hidden="true"
        className="text-sm"
      >
        ↓
      </span>

      Install PayNova
    </button>
  );
}