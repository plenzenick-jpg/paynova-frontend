"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;

  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

export default function InstallAppCard() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [installed, setInstalled] =
    useState(false);

  const [dismissed, setDismissed] =
    useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia(
        "(display-mode: standalone)",
      ).matches ||
      (window.navigator as Navigator & {
        standalone?: boolean;
      }).standalone === true;

    if (standalone) {
      setInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (
      event: Event,
    ) => {
      event.preventDefault();

      setInstallPrompt(
        event as BeforeInstallPromptEvent,
      );
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );

    window.addEventListener(
      "appinstalled",
      handleAppInstalled,
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );

      window.removeEventListener(
        "appinstalled",
        handleAppInstalled,
      );
    };
  }, []);

  async function installPayNova() {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();

    const result =
      await installPrompt.userChoice;

    if (result.outcome === "accepted") {
      setInstalled(true);
    }

    setInstallPrompt(null);
  }

  if (
    installed ||
    dismissed ||
    !installPrompt
  ) {
    return null;
  }

  return (
    <section className="relative mt-6 overflow-hidden rounded-[24px] border border-[#635BFF]/15 bg-white p-5 shadow-sm sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#635BFF]/10 blur-3xl" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#635BFF] text-lg font-black text-white shadow-lg shadow-[#635BFF]/20">
            P
          </div>

          <div className="min-w-0">
            <p className="text-sm font-black text-gray-950">
              Install PayNova
            </p>

            <p className="mt-1 max-w-xl text-xs font-medium leading-5 text-gray-400">
              Add PayNova to your device for faster
              access and an app-like experience.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={installPayNova}
            className="rounded-xl bg-[#635BFF] px-4 py-2.5 text-xs font-black text-white shadow-md shadow-[#635BFF]/20 transition hover:-translate-y-0.5 hover:bg-[#5148df]"
          >
            Install
          </button>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
          >
            Later
          </button>
        </div>
      </div>
    </section>
  );
}