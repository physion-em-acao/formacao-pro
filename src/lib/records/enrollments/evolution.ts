import "server-only";

import { createClient } from "@/lib/supabase/server";

import type {
  EnrollmentEvolutionPoint,
  EnrollmentEvolutionSeries,
} from "./evolution-types";

export type {
  EnrollmentEvolutionPeriod,
  EnrollmentEvolutionPoint,
  EnrollmentEvolutionSeries,
} from "./evolution-types";

const TIME_ZONE = "America/Sao_Paulo";

const MONTH_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;

function partsInTimeZone(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const bits = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  ) as { year: string; month: string; day: string };

  return {
    year: Number(bits.year),
    month: Number(bits.month),
    day: Number(bits.day),
  };
}

function dayKeyFromParts(parts: { year: number; month: number; day: number }) {
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function monthKeyFromParts(parts: { year: number; month: number }) {
  return `${parts.year}-${String(parts.month).padStart(2, "0")}`;
}

function addCalendarDays(
  parts: { year: number; month: number; day: number },
  days: number,
) {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function addCalendarMonths(
  parts: { year: number; month: number },
  months: number,
) {
  const date = new Date(Date.UTC(parts.year, parts.month - 1 + months, 1));
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
  };
}

function dayLabel(parts: { day: number; month: number }) {
  return `${String(parts.day).padStart(2, "0")}/${String(parts.month).padStart(2, "0")}`;
}

function monthLabel(parts: { month: number; year: number }, withYear: boolean) {
  const base = MONTH_SHORT[parts.month - 1];
  return withYear ? `${base}/${String(parts.year).slice(2)}` : base;
}

function buildSeries(
  counts: Map<string, number>,
  keys: Array<{ key: string; label: string }>,
): EnrollmentEvolutionPoint[] {
  return keys.map(({ key, label }) => ({
    key,
    label,
    total: counts.get(key) ?? 0,
  }));
}

/**
 * Evolução de matrículas por dia (30d), mês (12m) e ano (5a),
 * com base em `enrolled_at` no fuso America/Sao_Paulo.
 */
export async function getEnrollmentEvolution(): Promise<EnrollmentEvolutionSeries> {
  const supabase = await createClient();
  const nowParts = partsInTimeZone(new Date());
  const dayStartParts = addCalendarDays(nowParts, -29);
  const monthStartParts = addCalendarMonths(nowParts, -11);
  const yearStartYear = nowParts.year - 4;

  // Margem em UTC para não perder borda do fuso ao filtrar no banco.
  const rangeStartUtc = new Date(
    Date.UTC(yearStartYear, 0, 1) - 12 * 60 * 60 * 1000,
  );

  const { data, error } = await supabase
    .from("enrollments")
    .select("enrolled_at")
    .gte("enrolled_at", rangeStartUtc.toISOString())
    .order("enrolled_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const dayCounts = new Map<string, number>();
  const monthCounts = new Map<string, number>();
  const yearCounts = new Map<string, number>();

  const dayStartKey = dayKeyFromParts(dayStartParts);
  const monthStartKey = monthKeyFromParts(monthStartParts);

  for (const row of data ?? []) {
    const enrolledAt = new Date(row.enrolled_at);
    if (Number.isNaN(enrolledAt.getTime())) continue;

    const parts = partsInTimeZone(enrolledAt);
    const dKey = dayKeyFromParts(parts);
    const mKey = monthKeyFromParts(parts);
    const yKey = String(parts.year);

    if (dKey >= dayStartKey) {
      dayCounts.set(dKey, (dayCounts.get(dKey) ?? 0) + 1);
    }
    if (mKey >= monthStartKey) {
      monthCounts.set(mKey, (monthCounts.get(mKey) ?? 0) + 1);
    }
    if (parts.year >= yearStartYear) {
      yearCounts.set(yKey, (yearCounts.get(yKey) ?? 0) + 1);
    }
  }

  const dayKeys: Array<{ key: string; label: string }> = [];
  for (let i = 0; i < 30; i += 1) {
    const parts = addCalendarDays(dayStartParts, i);
    dayKeys.push({
      key: dayKeyFromParts(parts),
      label: dayLabel(parts),
    });
  }

  const monthKeys: Array<{ key: string; label: string }> = [];
  for (let i = 0; i < 12; i += 1) {
    const parts = addCalendarMonths(monthStartParts, i);
    monthKeys.push({
      key: monthKeyFromParts(parts),
      label: monthLabel(parts, true),
    });
  }

  const yearKeys: Array<{ key: string; label: string }> = [];
  for (let i = 0; i < 5; i += 1) {
    const year = yearStartYear + i;
    yearKeys.push({ key: String(year), label: String(year) });
  }

  return {
    day: buildSeries(dayCounts, dayKeys),
    month: buildSeries(monthCounts, monthKeys),
    year: buildSeries(yearCounts, yearKeys),
  };
}
