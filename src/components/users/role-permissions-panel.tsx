import { Check } from "lucide-react";

import { DataPanel } from "@/components/admin/data-panel";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { permissionsOf, ROLE_LABELS, type AppRole, type Permission } from "@/lib/auth/permissions";

function humanizePermission(permission: Permission): string {
  return permission
    .split(":")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" · ");
}

export function RolePermissionsPanel({ role }: { role: AppRole }) {
  const permissions = permissionsOf(role);

  return (
    <DataPanel
      title="Permissões do papel"
      description={`O que o papel ${ROLE_LABELS[role]} pode fazer no painel.`}
    >
      <ul className="divide-y divide-border-subtle">
        {permissions.map((permission) => (
          <li key={permission} className="flex items-center gap-3 px-4 py-3 text-sm">
            <Check
              size={ICON_SIZE.sm}
              strokeWidth={ICON_STROKE}
              absoluteStrokeWidth
              className="shrink-0 text-success-foreground"
            />
            <span className="text-foreground">{humanizePermission(permission)}</span>
            <code className="ml-auto text-xs text-muted-foreground">{permission}</code>
          </li>
        ))}
      </ul>
    </DataPanel>
  );
}
