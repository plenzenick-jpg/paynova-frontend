"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Grid2X2,
  Moon,
  Settings,
  CircleHelp,
  LogOut,
  User,
  ChevronDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = {
  onMenuOpen?: () => void;
};

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/wallet": "Wallet",
  "/deposit": "Deposit",
  "/withdrawal": "Withdraw",
  "/tasks": "Tasks",
  "/investments": "Investments",
  "/transactions": "Transactions",
  "/notifications": "Notifications",
  "/referrals": "Referrals",
  "/settings": "Settings",
  "/support": "Help & Support",
};

function getPageTitle(pathname: string) {
  if (pageTitles[pathname]) {
    return pageTitles[pathname];
  }

  if (pathname.startsWith("/tasks/")) {
    return "Tasks";
  }

  if (pathname.startsWith("/settings/")) {
    return "Settings";
  }

  return "PayNova";
}

export default function Navbar({ onMenuOpen }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const pageTitle = getPageTitle(pathname);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function handleLogout() {
    /*
     * Keep the actual logout implementation compatible
     * with your existing authentication system.
     */
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");

    setProfileOpen(false);

    router.push("/login");
  }

  return (
    <header className="paynova-app-header">
      {/* LEFT */}
      <div className="paynova-header-left">
        <button
          type="button"
          className="paynova-header-icon"
          onClick={onMenuOpen}
          aria-label="Open app menu"
        >
          <Grid2X2
            size={18}
            strokeWidth={1.8}
          />
        </button>

        <h1 className="paynova-header-title">
          {pageTitle}
        </h1>
      </div>

      {/* RIGHT */}
      <div className="paynova-header-right">
        {/* CURRENCY */}
        <div
          className="paynova-currency-switcher"
          aria-label="Currency"
        >
          <button
            type="button"
            className={`paynova-currency-option ${
              currency === "NGN" ? "active" : ""
            }`}
            onClick={() => setCurrency("NGN")}
          >
            NGN
          </button>

          <button
            type="button"
            className={`paynova-currency-option ${
              currency === "USD" ? "active" : ""
            }`}
            onClick={() => setCurrency("USD")}
          >
            USD
          </button>
        </div>

        {/* DARK MODE */}
        <button
          type="button"
          className="paynova-header-icon"
          aria-label="Toggle dark mode"
          title="Dark mode"
        >
          <Moon
            size={18}
            strokeWidth={1.8}
          />
        </button>

        {/* PROFILE */}
        <div
          ref={profileRef}
          className="relative"
        >
          <button
            type="button"
            className="paynova-profile-avatar"
            onClick={() => setProfileOpen((value) => !value)}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >
            U
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-[48px] z-[120] w-[245px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.14)]">
              {/* ACCOUNT */}
              <div className="border-b border-gray-100 px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] text-sm font-extrabold text-white">
                    U
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-gray-900">
                      User
                    </p>

                    <p className="truncate text-[11px] text-gray-400">
                      Account
                    </p>
                  </div>
                </div>
              </div>

              {/* LINKS */}
              <div className="p-2">
                <Link
                  href="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-[#0B1F3A]"
                >
                  <Settings
                    size={17}
                    strokeWidth={1.8}
                  />

                  <span>Settings</span>
                </Link>

                <Link
                  href="/support"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-[#0B1F3A]"
                >
                  <CircleHelp
                    size={17}
                    strokeWidth={1.8}
                  />

                  <span>Help & Support</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut
                    size={17}
                    strokeWidth={1.8}
                  />

                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}