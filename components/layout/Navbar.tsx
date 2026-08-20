"use client";

import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50">
      <div className="container-paynova pt-4">
        <nav className="rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <a href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BFF] text-lg font-black text-white shadow-lg shadow-[#635BFF]/20">
                P
              </div>

              <div>
                <div className="text-[17px] font-black tracking-tight">
                  PayNova
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400">
                  Finance, simplified
                </div>
              </div>
            </a>

            <div className="hidden items-center gap-8 md:flex">
              <a
                href="#features"
                className="text-sm font-medium text-gray-600 transition hover:text-gray-950"
              >
                Features
              </a>

              <a
                href="#how-it-works"
                className="text-sm font-medium text-gray-600 transition hover:text-gray-950"
              >
                How it works
              </a>

              <a
                href="#investments"
                className="text-sm font-medium text-gray-600 transition hover:text-gray-950"
              >
                Investments
              </a>

              <a
                href="#tasks"
                className="text-sm font-medium text-gray-600 transition hover:text-gray-950"
              >
                Task Wallet
              </a>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <a
                href="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Log in
              </a>

              <a
                href="/register"
                className="rounded-xl bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Get started
              </a>
            </div>

            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 md:hidden"
              aria-label="Toggle menu"
            >
              <div className="space-y-1.5">
                <span className="block h-0.5 w-5 bg-gray-900" />
                <span className="block h-0.5 w-5 bg-gray-900" />
                <span className="block h-0.5 w-3 bg-gray-900" />
              </div>
            </button>
          </div>

          {open && (
            <div className="border-t border-gray-100 pt-4 md:hidden">
              <div className="flex flex-col gap-1">
                {[
                  ["Features", "#features"],
                  ["How it works", "#how-it-works"],
                  ["Investments", "#investments"],
                  ["Task Wallet", "#tasks"],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    {label}
                  </a>
                ))}

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <a
                    href="/login"
                    className="rounded-xl border border-gray-200 px-4 py-3 text-center text-sm font-semibold"
                  >
                    Log in
                  </a>

                  <a
                    href="/register"
                    className="rounded-xl bg-gray-950 px-4 py-3 text-center text-sm font-semibold text-white"
                  >
                    Get started
                  </a>
                </div>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}