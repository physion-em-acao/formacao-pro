import "server-only";

import { adminNavGroups, adminNavItems } from "@/config/navigation";
import { can, type AppRole } from "@/lib/auth/permissions";

/** Hrefs do menu admin permitidos para o papel atual. */
export function getAllowedAdminHrefs(role: AppRole): string[] {
  const groupLockedHrefs = new Set(
    adminNavGroups
      .filter((group) => {
        const required = group.requireAnyPermission;
        if (!required || required.length === 0) return false;
        return !required.some((permission) => can(role, permission));
      })
      .flatMap((group) => group.items.map((item) => item.href)),
  );

  return adminNavItems
    .filter(
      (item) =>
        can(role, item.permission) && !groupLockedHrefs.has(item.href),
    )
    .map((item) => item.href);
}
