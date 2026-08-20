"use client";

import { useEffect, useState } from "react";

const TELEGRAM_URL = "https://t.me/PayNovaearners";
const WHATSAPP_URL = "https://whatsapp.com/channel/0029Vb8nGvM8F2p93Ur5zf3c";

const DISMISS_KEY = "paynova_community_prompt_dismissed";

export default function CommunityPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(DISMISS_KEY);

    if (dismissed === "true") {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 900);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "true");
    setVisible(false);
  }

  if (!visible) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gray-950/60 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-prompt-title"
    >
      <div className="relative my-auto w-full max-w-[520px] overflow-hidden rounded-[30px] bg-white shadow-2xl shadow-gray-950/30">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#635BFF]/15 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-indigo-400/10 blur-3xl" />

        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close community prompt"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xl leading-none text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
          >
            ×
          </button>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635BFF] text-xl font-black text-white shadow-lg shadow-[#635BFF]/20">
            P
          </div>

          <p className="mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#635BFF]">
            Stay connected
          </p>

          <h2
            id="community-prompt-title"
            className="mt-2 max-w-md text-2xl font-black tracking-[-0.04em] text-gray-950 sm:text-3xl"
          >
            Join the official PayNova communities
          </h2>

          <p className="mt-3 max-w-md text-sm font-medium leading-6 text-gray-500">
            Stay updated with important announcements, platform
            updates, community news, support information, and
            opportunities from PayNova.
          </p>

          <div className="mt-7 space-y-3">
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#635BFF]/30 hover:bg-white hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#635BFF] text-lg font-black text-white">
                ✈
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-gray-950">
                  Telegram Community
                </p>

                <p className="mt-1 text-xs font-medium text-gray-400">
                  News, announcements and community updates
                </p>
              </div>

              <span className="text-lg text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#635BFF]">
                →
              </span>
            </a>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-lg font-black text-white">
                W
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-gray-950">
                  WhatsApp Community
                </p>

                <p className="mt-1 text-xs font-medium text-gray-400">
                  Community discussions and quick updates
                </p>
              </div>

              <span className="text-lg text-gray-300 transition group-hover:translate-x-1 group-hover:text-emerald-500">
                →
              </span>
            </a>
          </div>

          <div className="mt-7 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={dismiss}
              className="w-full rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
            >
              I’ll do this later
            </button>

            <p className="mt-3 text-center text-[10px] font-medium leading-5 text-gray-400">
              You can access our communities again from your
              PayNova dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}