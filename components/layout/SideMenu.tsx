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
  ChevronRight,
  Sparkles,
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

  const firstName = user?.first_name?.trim() || "";
  const lastName = user?.last_name?.trim() || "";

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
      className="
        fixed inset-0 z-[100]
        bg-black/60
        backdrop-blur-sm
      "
      onClick={onClose}
      aria-hidden="true"
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="PayNova navigation menu"
        onClick={(event) => event.stopPropagation()}
        className="
          relative flex h-full w-[300px] max-w-[88vw]
          flex-col overflow-hidden
          border-r border-white/[0.07]
          bg-[#090a10]
          text-white
          shadow-[20px_0_80px_rgba(0,0,0,0.45)]
        "
      >
        {/* =====================================================
            BACKGROUND
        ===================================================== */}

        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="
              absolute -left-28 -top-28
              h-[300px] w-[300px]
              rounded-full
              bg-[#635BFF]/10
              blur-[100px]
            "
          />

          <div
            className="
              absolute -right-32 top-[35%]
              h-[260px] w-[260px]
              rounded-full
              bg-blue-500/[0.04]
              blur-[100px]
            "
          />

          <div
            className="
              absolute inset-0
              opacity-[0.025]
            "
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
        </div>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="relative flex items-center justify-between border-b border-white/[0.06] px-5 py-5">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="group flex items-center gap-3"
          >
            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-[13px]
                bg-gradient-to-br
                from-[#635BFF]
                to-[#4F46E5]
                shadow-[0_8px_24px_rgba(99,91,255,0.22)]
                transition-transform duration-200
                group-hover:scale-[1.03]
              "
            >
              <PayNovaLogo size={19} />
            </div>

            <div>
              <p className="text-[18px] font-black tracking-[-0.05em]">
                PayNova
              </p>

              <p className="mt-0.5 text-[7px] font-black uppercase tracking-[0.2em] text-[#9B96FF]">
                Digital finance
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="
              flex h-9 w-9 items-center justify-center
              rounded-xl
              border border-white/[0.07]
              bg-white/[0.025]
              text-white/30
              transition
              hover:border-white/[0.12]
              hover:bg-white/[0.06]
              hover:text-white
            "
          >
            <X size={17} strokeWidth={1.8} />
          </button>
        </div>

        {/* =====================================================
            NAVIGATION
        ===================================================== */}

        <nav className="relative flex-1 overflow-y-auto px-3 py-5 scrollbar-none">
          <MenuSection title="Main Menu">
            {mainMenu.map((item) => (
              <MenuLink
                key={item.href}
                {...item}
                active={active(item.href)}
                onClose={onClose}
              />
            ))}
          </MenuSection>

          <div className="my-5 h-px bg-white/[0.045]" />

          <MenuSection title="Account">
            {accountMenu.map((item) => (
              <MenuLink
                key={item.href}
                {...item}
                active={active(item.href)}
                onClose={onClose}
              />
            ))}
          </MenuSection>
        </nav>

        {/* =====================================================
            BOTTOM AREA
        ===================================================== */}

        <div className="relative border-t border-white/[0.06] px-3 pb-4 pt-3">
          {/* Currency */}

          <div className="mb-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#635BFF]/10 text-[#9B96FF]">
                  <Sparkles size={13} strokeWidth={1.8} />
                </div>

                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/30">
                    Display currency
                  </p>

                  <p className="mt-0.5 text-[10px] font-bold text-white/55">
                    Choose your currency
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-black/20 p-1">
              <CurrencyButton
                value="NGN"
                active={currency === "NGN"}
                onClick={() => onCurrencyChange("NGN")}
              />

              <CurrencyButton
                value="USD"
                active={currency === "USD"}
                onClick={() => onCurrencyChange("USD")}
              />
            </div>
          </div>

          {/* User */}

          <Link
            href="/settings"
            onClick={onClose}
            className="
              group flex items-center gap-3
              rounded-2xl
              border border-white/[0.06]
              bg-white/[0.025]
              p-3
              transition
              hover:border-white/[0.1]
              hover:bg-white/[0.045]
            "
          >
            <div
              className="
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl
                bg-gradient-to-br
                from-[#635BFF]/30
                to-[#4F46E5]/20
                text-sm font-black
                text-[#B5B1FF]
                ring-1 ring-[#635BFF]/20
              "
            >
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-black text-white/75">
                {fullName}
              </p>

              <p className="mt-0.5 truncate text-[9px] font-medium text-white/25">
                {user?.email || "Account settings"}
              </p>
            </div>

            <ChevronRight
              size={15}
              className="
                shrink-0
                text-white/15
                transition-transform duration-200
                group-hover:translate-x-0.5
                group-hover:text-white/40
              "
            />
          </Link>

          {/* Logout */}

          <button
            type="button"
            onClick={onLogout}
            className="
              mt-2 flex min-h-11 w-full items-center gap-3
              rounded-xl
              px-3
              text-left
              text-xs font-black
              text-red-300/55
              transition
              hover:bg-red-500/[0.06]
              hover:text-red-300
            "
          >
            <div
              className="
                flex h-8 w-8 items-center justify-center
                rounded-lg
                bg-red-500/[0.06]
              "
            >
              <LogOut size={15} strokeWidth={1.8} />
            </div>

            <span>Log out</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

/* ============================================================
   MENU SECTION
============================================================ */

function MenuSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <p className="mb-2 px-3 text-[8px] font-black uppercase tracking-[0.18em] text-white/20">
        {title}
      </p>

      <div className="space-y-1">{children}</div>
    </section>
  );
}

/* ============================================================
   MENU LINK
============================================================ */

function MenuLink({
  label,
  href,
  icon: Icon,
  active,
  onClose,
}: {
  label: string;
  href: string;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
  }>;
  active: boolean;
  onClose: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClose}
      aria-current={active ? "page" : undefined}
      className={`
        group relative flex min-h-11 items-center gap-3
        rounded-xl px-3
        transition-all duration-200
        ${
          active
            ? "border border-[#635BFF]/15 bg-[#635BFF]/10 text-white"
            : "border border-transparent text-white/38 hover:border-white/[0.05] hover:bg-white/[0.035] hover:text-white/75"
        }
      `}
    >
      {/* Active indicator */}

      {active && (
        <span
          className="
            absolute left-0
            h-6 w-[3px]
            rounded-r-full
            bg-[#817AFF]
            shadow-[0_0_12px_rgba(129,122,255,0.65)]
          "
        />
      )}

      {/* Icon */}

      <div
        className={`
          flex h-8 w-8 shrink-0 items-center justify-center
          rounded-lg
          transition
          ${
            active
              ? "bg-[#635BFF]/15 text-[#A7A3FF]"
              : "bg-white/[0.025] text-white/25 group-hover:bg-white/[0.05] group-hover:text-white/60"
          }
        `}
      >
        <Icon size={16} strokeWidth={active ? 2 : 1.8} />
      </div>

      {/* Label */}

      <span
        className={`
          flex-1 text-[11px]
          ${
            active
              ? "font-black text-white"
              : "font-semibold"
          }
        `}
      >
        {label}
      </span>

      {/* Arrow */}

      <ChevronRight
        size={13}
        className={`
          transition-all duration-200
          ${
            active
              ? "translate-x-0 text-[#8F89FF]/60"
              : "-translate-x-1 text-transparent group-hover:translate-x-0 group-hover:text-white/15"
          }
        `}
      />
    </Link>
  );
}

/* ============================================================
   CURRENCY BUTTON
============================================================ */

function CurrencyButton({
  value,
  active,
  onClick,
}: {
  value: "NGN" | "USD";
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        min-h-8 rounded-lg
        text-[9px] font-black
        transition
        ${
          active
            ? "bg-[#635BFF] text-white shadow-[0_5px_16px_rgba(99,91,255,0.2)]"
            : "text-white/25 hover:bg-white/[0.04] hover:text-white/60"
        }
      `}
    >
      {value}
    </button>
  );
}

/* ============================================================
   LOGO
============================================================ */

function PayNovaLogo({
  size = 21,
}: {
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 5.5h7.5A4.5 4.5 0 0 1 19 10v4a4.5 4.5 0 0 1-4.5 4.5H7V5.5Z"
        stroke="white"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      <path
        d="M7 9.5h7"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      <path
        d="M7 13.5h4"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}