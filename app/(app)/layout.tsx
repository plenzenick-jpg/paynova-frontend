"use client";

import {
  type ReactNode,
  useEffect,
  useState,
} from "react";

import AppShell from "@/components/layout/AppShell";
import { getStoredUser } from "@/lib/auth";

type StoredUser = ReturnType<typeof getStoredUser>;

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<StoredUser>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  return (
    <AppShell user={user}>
      {children}
    </AppShell>
  );
}