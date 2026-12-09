import type { EnrollmentStatus } from "@/types/database";

const DAY_MS = 86_400_000;

export type AccessTone = "success" | "warning" | "danger" | "neutral";

export type AccessInfo = {
  /** ISO da data de fim de acesso; null = sem expiração ou sem matrícula. */
  expiresAt: string | null;
  hasActive: boolean;
  label: string;
  tone: AccessTone;
};

type EnrollmentLike = { status: EnrollmentStatus; expires_at: string | null };

function latestExpiration(rows: EnrollmentLike[]): string | null {
  return rows.reduce<string | null>((latest, row) => {
    if (!row.expires_at) return latest;
    return !latest || Date.parse(row.expires_at) > Date.parse(latest)
      ? row.expires_at
      : latest;
  }, null);
}

function dayNumber(ms: number, timeZone: string): number {
  const key = new Intl.DateTimeFormat("en-CA", { timeZone }).format(ms);
  return Date.parse(`${key}T00:00:00Z`) / DAY_MS;
}

/**
 * Diferença em dias de calendário entre `iso` e hoje. A data alvo é lida em
 * UTC (como as datas Eduzz são exibidas) e "hoje" no fuso de São Paulo.
 * Positivo = futuro; negativo = passado.
 */
export function calendarDaysFromToday(iso: string, now: number = Date.now()): number {
  return dayNumber(Date.parse(iso), "UTC") - dayNumber(now, "America/Sao_Paulo");
}

function describeDays(days: number): { label: string; tone: AccessTone } {
  if (days < 0) {
    const abs = Math.abs(days);
    return {
      label: `vencido há ${abs} ${abs === 1 ? "dia" : "dias"}`,
      tone: "danger",
    };
  }
  if (days === 0) return { label: "vence hoje", tone: "warning" };
  return {
    label: `faltam ${days} ${days === 1 ? "dia" : "dias"}`,
    tone: days <= 7 ? "warning" : "success",
  };
}

/** Percentual (0–100) do período de acesso já consumido; null sem datas válidas. */
export function getAccessProgress(
  startIso: string,
  endIso: string | null,
  now: number = Date.now(),
): number | null {
  if (!endIso) return null;
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  const pct = ((now - start) / (end - start)) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

/**
 * Acesso do aluno: prioriza matrículas ativas; sem ativa, usa a última expiração
 * conhecida (útil para saber há quanto tempo venceu).
 */
export function getAccessInfo(
  enrollments: EnrollmentLike[],
  now: number = Date.now(),
): AccessInfo {
  const active = enrollments.filter((row) => row.status === "active");
  const hasActive = active.length > 0;

  if (hasActive && active.some((row) => !row.expires_at)) {
    return { expiresAt: null, hasActive, label: "acesso contínuo", tone: "success" };
  }

  const expiresAt = latestExpiration(hasActive ? active : enrollments);
  if (!expiresAt) {
    return { expiresAt: null, hasActive, label: "sem matrícula", tone: "neutral" };
  }

  const days = calendarDaysFromToday(expiresAt, now);
  return { expiresAt, hasActive, ...describeDays(days) };
}
