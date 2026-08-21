"use client";

import { useEffect, useState } from "react";

const TELEGRAM_URL = "https://t.me/PayNovaearners";
const WHATSAPP_URL =
  "https://whatsapp.com/channel/0029Vb8nGvM8F2p93Ur5zf3c";

const DISMISS_KEY = "paynova_community_prompt_dismissed";

export default function CommunityPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "true") {
        return;
      }

      const timer = window.setTimeout(() => {
        setVisible(true);
      }, 900);

      return () => window.clearTimeout(timer);
    } catch {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = "";
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // Ignore localStorage errors.
    }

    setVisible(false);
  }

  if (!visible) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#06110b]/65 px-4 py-5 backdrop-blur-md sm:px-6 sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-prompt-title"
    >
      <div
        className="relative my-auto w-full max-w-[500px] overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_30px_100px_rgba(16,35,26,0.25)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Decorative glow */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />

        {/* Close */}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close community prompt"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-gray-100 bg-white/90 text-xl leading-none text-gray-400 shadow-sm backdrop-blur transition hover:border-gray-200 hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
        >
          ×
        </button>

        <div className="relative p-6 sm:p-8">
          {/* Brand */}
          <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-gradient-to-br from-green-500 via-emerald-600 to-green-800 text-base font-black tracking-tight text-white shadow-lg shadow-green-600/20">
            PN
          </div>

          <div className="mt-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />
                <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
              </span>

              <span className="text-[9px] font-black uppercase tracking-[0.16em] text-emerald-700">
                Official communities
              </span>
            </div>

            <h2
              id="community-prompt-title"
              className="mt-4 max-w-md text-2xl font-black leading-[1.08] tracking-[-0.045em] text-[#10231a] sm:text-3xl"
            >
              Stay connected with PayNova.
            </h2>

            <p className="mt-3 max-w-md text-sm font-medium leading-6 text-[#53665b]">
              Join the official PayNova communities for announcements,
              platform updates, support information, opportunities and
              important news.
            </p>
          </div>

          {/* Community options */}
          <div className="mt-7 space-y-3">
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-[#e2eee6] bg-[#f8fcf9] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-[0_12px_30px_rgba(16,35,26,0.07)] focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-[#229ED9] text-white shadow-lg shadow-[#229ED9]/20">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M21.5 3.7 18.3 20c-.24 1.15-.88 1.43-1.78.9l-4.91-3.62-2.37 2.28c-.26.26-.48.48-.98.48l.35-5 9.1-8.22c.4-.35-.09-.55-.62-.2L5.84 13.72.98 12.2c-1.06-.33-1.08-1.06.22-1.57L20.2 3.06c.9-.33 1.69.2 1.3.64Z" />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-[#10231a]">
                  Telegram Community
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-[#829087]">
                  Announcements, updates and community news
                </p>
              </div>

              <span className="shrink-0 text-lg text-gray-300 transition duration-200 group-hover:translate-x-1 group-hover:text-[#229ED9]">
                →
              </span>
            </a>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-[#e2eee6] bg-[#f8fcf9] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-[0_12px_30px_rgba(16,35,26,0.07)] focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-[#25D366] text-white shadow-lg shadow-[#25D366]/20">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-current"
                  aria-hidden="true"
                >
                  <path d="M12 2a9.8 9.8 0 0 0-8.46 14.75L2 22l5.4-1.42A9.8 9.8 0 1 0 12 2Zm0 17.9c-1.5 0-2.96-.4-4.23-1.17l-.3-.18-3.2.84.86-3.12-.2-.32A8.1 8.1 0 1 1 12 19.9Zm4.43-6.06c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1-.37-1.9-1.17-.7-.62-1.17-1.38-1.31-1.61-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.41-.54-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.52.1.47-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-[#10231a]">
                  WhatsApp Community
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-[#829087]">
                  Quick updates, discussions and community access
                </p>
              </div>

              <span className="shrink-0 text-lg text-gray-300 transition duration-200 group-hover:translate-x-1 group-hover:text-emerald-500">
                →
              </span>
            </a>
          </div>

          {/* Trust note */}
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-black text-emerald-700">
              ✓
            </div>

            <div>
              <p className="text-xs font-black text-emerald-800">
                Follow official PayNova channels
              </p>

              <p className="mt-1 text-[10px] font-medium leading-5 text-emerald-700/65">
                Never share your password, verification code or private account
                information with anyone claiming to represent PayNova.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 border-t border-[#e2eee6] pt-5">
            <button
              type="button"
              onClick={dismiss}
              className="w-full rounded-xl border border-[#d2e4d8] bg-white px-5 py-3 text-sm font-black text-[#53665b] transition hover:border-[#b9d8c2] hover:bg-[#f8fcf9] hover:text-[#10231a] focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            >
              I&apos;ll do this later
            </button>

            <p className="mt-3 text-center text-[10px] font-medium leading-5 text-[#829087]">
              You can access the PayNova communities again from your dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}