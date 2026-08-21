"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const navigation = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Investments", href: "#investments" },
  { label: "Task Wallet", href: "#tasks" },
];

function PayNovaLogo() {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-gradient-to-br from-[#635BFF] via-[#5548ee] to-[#4338ca] shadow-lg shadow-[#635BFF]/20">
      <div className="absolute -right-2 -top-2 h-7 w-7 rounded-full bg-white/15 blur-md" />

      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="relative"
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
    </div>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container-paynova px-4 pt-3 sm:pt-4">
        <nav
          className={`relative overflow-hidden rounded-[20px] border border-white/80 bg-white/80 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-all duration-300 ${
            open ? "shadow-[0_20px_60px_rgba(15,23,42,0.12)]" : ""
          }`}
          aria-label="Main navigation"
        >
          <div className="flex h-[66px] items-center justify-between px-1 sm:h-[70px] sm:px-2">
            {/* BRAND */}
            <Link
              href="/"
              onClick={closeMenu}
              className="group flex items-center gap-3"
              aria-label="PayNova home"
            >
              <PayNovaLogo />

              <div className="leading-none">
                <div className="text-[18px] font-black tracking-[-0.045em] text-gray-950 sm:text-[19px]">
                  PayNova
                </div>

                <div className="mt-1.5 hidden text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400 min-[400px]:block">
                  Finance, simplified
                </div>
              </div>
            </Link>

            {/* DESKTOP NAVIGATION */}
            <div className="hidden items-center gap-1 md:flex">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-xl px-3.5 py-2.5 text-[13px] font-bold text-gray-500 transition-all duration-200 hover:bg-gray-50 hover:text-gray-950 lg:px-4"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* DESKTOP ACTIONS */}
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="rounded-xl px-4 py-2.5 text-[13px] font-bold text-gray-600 transition-all duration-200 hover:bg-gray-50 hover:text-gray-950"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="group relative overflow-hidden rounded-xl bg-gray-950 px-5 py-2.5 text-[13px] font-bold text-white shadow-lg shadow-gray-950/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-xl hover:shadow-gray-950/15"
              >
                <span className="relative z-10">Get started</span>

                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              </Link>
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 md:hidden ${
                open
                  ? "border-gray-950 bg-gray-950 text-white"
                  : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
              }`}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-navigation"
            >
              <MenuIcon open={open} />
            </button>
          </div>

          {/* MOBILE NAVIGATION */}
          <div
            id="mobile-navigation"
            className={`grid transition-[grid-template-rows,opacity] duration-300 md:hidden ${
              open
                ? "grid-rows-[1fr] opacity-100"
                : "pointer-events-none grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="border-t border-gray-100 px-1 pb-4 pt-3">
                <div className="rounded-2xl bg-gray-50/80 p-1.5">
                  {navigation.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-bold text-gray-700 transition hover:bg-white hover:text-gray-950"
                    >
                      <span>{item.label}</span>

                      <span
                        className="text-gray-300"
                        aria-hidden="true"
                      >
                        →
                      </span>
                    </a>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-sm font-bold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
                  >
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMenu}
                    className="rounded-xl bg-gray-950 px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-gray-950/10 transition hover:bg-gray-800"
                  >
                    Get started
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}