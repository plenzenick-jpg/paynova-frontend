"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Wallet,
  CheckSquare,
  Menu,
} from "lucide-react";

type Props = {
  onMenuOpen: () => void;
};

const navigation = [
  {
    label: "Home",
    href: "/dashboard",
    icon: Home,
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
];

export default function AppNavigation({
  onMenuOpen,
}: Props) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname.startsWith(href);
  };

  return (
    <nav
      className="paynova-bottom-nav"
      aria-label="App navigation"
    >
      <div className="paynova-bottom-nav-inner">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`paynova-bottom-nav-item ${
                active ? "active" : ""
              }`}
              aria-current={active ? "page" : undefined}
            >
              <Icon
                aria-hidden="true"
                strokeWidth={1.7}
              />

              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          className="paynova-bottom-nav-item"
          onClick={onMenuOpen}
          aria-label="Open app menu"
        >
          <Menu
            aria-hidden="true"
            strokeWidth={1.7}
          />

          <span>Menu</span>
        </button>
      </div>
    </nav>
  );
}