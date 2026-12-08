import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

import type { SaleOriginAttribution } from "./origin";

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
  saleCreatedAt?: string | null;
  creditAt?: string | null;
  dueAt?: string | null;
  origin?: SaleOriginAttribution | null;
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
    saleCreatedAt,
    creditAt,
    dueAt,
    origin,
  } = params;

  if (!eduzzSaleId || amountCents < 0) return;

  const ledgerStatus = mapEduzzSaleLedgerStatus(status);
  const row: Database["public"]["Tables"]["eduzz_sales"]["Insert"] = {
    eduzz_sale_id: eduzzSaleId,
    course_id: courseId,
    student_id: studentId,
    enrollment_id: enrollmentId,
    status: ledgerStatus,
    amount_cents: amountCents,
    currency: (currency ?? "BRL").toUpperCase(),
  };

  // Só grava paid_at em pagamento confirmado; evita que cancelamentos
  // sobrescrevam a data real da venda com sentDate do webhook.
  if (ledgerStatus === "paid" && paidAt) {
    row.paid_at = paidAt;
  }

  if (saleCreatedAt) row.sale_created_at = saleCreatedAt;
  if (creditAt) row.credit_at = creditAt;
  if (dueAt) row.due_at = dueAt;

  if (origin) {
    row.utm_source = origin.utmSource;
    row.utm_medium = origin.utmMedium;
    row.utm_campaign = origin.utmCampaign;
    row.affiliate_id = origin.affiliateId;
    row.affiliate_name = origin.affiliateName;
    row.origin_label = origin.originLabel;
  }

  const { error } = await supabase.from("eduzz_sales").upsert(row, {
    onConflict: "eduzz_sale_id",
  });

  if (error) {
    throw new Error(error.message);
  }
}
