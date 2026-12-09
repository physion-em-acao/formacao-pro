import type { Database } from "@/types/database";

export type AppRole = Database["public"]["Enums"]["app_role"];

export const ROLE_LABELS: Record<AppRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  operator: "Operador",
};

export type Permission =
  | "records:view"
  | "sales:view"
  | "campaigns:approve"
  | "integrations:manage"
  | "settings:manage"
  | "users:manage";

const ROLE_PERMISSIONS: Record<AppRole, readonly Permission[]> = {
  owner: [
    "records:view",
    "sales:view",
    "campaigns:approve",
    "integrations:manage",
    "settings:manage",
    "users:manage",
  ],
  admin: [
    "records:view",
    "sales:view",
    "campaigns:approve",
    "integrations:manage",
    "settings:manage",
    "users:manage",
  ],
  operator: ["records:view"],
};

export function can(role: AppRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsOf(role: AppRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}
