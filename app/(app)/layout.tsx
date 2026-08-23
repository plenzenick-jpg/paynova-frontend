"use client";

import { useState } from "react";

import AppNavigation from "@/components/layout/AppNavigation";
import Navbar from "@/components/layout/Navbar";
import AppMenu from "@/components/layout/AppMenu";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="paynova-app">
      <div className="paynova-app-content">
        <Navbar
          onMenuOpen={() => setMenuOpen(true)}
        />

        <main>{children}</main>
      </div>

      <AppNavigation
        onMenuOpen={() => setMenuOpen(true)}
      />

      {menuOpen && (
        <>
          <button
            type="button"
            className="paynova-menu-overlay"
            onClick={closeMenu}
            aria-label="Close menu"
          />

          <AppMenu
            onClose={closeMenu}
          />
        </>
      )}
    </div>
  );
}