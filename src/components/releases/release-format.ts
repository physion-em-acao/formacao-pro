import type { MonthlyReleaseStatus } from "@/lib/releases/queries";

const DAY_MS = 24 * 60 * 60 * 1000;

export const RELEASE_STATUS_TONE: Record<
  MonthlyReleaseStatus,
  "success" | "warning" | "info" | "neutral"
> = {
  planned: "neutral",
  announced: "info",
  live_scheduled: "info",
  live_completed: "success",
  recording_pending: "warning",
  published: "success",
  canceled: "neutral",
};

/** Data/hora no fuso do lançamento; se o fuso for inválido, cai no fuso local (pt-BR). */
export function formatInTimezone(iso: string | null, timezone?: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  const options: Intl.DateTimeFormatOptions = { dateStyle: "short", timeStyle: "short" };
  try {
    return date.toLocaleString("pt-BR", { ...options, timeZone: timezone ?? undefined });
  } catch {
    return date.toLocaleString("pt-BR", options);
  }
}

/** Nome legível do fuso (ex.: "Horário de Brasília"); devolve o código se o fuso for inválido. */
export function formatTimezoneLabel(timezone: string | null | undefined): string {
  if (!timezone) return "—";
  try {
    const part = new Intl.DateTimeFormat("pt-BR", { timeZone: timezone, timeZoneName: "longGeneric" })
      .formatToParts(new Date())
      .find((item) => item.type === "timeZoneName");
    return part?.value ?? timezone;
  } catch {
    return timezone;
  }
}

const PENDING_COMMUNICATION_STATUSES = new Set([
  "planned",
  "draft_created",
  "awaiting_approval",
  "needs_admin_decision",
]);

/** Comunicação ainda não enviada cuja data agendada já passou. */
export function isCommunicationOverdue(
  item: { status: string; scheduled_at: string | null },
  now: number = Date.now(),
): boolean {
  if (!item.scheduled_at || !PENDING_COMMUNICATION_STATUSES.has(item.status)) return false;
  return Date.parse(item.scheduled_at) < now;
}

/** Texto do cartão "dias até a live" — chamar só em render dinâmico (usa a hora atual). */
export function describeDaysUntilLive(liveAt: string, now: number = Date.now()): string {
  const diff = new Date(liveAt).getTime() - now;
  if (diff <= 0) return "Realizada";
  const days = Math.ceil(diff / DAY_MS);
  return days === 1 ? "1 dia" : `${days} dias`;
}
