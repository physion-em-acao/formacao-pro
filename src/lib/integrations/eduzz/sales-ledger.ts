import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

export type EduzzSaleLedgerStatus =
  | "paid"
  | "pending"
  | "cancelled"
  | "expired"
  | "scheduled"
  | "other";

export function mapEduzzSaleLedgerStatus(
  status: string | null | undefined,
): EduzzSaleLedgerStatus {
  const normalized = (status ?? "").toLowerCase().replace(/[_\s]/g, "");
  if (normalized === "paid") return "paid";
  if (
    normalized === "canceled" ||
    normalized === "cancelled" ||
    normalized === "refunded"
  ) {
    return "cancelled";
  }
  if (normalized === "expired") return "expired";
  if (normalized === "scheduled") return "scheduled";
  if (
    normalized === "open" ||
    normalized === "waitingpayment" ||
    normalized === "waiting_payment" ||
    normalized === "processing" ||
    normalized === "recovering" ||
    normalized === "waitingrefund" ||
    normalized === "waiting_refund"
  ) {
    return "pending";
  }
  return "other";
}

export async function upsertEduzzSaleLedger(params: {
  supabase: SupabaseClient<Database>;
  eduzzSaleId: string;
  courseId: string | null;
  studentId: string | null;
  enrollmentId: string | null;
  status: string;
  amountCents: number;
  currency?: string | null;
  paidAt?: string | null;
}): Promise<void> {
  const {
    supabase,
    eduzzSaleId,
    courseId,
    studentId,
    enrollmentId,
    status,
    amountCents,
    currency,
    paidAt,
  } = params;

  if (!eduzzSaleId || amountCents < 0) return;

  const row = {
    eduzz_sale_id: eduzzSaleId,
    course_id: courseId,
    student_id: studentId,
    enrollment_id: enrollmentId,
    status: mapEduzzSaleLedgerStatus(status),
    amount_cents: amountCents,
    currency: (currency ?? "BRL").toUpperCase(),
    paid_at: paidAt ?? null,
  };

  const { error } = await supabase.from("eduzz_sales").upsert(row, {
    onConflict: "eduzz_sale_id",
  });

  if (error) {
    throw new Error(error.message);
  }
}
