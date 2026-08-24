
"use client";

import {
  ReactNode,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import AppHeader from "./AppHeader";
import AppNavigation from "./AppNavigation";
import SideMenu from "./SideMenu";
import HelpWidget from "./HelpWidget";

type Currency = "NGN" | "USD";

type User = {
  first_name?: string;
  last_name?: string;
  email?: string;
};

type Props = {
  children: ReactNode;
  user?: User | null;
  title?: string;
};

/* ============================================================
   PAGE TITLE
============================================================ */

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") {
    return "Dashboard";
  }

  if (pathname.startsWith("/wallet")) {
    return "Wallet";
  }

  if (pathname.startsWith("/deposit")) {
    return "Deposit";
  }

  if (pathname.startsWith("/withdrawal")) {
    return "Withdraw";
  }

  if (pathname.startsWith("/transactions")) {
    return "Transactions";
  }

  if (pathname.startsWith("/notifications")) {
    return "Notifications";
  }

  if (pathname.startsWith("/tasks")) {
    return "Tasks";
  }

  if (pathname.startsWith("/investments")) {
    return "Investments";
  }

  if (pathname.startsWith("/referrals")) {
    return "Referrals";
  }

  if (pathname.startsWith("/settings")) {
    return "Settings";
  }

  if (pathname.startsWith("/support")) {
    return "Support";
  }

  return "PayNova";
}

/* ============================================================
   APP SHELL
============================================================ */

export default function AppShell({
  children,
  user,
  title,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [currency, setCurrency] =
    useState<Currency>("NGN");

  /* ==========================================================
     LOAD SAVED CURRENCY
  ========================================================== */

  useEffect(() => {
    const storedCurrency =
      window.localStorage.getItem(
        "paynova_currency",
      );

    if (
      storedCurrency === "NGN" ||
      storedCurrency === "USD"
    ) {
      setCurrency(storedCurrency);
    }
  }, []);

  /* ==========================================================
     CLOSE MENU AFTER NAVIGATION
  ========================================================== */

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  /* ==========================================================
     CURRENCY CHANGE
  ========================================================== */

  function handleCurrencyChange(
    nextCurrency: Currency,
  ) {
    setCurrency(nextCurrency);

    window.localStorage.setItem(
      "paynova_currency",
      nextCurrency,
    );
  }

  /* ==========================================================
     LOGOUT
  ========================================================== */

  function handleLogout() {
    const authKeys = [
      "paynova_access_token",
      "paynova_user",

      // Compatibility with older authentication keys.
      "access_token",
      "token",
      "paynova_token",
      "auth_token",
    ];

    authKeys.forEach((key) => {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    });

    setMenuOpen(false);

    router.replace("/login");
  }

  /* ==========================================================
     USER DISPLAY DATA
  ========================================================== */

  const firstName =
    user?.first_name?.trim() || "";

  const lastName =
    user?.last_name?.trim() || "";

  const fullName =
    `${firstName} ${lastName}`.trim() ||
    "User";

  const userInitial =
    firstName.charAt(0).toUpperCase() ||
    "U";

  const pageTitle =
    title || getPageTitle(pathname);

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div className="paynova-app min-h-screen">
      <div className="paynova-page min-h-screen">
        {/* ====================================================
            SHARED TOP HEADER
        ==================================================== */}

        <AppHeader
          title={pageTitle}
          userName={fullName}
          userEmail={user?.email || ""}
          userInitial={userInitial}
          currency={currency}
          onCurrencyChange={
            handleCurrencyChange
          }
          onMenuOpen={() =>
            setMenuOpen(true)
          }
          onLogout={handleLogout}
        />

        {/* ====================================================
            PAGE CONTENT

            The bottom padding ensures that page content does
            not disappear behind the shared mobile navigation.
        ==================================================== */}

        <main className="paynova-content min-h-[calc(100vh-68px)] pb-[92px]">
          {children}
        </main>
      </div>

      {/* ======================================================
          GLOBAL HELP WIDGET
      ====================================================== */}

      <HelpWidget />

      {/* ======================================================
          SHARED MOBILE BOTTOM NAVIGATION
      ====================================================== */}

      <AppNavigation
        onMenuOpen={() =>
          setMenuOpen(true)
        }
      />

      {/* ======================================================
          SHARED SIDE MENU
      ====================================================== */}

      <SideMenu
        open={menuOpen}
        onClose={() =>
          setMenuOpen(false)
        }
        user={user}
        currency={currency}
        onCurrencyChange={
          handleCurrencyChange
        }
        onLogout={handleLogout}
      />
    </div>
  );
}

