"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  Grid2X2,
  Headphones,
  LogOut,
  Settings,
  User,
} from "lucide-react";

type Props = {
  title: string;
  userName?: string;
  userEmail?: string;
  userInitial?: string;
  currency?: "NGN" | "USD";
  onCurrencyChange?: (
    currency: "NGN" | "USD",
  ) => void;
  onMenuOpen: () => void;
  onLogout?: () => void;
};

export default function AppHeader({
  title,
  userName = "User",
  userEmail = "",
  userInitial = "U",
  currency = "NGN",
  onCurrencyChange,
  onMenuOpen,
  onLogout,
}: Props) {
  const [profileOpen, setProfileOpen] =
    useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce3eb] bg-[#f5f7fa]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] w-full max-w-[620px] items-center justify-between px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuOpen}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dce3eb] bg-white text-[#18304b] shadow-sm transition hover:bg-[#eef3f8] active:scale-95"
          >
            <Grid2X2 size={18} />
          </button>

          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#0b1f3a] shadow-[0_8px_24px_rgba(10,43,78,.25)]">
              <span className="text-sm font-black text-white">
                P
              </span>
            </div>

            <div className="min-w-0">
              <p className="truncate text-[16px] font-black tracking-[-0.045em] text-[#0b1f3a]">
                PayNova
              </p>

              <p className="truncate text-[8px] font-black uppercase tracking-[0.16em] text-[#7890aa]">
                {title}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden rounded-full border border-[#dce3eb] bg-white p-1 sm:flex">
            <button
              type="button"
              onClick={() =>
                onCurrencyChange?.("NGN")
              }
              className={`rounded-full px-2.5 py-1 text-[8px] font-black transition ${
                currency === "NGN"
                  ? "bg-[#0b1f3a] text-white"
                  : "text-[#8190a0]"
              }`}
            >
              NGN
            </button>

            <button
              type="button"
              onClick={() =>
                onCurrencyChange?.("USD")
              }
              className={`rounded-full px-2.5 py-1 text-[8px] font-black transition ${
                currency === "USD"
                  ? "bg-[#0b1f3a] text-white"
                  : "text-[#8190a0]"
              }`}
            >
              USD
            </button>
          </div>

          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#dce3eb] bg-white text-[#1a2c42] shadow-sm transition hover:bg-[#eef3f8] active:scale-95"
          >
            <Bell size={17} />

            <span className="absolute right-[8px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#245b91] ring-2 ring-white" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setProfileOpen(
                  (value) => !value,
                )
              }
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1f3a] text-sm font-black text-white shadow-[0_6px_18px_rgba(11,31,58,.22)] transition active:scale-95"
            >
              {userInitial.toUpperCase()}
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  onClick={() =>
                    setProfileOpen(false)
                  }
                  className="fixed inset-0 z-40 cursor-default"
                />

                <div className="absolute right-0 top-12 z-50 w-[260px] overflow-hidden rounded-2xl border border-[#dce3eb] bg-white shadow-[0_20px_60px_rgba(15,35,58,.16)]">
                  <div className="border-b border-[#edf0f3] px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8eef5] text-sm font-black text-[#0b1f3a]">
                        {userInitial.toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-[#142b43]">
                          {userName}
                        </p>

                        {userEmail && (
                          <p className="mt-1 truncate text-[10px] text-[#8a98a7]">
                            {userEmail}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <Link
                      href="/settings"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#52677d] transition hover:bg-[#f5f7fa]"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef3f8]">
                        <Settings size={16} />
                      </span>

                      Settings
                    </Link>

                    <Link
                      href="/support"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#52677d] transition hover:bg-[#f5f7fa]"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef3f8]">
                        <Headphones size={16} />
                      </span>

                      Help & Support
                    </Link>

                    <div className="my-1 border-t border-[#edf0f3]" />

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout?.();
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50">
                        <LogOut size={16} />
                      </span>

                      Log out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}