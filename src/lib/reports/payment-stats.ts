import type { EnrollmentStatus } from "@/types/database";

export const DAY_MS = 86_400_000;
/** Sem histórico suficiente para inferir o ciclo, assume cobrança mensal. */
const DEFAULT_CYCLE_DAYS = 30;
/** Pagamento até 1 dia depois do vencimento não conta como atraso (compensação). */
const LATE_GRACE_DAYS = 1;

const OPEN_STATUSES = new Set(["pending", "scheduled"]);

export type PaymentRow = {
  status: string;
  paid_at: string | null;
  due_at: string | null;
  amount_cents?: number;
};

export type PaymentStats = {
  paidCount: number;
  /** Soma paga em centavos; 0 quando os valores não foram carregados. */
  paidCents: number;
  lastPaidAt: string | null;
  /** Menor vencimento futuro de uma fatura ainda em aberto. */
  nextDueAt: string | null;
  /** Vencimento mais antigo, já passado, que ficou sem pagamento depois do último pago. */
  missedDueAt: string | null;
  /** Intervalo médio entre pagamentos (dias); null com menos de 2 pagamentos. */
  avgIntervalDays: number | null;
  /** Dias de atraso de cada mensalidade paga depois do vencimento. */
  lateDays: number[];
};

export const EMPTY_PAYMENT_STATS: PaymentStats = {
  paidCount: 0,
  paidCents: 0,
  lastPaidAt: null,
  nextDueAt: null,
  missedDueAt: null,
  avgIntervalDays: null,
  lateDays: [],
};

const toIso = (time: number | undefined) => (time == null ? null : new Date(time).toISOString());

const dueTimes = (rows: PaymentRow[]) =>
  rows
    .filter((row) => row.due_at)
    .map((row) => Date.parse(row.due_at!))
    .sort((a, b) => a - b);

/**
 * Resume as faturas de uma matrícula. Só o status indica pagamento: a Eduzz
 * preenche `paid_at` também em faturas abertas, e numa assinatura a fatura
 * cancelada é mensalidade não paga.
 */
export function summarizePayments(rows: PaymentRow[], now: number = Date.now()): PaymentStats {
  const paid = rows.filter((row) => row.status === "paid" && row.paid_at);
  const paidDates = paid.map((row) => Date.parse(row.paid_at!)).sort((a, b) => a - b);
  const lastPaid = paidDates.at(-1) ?? 0;

  const lateDays = paid
    .filter((row) => row.due_at)
    .map((row) => (Date.parse(row.paid_at!) - Date.parse(row.due_at!)) / DAY_MS)
    .filter((days) => days > LATE_GRACE_DAYS)
    .map((days) => Math.round(days));

  const span = paidDates.length > 1 ? paidDates[paidDates.length - 1] - paidDates[0] : null;

  return {
    paidCount: paidDates.length,
    paidCents: paid.reduce((sum, row) => sum + (row.amount_cents ?? 0), 0),
    lastPaidAt: toIso(paidDates.at(-1)),
    nextDueAt: toIso(
      dueTimes(rows.filter((row) => OPEN_STATUSES.has(row.status))).find((due) => due >= now),
    ),
    // Vencida com pagamento posterior foi substituída por outra fatura; não é dívida.
    missedDueAt: toIso(
      dueTimes(rows.filter((row) => row.status !== "paid")).find((due) => due < now && due > lastPaid),
    ),
    avgIntervalDays: span != null ? span / DAY_MS / (paidDates.length - 1) : null,
    lateDays,
  };
}

/**
 * Próximo vencimento: mensalidade vencida sem pagamento, senão a próxima em
 * aberto, senão último pagamento + ciclo observado. Encerradas não têm.
 */
export function estimateNextDue(stats: PaymentStats, status: EnrollmentStatus): string | null {
  if (status !== "active" && status !== "overdue") return null;
  if (stats.missedDueAt) return stats.missedDueAt;
  if (stats.nextDueAt) return stats.nextDueAt;
  if (!stats.lastPaidAt) return null;
  const cycle = stats.avgIntervalDays ?? DEFAULT_CYCLE_DAYS;
  return new Date(Date.parse(stats.lastPaidAt) + cycle * DAY_MS).toISOString();
}

/** Dias (inteiros) de `now` até a data; negativo quando já passou. */
export function daysUntil(iso: string, now: number = Date.now()): number {
  return Math.floor((Date.parse(iso) - now) / DAY_MS);
}
