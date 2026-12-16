import { SALES_REPORTING_START } from "@/lib/records/enrollments/sales-types";

/** Brasil não tem horário de verão desde 2019: São Paulo é sempre UTC-3. */
const SAO_PAULO_OFFSET = "-03:00";

export interface ReportPeriod {
  /** AAAA-MM */
  key: string;
  label: string;
  /** Início do mês (inclusivo) em ISO UTC. */
  startIso: string;
  /** Início do mês seguinte (exclusivo) em ISO UTC. */
  endIso: string;
}

const MONTH_KEY = /^(\d{4})-(0[1-9]|1[0-2])$/;

const monthLabel = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** AAAA-MM da data no fuso de São Paulo. */
export function monthKeyOf(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
  }).format(now);
}

function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

function toKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function buildPeriod(year: number, month: number): ReportPeriod {
  const next = shiftMonth(year, month, 1);
  const label = monthLabel.format(new Date(Date.UTC(year, month - 1, 1)));

  return {
    key: toKey(year, month),
    label: label.charAt(0).toUpperCase() + label.slice(1),
    startIso: new Date(`${toKey(year, month)}-01T00:00:00${SAO_PAULO_OFFSET}`).toISOString(),
    endIso: new Date(`${toKey(next.year, next.month)}-01T00:00:00${SAO_PAULO_OFFSET}`).toISOString(),
  };
}

/** Mês do parâmetro `mes` (AAAA-MM); inválido ou futuro cai no mês atual. */
export function parseReportPeriod(value: unknown, now: Date = new Date()): ReportPeriod {
  const current = monthKeyOf(now);
  const key =
    typeof value === "string" && MONTH_KEY.test(value) && value <= current
      ? value
      : current;
  const [year, month] = key.split("-").map(Number);
  return buildPeriod(year, month);
}

/** Meses disponíveis no seletor: do início comercial até o mês atual (mais recente primeiro). */
export function listReportMonths(now: Date = new Date()): ReportPeriod[] {
  const [startYear, startMonth] = SALES_REPORTING_START.split("-").map(Number);
  const [endYear, endMonth] = monthKeyOf(now).split("-").map(Number);
  const months: ReportPeriod[] = [];

  let cursor = { year: endYear, month: endMonth };
  while (toKey(cursor.year, cursor.month) >= toKey(startYear, startMonth)) {
    months.push(buildPeriod(cursor.year, cursor.month));
    cursor = shiftMonth(cursor.year, cursor.month, -1);
  }

  return months;
}
