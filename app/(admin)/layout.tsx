import type { ReactNode } from "react";

import AdminGuard from "@/components/admin/AdminGuard";
import AdminNavigation from "@/components/admin/AdminNavigation";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-[#f7f9fc]">
        <AdminNavigation />

        <main className="lg:ml-[260px]">
          {children}
        </main>
      </div>
    </AdminGuard>
  );
}