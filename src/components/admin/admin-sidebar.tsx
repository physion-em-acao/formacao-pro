import { adminNavItems } from "@/config/navigation";
import { can } from "@/lib/auth/permissions";
import { requireAdmin } from "@/lib/auth/session";

import { SidebarPanel } from "./sidebar-panel";

export async function AdminSidebar() {
  const session = await requireAdmin();
  const allowedHrefs = adminNavItems
    .filter((item) => can(session.role, item.permission))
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
