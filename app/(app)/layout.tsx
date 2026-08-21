import type { ReactNode } from "react";

import AuthGuard from "@/components/auth/AuthGuard";
import AppNavigation from "@/components/layout/AppNavigation";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f5faf7] text-[#0f1720]">
        <AppNavigation />

        <main className="min-h-screen lg:ml-[250px]">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}