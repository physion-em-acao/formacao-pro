import { getAccessInfo, type AccessInfo } from "@/lib/records/students/access";
import type {
  StudentPaymentHistoryItem,
  StudentProfile,
} from "@/lib/records/students/queries";
import type { EnrollmentStatus } from "@/types/database";

/** Ordem de relevância para resumir várias matrículas num único status. */
const STATUS_PRIORITY: EnrollmentStatus[] = [
  "active",
  "overdue",
  "pending",
  "expired",
  "cancelled",
  "completed",
];

export type StudentSituation = {
  status: EnrollmentStatus | null;
  access: AccessInfo;
  lastPayment: StudentPaymentHistoryItem | null;
  totalPaidCents: number;
  paidCount: number;
  currency: string;
  customerSince: string | null;
};

function earliest(values: Array<string | null | undefined>): string | null {
  return values.reduce<string | null>((min, value) => {
    if (!value) return min;
    return !min || Date.parse(value) < Date.parse(min) ? value : min;
  }, null);
}

export function getStudentSituation(profile: StudentProfile): StudentSituation {
  const statuses = new Set(profile.enrollments.map((row) => row.status));
  const status = STATUS_PRIORITY.find((value) => statuses.has(value)) ?? null;
  const paid = profile.payments.filter(
    (row) => row.status === "paid" && row.paid_at,
  );

  return {
    status,
    access: getAccessInfo(profile.enrollments),
    lastPayment: paid[0] ?? null,
    totalPaidCents: paid.reduce((sum, row) => sum + row.amount_cents, 0),
    paidCount: paid.length,
    currency: paid[0]?.currency ?? "BRL",
    customerSince: earliest([
      ...profile.enrollments.map((row) => row.enrolled_at),
      ...paid.map((row) => row.paid_at),
    ]),
  };
}
