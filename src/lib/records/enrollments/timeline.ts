import { calendarDaysFromToday, getAccessProgress } from "@/lib/records/students/access";

export type EnrollmentTimeline = {
  daysSinceEnrolled: number;
  /** Negativo quando vencido; null sem data de expiração. */
  daysRemaining: number | null;
  /** Percentual (0–100) do período consumido; null sem datas válidas. */
  progress: number | null;
};

export function getEnrollmentTimeline(
  enrolledAt: string,
  expiresAt: string | null,
  now: number = Date.now(),
): EnrollmentTimeline {
  return {
    daysSinceEnrolled: Math.max(0, -calendarDaysFromToday(enrolledAt, now)),
    daysRemaining: expiresAt ? calendarDaysFromToday(expiresAt, now) : null,
    progress: getAccessProgress(enrolledAt, expiresAt, now),
  };
}
