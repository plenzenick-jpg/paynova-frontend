"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import AppHeader from "./AppHeader";
import AppNavigation from "./AppNavigation";
import SideMenu from "./SideMenu";
import HelpWidget from "./HelpWidget";

type Currency = "NGN" | "USD";

type Props = {
  children: ReactNode;

  title: string;

  user?: {
    first_name?: string;
    last_name?: string;
    email?: string;
  } | null;

  currency: Currency;

  onCurrencyChange: (
    nextCurrency: Currency,
  ) => void;

  onMenuOpen: () => void;

  onLogout: () => void;
};


function getPageTitle(pathname: string) {
  if (pathname === "/dashboard") {
    return "Dashboard";
  }

  if (pathname.startsWith("/deposit")) {
    return "Deposit";
  }

  if (pathname.startsWith("/withdrawal")) {
    return "Withdraw";
  }

  if (pathname.startsWith("/wallet")) {
    return "Wallet";
  }

  if (pathname.startsWith("/tasks")) {
    return "Tasks";
  }

  if (pathname.startsWith("/investments")) {
    return "Investments";
  }

  if (pathname.startsWith("/transactions")) {
    return "Transactions";
  }

  if (pathname.startsWith("/referrals")) {
    return "Referrals";
  }

  if (pathname.startsWith("/notifications")) {
    return "Notifications";
  }

  if (pathname.startsWith("/settings")) {
    return "Settings";
  }

  if (pathname.startsWith("/support")) {
    return "Support";
  }

  return "PayNova";
}

export default function AppShell({
  children,
  user,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);

  const [currency, setCurrency] =
    useState<Currency>("NGN");

  useEffect(() => {
    const storedCurrency =
      window.localStorage.getItem(
        "paynova_currency"
      );

    if (
      storedCurrency === "NGN" ||
      storedCurrency === "USD"
    ) {
      setCurrency(storedCurrency);
    }
  }, []);

  function handleCurrencyChange(
    nextCurrency: Currency
  ) {
    setCurrency(nextCurrency);

    window.localStorage.setItem(
      "paynova_currency",
      nextCurrency
    );
  }

  function handleLogout() {
    /*
     * Keep the existing PayNova logout mechanism
     * here when we connect this shell to the current
     * authentication implementation.
     *
     * For now we remove common local auth values.
     */

    const authKeys = [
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

  return (
    <div className="paynova-app">
      <div className="paynova-page">
        <AppHeader
          title={getPageTitle(pathname)}
          user={user}
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
          onMenuOpen={() => setMenuOpen(true)}
          onLogout={handleLogout}
        />

        <main className="paynova-content">
          {children}
        </main>
      </div>

      <HelpWidget />

      <AppNavigation
        onMenuOpen={() => setMenuOpen(true)}
      />

      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        onLogout={handleLogout}
      />
    </div>
  );
}