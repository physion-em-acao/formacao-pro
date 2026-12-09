import { AdminBottomNav } from "@/components/admin/admin-bottom-nav";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { getAllowedAdminHrefs } from "@/lib/admin/allowed-nav";
import { requireAdmin } from "@/lib/auth/session";

import { SidebarPanel } from "./sidebar-panel";

export async function AdminSidebar() {
  const session = await requireAdmin();
  const allowedHrefs = getAllowedAdminHrefs(session.role);

  return (
    <SidebarPanel
      displayName={session.fullName ?? session.email}
      allowedHrefs={allowedHrefs}
      notifications={<NotificationBell layout="row" side="right" align="end" />}
    />
  );
}

export async function AdminMobileNav() {
  const session = await requireAdmin();
  const allowedHrefs = getAllowedAdminHrefs(session.role);
  return <AdminBottomNav allowedHrefs={allowedHrefs} />;
}

export function AdminSidebarSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="mx-auto size-16 animate-pulse rounded-full bg-muted" />
      <div className="mx-auto h-4 w-28 animate-pulse rounded bg-muted" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-11 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

export function AdminMobileNavSkeleton() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 h-16 border-t border-border-subtle bg-sidebar md:hidden"
      aria-hidden
    />
  );
}
