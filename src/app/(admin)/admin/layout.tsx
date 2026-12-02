import { Suspense } from "react";

import {
  AdminSidebar,
  AdminSidebarSkeleton,
} from "@/components/admin/admin-sidebar";
import { AdminShell } from "@/components/admin/admin-shell";

// Layout autenticado: não há shell estático útil sem a sessão.
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminShell
      sidebar={
        <Suspense fallback={<AdminSidebarSkeleton />}>
          <AdminSidebar />
        </Suspense>
      }
    >
      {children}
    </AdminShell>
  );
}
