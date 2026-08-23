"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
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
} from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  user?: {
    first_name?: string;
    last_name?: string;
    email?: string;
  } | null;
  currency: "NGN" | "USD";
  onCurrencyChange: (currency: "NGN" | "USD") => void;
  onLogout: () => void;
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

const accountMenu = [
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
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
  {
    label: "Help & Support",
    href: "/support",
    icon: Headphones,
  },
];

export default function SideMenu({
  open,
  onClose,
  user,
  currency,
  onCurrencyChange,
  onLogout,
}: Props) {
  const pathname = usePathname();

  if (!open) {
    return null;
  }

  const firstName = user?.first_name || "";
  const lastName = user?.last_name || "";

  const fullName =
    `${firstName} ${lastName}`.trim() || "PayNova User";

  const initial = fullName.charAt(0).toUpperCase();

  const active = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname.startsWith(href);
  };

  return (
    <div
      className="paynova-menu-overlay"
      onClick={onClose}
    >
      <aside
        className="paynova-side-menu"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="paynova-side-menu-header">
          <div className="paynova-menu-logo">
            PayNova
          </div>

          <button
            type="button"
            className="paynova-menu-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="paynova-menu-section">
          <div className="paynova-menu-section-title">
            Main Menu
          </div>

          {mainMenu.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`paynova-menu-link ${
                  active(item.href) ? "active" : ""
                }`}
              >
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="paynova-menu-section">
          <div className="paynova-menu-section-title">
            Account
          </div>

          {accountMenu.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`paynova-menu-link ${
                  active(item.href) ? "active" : ""
                }`}
              >
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="paynova-menu-account">
          <div className="paynova-menu-user">
            <div className="paynova-avatar">
              {initial}
            </div>

            <div>
              <div className="paynova-menu-user-name">
                {fullName}
              </div>

              <div className="paynova-menu-user-email">
                {user?.email || "No email available"}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 15,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <span
              style={{
                color: "#647084",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              Currency
            </span>

            <div className="paynova-currency-switcher">
              <button
                type="button"
                className={`paynova-currency-option ${
                  currency === "NGN" ? "active" : ""
                }`}
                onClick={() => onCurrencyChange("NGN")}
              >
                NGN
              </button>

              <button
                type="button"
                className={`paynova-currency-option ${
                  currency === "USD" ? "active" : ""
                }`}
                onClick={() => onCurrencyChange("USD")}
              >
                USD
              </button>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: "0 14px 25px",
          }}
        >
          <button
            type="button"
            className="paynova-menu-link"
            onClick={onLogout}
            style={{
              color: "#dc2626",
              border: 0,
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <LogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
}