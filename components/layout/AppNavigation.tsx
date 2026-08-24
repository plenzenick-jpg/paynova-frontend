"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  WalletCards,
  ListTodo,
  TrendingUp,
} from "lucide-react";

type Props = {
  onMenuOpen: () => void;
};

const items = [
  {
    href: "/dashboard",
    label: "Home",
    icon: Home,
  },
  {
    href: "/wallet",
    label: "Wallet",
    icon: WalletCards,
  },
  {
    href: "/tasks",
    label: "Tasks",
    icon: ListTodo,
  },
  {
    href: "/investments",
    label: "Invest",
    icon: TrendingUp,
  },
];

function isItemActive(
  pathname: string,
  href: string,
) {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

export default function AppNavigation({
  onMenuOpen,
}: Props) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[620px] border-t border-[#dce3eb] bg-white/95 px-3 pb-[calc(env(safe-area-inset-bottom)+6px)] pt-2 backdrop-blur-xl">
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(
            pathname,
            item.href,
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl transition ${
                active
                  ? "text-[#0b1f3a]"
                  : "text-[#9aa5b1]"
              }`}
            >
              <span
                className={`flex h-8 w-10 items-center justify-center rounded-xl ${
                  active
                    ? "bg-[#e8eef5]"
                    : ""
                }`}
              >
                <Icon
                  size={18}
                  strokeWidth={
                    active ? 2.1 : 1.7
                  }
                />
              </span>

              <span
                className={`text-[8px] font-black ${
                  active
                    ? "text-[#0b1f3a]"
                    : "text-[#9aa5b1]"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onMenuOpen}
          className="flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl text-[#9aa5b1] transition active:scale-95"
        >
          <span className="flex h-8 w-10 items-center justify-center rounded-xl">
            <span className="text-lg leading-none">
              ☰
            </span>
          </span>

          <span className="text-[8px] font-black">
            Menu
          </span>
        </button>
      </div>
    </nav>
  );
}