import { Suspense } from "react";

import {
  AdminMobileNav,
  AdminMobileNavSkeleton,
  AdminSidebar,
  AdminSidebarSkeleton,
} from "@/components/admin/admin-sidebar";
import { AdminShell } from "@/components/admin/admin-shell";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { InstallPrompt } from "@/components/pwa/install-prompt";

// Layout autenticado: não há shell estático útil sem a sessão.
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminShell
      mobileHeaderActions={
        <Suspense fallback={null}>
          <NotificationBell />
        </Suspense>
      }
      sidebar={
        <Suspense fallback={<AdminSidebarSkeleton />}>
          <AdminSidebar />
        </Suspense>
      }
      mobileNav={
        <>
          <Suspense fallback={<AdminMobileNavSkeleton />}>
            <AdminMobileNav />
          </Suspense>
          <InstallPrompt />
        </>
      }
    >
      {children}
    </AdminShell>
  );
}
