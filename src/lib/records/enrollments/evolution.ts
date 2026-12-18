import "server-only";

import { createClient } from "@/lib/supabase/server";

import type {
  EnrollmentEvolutionPoint,
  EnrollmentEvolutionSeries,
} from "./evolution-types";
import { SALES_REPORTING_START } from "./sales-types";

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

type EvolutionEvent = {
  at: string;
  kind: "new" | "renewal";
};

type CountBucket = {
  total: number;
  newAdhesions: number;
  renewals: number;
};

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

function emptyBucket(): CountBucket {
  return { total: 0, newAdhesions: 0, renewals: 0 };
}

function incrementBucket(map: Map<string, CountBucket>, key: string, kind: EvolutionEvent["kind"]) {
  const current = map.get(key) ?? emptyBucket();
  current.total += 1;
  if (kind === "new") current.newAdhesions += 1;
  else current.renewals += 1;
  map.set(key, current);
}

function buildSeries(
  counts: Map<string, CountBucket>,
  keys: Array<{ key: string; label: string }>,
): EnrollmentEvolutionPoint[] {
  return keys.map(({ key, label }) => {
    const bucket = counts.get(key) ?? emptyBucket();
    return {
      key,
      label,
      total: bucket.total,
      newAdhesions: bucket.newAdhesions,
      renewals: bucket.renewals,
    };
  });
}

function subjectKey(row: {
  enrollment_id: string | null;
  student_id: string | null;
  course_id: string | null;
  eduzz_sale_id?: string;
}): string {
  if (row.enrollment_id) return `enrollment:${row.enrollment_id}`;
  if (row.student_id && row.course_id) {
    return `student-course:${row.student_id}:${row.course_id}`;
  }
  if (row.student_id) return `student:${row.student_id}`;
  return `sale:${row.eduzz_sale_id ?? "unknown"}`;
}

/**
 * Classifica vendas pagas: a primeira de cada aluno/curso é nova adesão;
 * as seguintes são renovação. Usa o histórico completo desde o início comercial.
 */
function classifyPaidSales(
  rows: Array<{
    eduzz_sale_id: string;
    paid_at: string | null;
    enrollment_id: string | null;
    student_id: string | null;
    course_id: string | null;
  }>,
): EvolutionEvent[] {
  const sorted = [...rows]
    .filter((row) => row.paid_at)
    .sort((a, b) => {
      const aTime = new Date(a.paid_at!).getTime();
      const bTime = new Date(b.paid_at!).getTime();
      if (aTime !== bTime) return aTime - bTime;
      return a.eduzz_sale_id.localeCompare(b.eduzz_sale_id);
    });

  const seenSubjects = new Set<string>();
  const events: EvolutionEvent[] = [];

  for (const row of sorted) {
    const key = subjectKey(row);
    const kind = seenSubjects.has(key) ? "renewal" : "new";
    seenSubjects.add(key);
    events.push({ at: row.paid_at!, kind });
  }

  return events;
}

async function loadEvolutionEvents(
  courseId?: string,
): Promise<EvolutionEvent[]> {
  const supabase = await createClient();
  const nowParts = partsInTimeZone(new Date());
  const yearStartYear = nowParts.year - 4;

  const rangeStartUtc = new Date(
    Date.UTC(yearStartYear, 0, 1) - 12 * 60 * 60 * 1000,
  );
  const reportingStart = new Date(`${SALES_REPORTING_START}T00:00:00.000Z`);
  const queryStart =
    reportingStart.getTime() > rangeStartUtc.getTime()
      ? reportingStart
      : rangeStartUtc;

  let salesQuery = supabase
    .from("eduzz_sales")
    .select("eduzz_sale_id, paid_at, enrollment_id, student_id, course_id")
    .eq("status", "paid")
    .not("paid_at", "is", null)
    .gte("paid_at", queryStart.toISOString())
    .order("paid_at", { ascending: true });
  if (courseId) salesQuery = salesQuery.eq("course_id", courseId);

  const { data: sales, error: salesError } = await salesQuery;

  if (!salesError && sales && sales.length > 0) {
    return classifyPaidSales(sales);
  }

  if (
    salesError &&
    !salesError.message.includes("eduzz_sales") &&
    salesError.code !== "PGRST205" &&
    salesError.code !== "42P01"
  ) {
    throw new Error(salesError.message);
  }

  // Fallback: só matrículas → todas contam como nova adesão.
  let enrollmentsQuery = supabase
    .from("enrollments")
    .select("enrolled_at")
    .gte("enrolled_at", queryStart.toISOString())
    .order("enrolled_at", { ascending: true });
  if (courseId) enrollmentsQuery = enrollmentsQuery.eq("course_id", courseId);

  const { data: enrollments, error: enrollmentError } = await enrollmentsQuery;

  if (enrollmentError) {
    throw new Error(enrollmentError.message);
  }

  return (enrollments ?? [])
    .filter((row) => Boolean(row.enrolled_at))
    .map((row) => ({ at: row.enrolled_at, kind: "new" as const }));
}

/**
 * Evolução de vendas pagas por dia (30d), mês (12m) e ano (5a),
 * separando nova adesão × renovação (fuso America/Sao_Paulo).
 */
export async function getEnrollmentEvolution(
  courseId?: string,
): Promise<EnrollmentEvolutionSeries> {
  const nowParts = partsInTimeZone(new Date());
  const dayStartParts = addCalendarDays(nowParts, -29);
  const monthStartParts = addCalendarMonths(nowParts, -11);
  const yearStartYear = nowParts.year - 4;

  const events = await loadEvolutionEvents(courseId);

  const dayCounts = new Map<string, CountBucket>();
  const monthCounts = new Map<string, CountBucket>();
  const yearCounts = new Map<string, CountBucket>();

  const dayStartKey = dayKeyFromParts(dayStartParts);
  const monthStartKey = monthKeyFromParts(monthStartParts);

  for (const event of events) {
    const at = new Date(event.at);
    if (Number.isNaN(at.getTime())) continue;

    const parts = partsInTimeZone(at);
    const dKey = dayKeyFromParts(parts);
    const mKey = monthKeyFromParts(parts);
    const yKey = String(parts.year);

    if (dKey >= dayStartKey) {
      incrementBucket(dayCounts, dKey, event.kind);
    }
    if (mKey >= monthStartKey) {
      incrementBucket(monthCounts, mKey, event.kind);
    }
    if (parts.year >= yearStartYear) {
      incrementBucket(yearCounts, yKey, event.kind);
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
