
"use client";

import type { ReactNode } from "react";

import AppShell from "@/components/layout/AppShell";
import { getStoredUser } from "@/lib/auth";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = getStoredUser();

  return (
    <AppShell user={user}>
      {children}
    </AppShell>
  );
}

