import type { AppRole } from "@/lib/auth/permissions";

/** Papéis que recebem avisos de vendas/renovações. */
export const SALE_PUSH_ROLES: AppRole[] = ["owner", "admin"];

export function canReceiveSalePush(role: AppRole): boolean {
  return SALE_PUSH_ROLES.includes(role);
}
