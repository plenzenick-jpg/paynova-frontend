"use client";

import { useMemo, useState } from "react";

import {
  Grid2X2,
  Moon,
  Settings,
  Headphones,
  LogOut,
} from "lucide-react";

type User = {
  first_name?: string;
  last_name?: string;
  email?: string;
} | null;

type Props = {
  title: string;

  user?: User;

  currency?: "NGN" | "USD";

  onCurrencyChange?: (
    currency: "NGN" | "USD",
  ) => void;

  onMenuOpen: () => void;

  onLogout?: () => void;
};

export default function AppHeader({
  title,
  user,
  currency = "NGN",
  onCurrencyChange,
  onMenuOpen,
  onLogout,
}: Props) {
  const [profileOpen, setProfileOpen] =
    useState(false);

  const userName = useMemo(() => {
    const name =
      `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim();

    return name || "PayNova User";
  }, [user]);

  const userEmail = user?.email ?? "";

  const userInitial = useMemo(() => {
    const first =
      user?.first_name?.trim().charAt(0) || "";

    const last =
      user?.last_name?.trim().charAt(0) || "";

    return (
      `${first}${last}`.toUpperCase() ||
      userName.charAt(0).toUpperCase() ||
      "U"
    );
  }, [user, userName]);

  return (
    <header className="paynova-app-header">
      <div className="paynova-header-left">
        <button
          type="button"
          className="paynova-header-icon"
          onClick={onMenuOpen}
          aria-label="Open app menu"
        >
          <Grid2X2 size={18} />
        </button>

        <h1 className="paynova-header-title">
          {title}
        </h1>
      </div>

      <div className="paynova-header-right">
        <div className="paynova-currency-switcher">
          <button
            type="button"
            className={`paynova-currency-option ${
              currency === "NGN" ? "active" : ""
            }`}
            onClick={() =>
              onCurrencyChange?.("NGN")
            }
            aria-pressed={currency === "NGN"}
          >
            NGN
          </button>

          <button
            type="button"
            className={`paynova-currency-option ${
              currency === "USD" ? "active" : ""
            }`}
            onClick={() =>
              onCurrencyChange?.("USD")
            }
            aria-pressed={currency === "USD"}
          >
            USD
          </button>
        </div>

        <button
          type="button"
          className="paynova-header-icon"
          aria-label="Toggle dark mode"
        >
          <Moon size={17} />
        </button>

        <div className="relative">
          <button
            type="button"
            className="paynova-profile-avatar"
            onClick={() =>
              setProfileOpen(
                (value) => !value,
              )
            }
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
          >
            {userInitial}
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                className="fixed inset-0 z-40 cursor-default"
                aria-label="Close profile menu"
                onClick={() =>
                  setProfileOpen(false)
                }
              />

              <div
                role="menu"
                className="absolute right-0 top-12 z-50 w-[245px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
              >
                <div className="border-b border-gray-100 px-4 py-4">
                  <p className="text-sm font-extrabold text-gray-900">
                    {userName}
                  </p>

                  {userEmail && (
                    <p className="mt-1 truncate text-[11px] text-gray-400">
                      {userEmail}
                    </p>
                  )}
                </div>

                <div className="p-2">
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    onClick={() => {
                      setProfileOpen(false);
                      window.location.href =
                        "/settings";
                    }}
                  >
                    <Settings size={17} />
                    Settings
                  </button>

                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    onClick={() => {
                      setProfileOpen(false);
                      window.location.href =
                        "/support";
                    }}
                  >
                    <Headphones size={17} />
                    Help & Support
                  </button>

                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout?.();
                    }}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}