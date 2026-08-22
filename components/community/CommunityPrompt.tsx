"use client";

import { useEffect, useState } from "react";

type Community = {
  name: string;
  description: string;
  href: string;
  icon: "telegram" | "whatsapp";
};

const communities: Community[] = [
  {
    name: "PayNova Community",
    description:
      "Get updates, announcements and connect with other PayNova users.",
    href: "https://t.me/PayNovaearners",
    icon: "telegram",
  },
  {
    name: "PayNova WhatsApp",
    description:
      "Join our WhatsApp community for quick updates and discussions.",
    href: "https://whatsapp.com/channel/0029Vb8nGvM8F2p93Ur5zf3c",
    icon: "whatsapp",
  },
];

function TelegramIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M21.7 4.3 18.6 19c-.23 1.04-.85 1.3-1.73.81l-4.73-3.49-2.28 2.2c-.25.25-.46.46-.94.46l.34-4.82 8.77-7.92c.38-.34-.08-.53-.59-.19L6.6 12.82l-4.68-1.47c-1.02-.32-1.04-1.02.21-1.51L20.42 3.1c.86-.31 1.61.2 1.28 1.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.5 3.5A11.8 11.8 0 0 0 12.08 0C5.55 0 .23 5.32.23 11.85c0 2.09.55 4.13 1.59 5.92L.13 24l6.38-1.67a11.83 11.83 0 0 0 5.57 1.42h.01c6.53 0 11.85-5.32 11.85-11.85 0-3.17-1.23-6.15-3.44-8.4ZM12.09 21.72h-.01a9.83 9.83 0 0 1-5.01-1.37l-.36-.21-3.79.99 1.01-3.69-.23-.38a9.84 9.84 0 1 1 8.39 4.66Zm5.4-7.37c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.35.2 1.86.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CommunityIcon({ type }: { type: Community["icon"] }) {
  return type === "telegram" ? <TelegramIcon /> : <WhatsAppIcon />;
}

export default function CommunityJoinPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = window.localStorage.getItem(
      "paynova-community-prompt-dismissed",
    );

    if (dismissed) {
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
    setVisible(false);

    window.localStorage.setItem(
      "paynova-community-prompt-dismissed",
      "true",
    );
  }

  function handleJoin() {
    window.localStorage.setItem(
      "paynova-community-prompt-dismissed",
      "true",
    );

    setVisible(false);
  }

  if (!visible) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-prompt-title"
    >
      <div className="relative w-full max-w-[460px] overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.22)]">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-green-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-emerald-300/15 blur-3xl"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close community invitation"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12" />
            <path d="M18 6 6 18" />
          </svg>
        </button>

        <div className="relative px-5 pb-5 pt-7 sm:px-7 sm:pb-7 sm:pt-8">
          <div className="pr-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[15px] bg-green-50 text-green-600">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M19 8v6" />
                <path d="M22 11h-6" />
              </svg>
            </div>

            <p className="mb-1 text-[10px] font-black uppercase tracking-[0.18em] text-green-600">
              Stay connected
            </p>

            <h2
              id="community-prompt-title"
              className="text-[23px] font-black tracking-[-0.04em] text-slate-950 sm:text-[26px]"
            >
              Join the PayNova community
            </h2>

            <p className="mt-2 max-w-[390px] text-sm leading-6 text-slate-500">
              Connect with the PayNova community to receive important
              announcements, updates, tips and platform news.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            {communities.map((community) => (
              <a
                key={community.name}
                href={community.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleJoin}
                className="group flex items-center gap-3.5 rounded-[18px] border border-slate-200 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:bg-green-50/40 hover:shadow-lg hover:shadow-green-900/5 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-slate-950 text-white transition group-hover:bg-green-600">
                  <CommunityIcon type={community.icon} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-slate-900">
                    {community.name}
                  </span>

                  <span className="mt-0.5 block text-[11px] leading-5 text-slate-500">
                    {community.description}
                  </span>
                </span>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition group-hover:bg-green-100 group-hover:text-green-600">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h13" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                </span>
              </a>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="text-[10px] leading-4 text-slate-400">
              You can join whenever you&apos;re ready.
            </p>

            <button
              type="button"
              onClick={dismiss}
              className="shrink-0 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}