import { getAccessProgress } from "@/lib/records/students/access";

const DAY_MS = 86_400_000;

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
    daysSinceEnrolled: Math.max(0, Math.floor((now - Date.parse(enrolledAt)) / DAY_MS)),
    daysRemaining: expiresAt ? Math.floor((Date.parse(expiresAt) - now) / DAY_MS) : null,
    progress: getAccessProgress(enrolledAt, expiresAt, now),
  };
}
