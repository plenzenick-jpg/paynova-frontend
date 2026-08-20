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
      <div className="min-h-screen bg-[#f7f9fc]">
        <AppNavigation />

        <div className="lg:ml-[250px]">
          {children}
        </div>
      </div>
    </AuthGuard>
  );
}