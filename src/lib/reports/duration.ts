import type { EnrollmentStatus } from "@/types/database";

import { DAY_MS } from "./payment-stats";

const AVG_MONTH_DAYS = 30.4375;

/** Meses (1 casa decimal) entre duas datas ISO; nunca negativo. */
export function monthsBetween(startIso: string, endIso: string): number {
  const days = Math.max(0, (Date.parse(endIso) - Date.parse(startIso)) / DAY_MS);
  return Math.round((days / AVG_MONTH_DAYS) * 10) / 10;
}

/** Fim da permanência: cancelamento/expiração, ou null se segue ativo. */
export function permanenceEnd(
  row: {
    status: EnrollmentStatus;
    cancelled_at: string | null;
    expires_at: string | null;
    updated_at: string;
  },
  now: number = Date.now(),
): string | null {
  if (row.status === "cancelled") return row.cancelled_at ?? row.updated_at;
  if (row.status === "expired" || row.status === "completed") {
    const end = row.expires_at ?? row.updated_at;
    return Date.parse(end) < now ? end : null;
  }
  return null;
}

/**
 * Saída de uma assinatura encerrada: o primeiro vencimento não pago, quando
 * anterior ao cancelamento registrado (que pode ser só a data da sincronização).
 */
export function subscriptionEnd(
  row: Parameters<typeof permanenceEnd>[0],
  missedDueAt: string | null,
  now: number = Date.now(),
): string | null {
  const end = permanenceEnd(row, now);
  if (!end || !missedDueAt) return end;
  return Date.parse(missedDueAt) < Date.parse(end) ? missedDueAt : end;
}

const RECURRENCE_BUCKETS = ["Sem pagamento", "1ª", "2ª", "3ª", "4ª", "5ª", "6ª ou mais"];

export function recurrenceBucket(paidCount: number): string {
  return RECURRENCE_BUCKETS[Math.min(paidCount, RECURRENCE_BUCKETS.length - 1)];
}

const PERMANENCE_BUCKETS: Array<{ label: string; maxMonths: number }> = [
  { label: "Menos de 1 mês", maxMonths: 1 },
  { label: "1 a 3 meses", maxMonths: 3 },
  { label: "3 a 6 meses", maxMonths: 6 },
  { label: "6 a 12 meses", maxMonths: 12 },
  { label: "Mais de 12 meses", maxMonths: Infinity },
];

export function permanenceBucket(months: number): string {
  return PERMANENCE_BUCKETS.find((bucket) => months < bucket.maxMonths)!.label;
}

/** Conta ocorrências mantendo a ordem das faixas (inclusive as vazias). */
export function countBuckets(labels: string[], order: "recurrence" | "permanence") {
  const all = order === "recurrence" ? RECURRENCE_BUCKETS : PERMANENCE_BUCKETS.map((b) => b.label);
  return all.map((label) => ({ label, value: labels.filter((item) => item === label).length }));
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const value = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Math.round(value * 10) / 10;
}
