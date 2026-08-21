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
      <div className="min-h-screen bg-[#f6faf8] text-[#10251b]">
        <AdminNavigation />

        <main
          className="
            min-h-screen
            lg:ml-[260px]
            transition-[margin]
            duration-300
          "
        >
          <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </AdminGuard>
  );
}