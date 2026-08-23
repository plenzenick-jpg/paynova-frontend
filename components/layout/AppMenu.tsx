"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Wallet,
  CheckSquare,
  TrendingUp,
  Receipt,
  Users,
  Bell,
  Settings,
  Headphones,
  LogOut,
  X,
  User,
} from "lucide-react";

type Props = {
  onClose: () => void;
};

const mainMenu = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Deposit",
    href: "/deposit",
    icon: ArrowDownToLine,
  },
  {
    label: "Withdraw",
    href: "/withdrawal",
    icon: ArrowUpFromLine,
  },
  {
    label: "Wallet",
    href: "/wallet",
    icon: Wallet,
  },
  {
    label: "Tasks",
    href: "/tasks",
    icon: CheckSquare,
  },
  {
    label: "Investments",
    href: "/investments",
    icon: TrendingUp,
  },
];

const activityMenu = [
  {
    label: "Transactions",
    href: "/transactions",
    icon: Receipt,
  },
  {
    label: "Referrals",
    href: "/referrals",
    icon: Users,
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: Bell,
  },
];

export default function AppMenu({
  onClose,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");

    onClose();
    router.push("/login");
  }

  return (
    <aside
      className="paynova-side-menu"
      aria-label="PayNova app menu"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="paynova-menu-logo"
        >
          PayNova
        </Link>

        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          aria-label="Close menu"
        >
          <X
            size={18}
            strokeWidth={1.8}
          />
        </button>
      </div>

      {/* PROFILE */}
      <div className="mt-7 rounded-2xl border border-gray-200 bg-gray-50 p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B1F3A] text-sm font-extrabold text-white">
            U
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-gray-900">
              User
            </p>

            <p className="truncate text-[11px] text-gray-400">
              PayNova account
            </p>
          </div>
        </div>
      </div>

      {/* MAIN MENU */}
      <section className="paynova-menu-section">
        <p className="paynova-menu-section-title">
          Main Menu
        </p>

        <div>
          {mainMenu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`paynova-menu-link ${
                  active ? "active" : ""
                }`}
              >
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.8}
                />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ACTIVITY */}
      <section className="paynova-menu-section">
        <p className="paynova-menu-section-title">
          Activity
        </p>

        <div>
          {activityMenu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`paynova-menu-link ${
                  active ? "active" : ""
                }`}
              >
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.8}
                />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ACCOUNT */}
      <section className="paynova-menu-section">
        <p className="paynova-menu-section-title">
          Account
        </p>

        <Link
          href="/settings"
          onClick={onClose}
          className={`paynova-menu-link ${
            isActive("/settings") ? "active" : ""
          }`}
        >
          <Settings
            aria-hidden="true"
            strokeWidth={1.8}
          />

          <span>Settings</span>
        </Link>

        <Link
          href="/support"
          onClick={onClose}
          className={`paynova-menu-link ${
            isActive("/support") ? "active" : ""
          }`}
        >
          <Headphones
            aria-hidden="true"
            strokeWidth={1.8}
          />

          <span>Help & Support</span>
        </Link>
      </section>

      {/* CURRENCY */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-3">
        <div className="mb-2 flex items-center gap-2">
          <User
            size={15}
            className="text-gray-400"
            strokeWidth={1.8}
          />

          <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">
            Currency
          </span>
        </div>

        <div className="paynova-currency-switcher w-full">
          <button
            type="button"
            className="paynova-currency-option active flex-1"
          >
            NGN
          </button>

          <button
            type="button"
            className="paynova-currency-option flex-1"
          >
            USD
          </button>
        </div>
      </div>

      {/* LOGOUT */}
      <div className="mt-4 pb-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3 text-[13px] font-bold text-red-600 transition hover:bg-red-50"
        >
          <LogOut
            size={18}
            strokeWidth={1.8}
          />

          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}