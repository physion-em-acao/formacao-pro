import { adminNavGroups, adminNavItems } from "@/config/navigation";
import { can } from "@/lib/auth/permissions";
import { requireAdmin } from "@/lib/auth/session";

import { SidebarPanel } from "./sidebar-panel";

export async function AdminSidebar() {
  const session = await requireAdmin();

  const groupLockedHrefs = new Set(
    adminNavGroups
      .filter((group) => {
        const required = group.requireAnyPermission;
        if (!required || required.length === 0) return false;
        return !required.some((permission) => can(session.role, permission));
      })
      .flatMap((group) => group.items.map((item) => item.href)),
  );

  const allowedHrefs = adminNavItems
    .filter(
      (item) =>
        can(session.role, item.permission) && !groupLockedHrefs.has(item.href),
    )
    .map((item) => item.href);

  return (
    <SidebarPanel
      displayName={session.fullName ?? session.email}
      allowedHrefs={allowedHrefs}
    />
  );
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
