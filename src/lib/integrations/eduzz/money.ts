import "server-only";

import type { EduzzMoney } from "./client";

/** Converte valor monetário Eduzz (ex.: 49.9) para centavos. */
export function eduzzMoneyToCents(
  money: EduzzMoney | null | undefined,
): number | null {
  if (!money || typeof money.value !== "number" || Number.isNaN(money.value)) {
    return null;
  }
  return Math.round(money.value * 100);
}

export function eduzzMoneyCurrency(
  money: EduzzMoney | null | undefined,
  fallback = "BRL",
): string {
  const currency = money?.currency?.trim();
  return currency && currency.length > 0 ? currency.toUpperCase() : fallback;
}
