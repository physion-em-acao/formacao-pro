import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { notifySale } from "@/lib/push/sale-notification";
import type { Database, EnrollmentStatus } from "@/types/database";

import { upsertEduzzSaleLedger } from "./sales-ledger";
import type { EduzzNormalizedEvent } from "./types";

/** Grava a venda no ledger e avisa owner/admin quando ela vira 'paid' pela primeira vez. */
export async function syncEduzzSale(params: {
  supabase: SupabaseClient<Database>;
  event: EduzzNormalizedEvent;
  mapped: EnrollmentStatus;
  courseId: string;
  studentId: string;
  enrollmentId: string;
}): Promise<void> {
  const { supabase, event, mapped, courseId, studentId, enrollmentId } = params;
  const saleId = event.saleId ?? event.invoiceId ?? event.transactionId;

  if (!saleId || event.amountCents == null || event.amountCents < 0) return;

  const ledgerStatus =
    mapped === "active" || mapped === "completed"
      ? "paid"
      : mapped === "overdue"
        ? "expired"
        : mapped;
  const outcome = await upsertEduzzSaleLedger({
    supabase,
    eduzzSaleId: saleId,
    courseId,
    studentId,
    enrollmentId,
    status: ledgerStatus,
    amountCents: event.amountCents,
    currency: event.currency,
    paidAt: event.occurredAt,
    saleCreatedAt: event.saleCreatedAt,
    creditAt: event.creditAt,
    dueAt: event.dueAt,
    origin: {
      utmSource: event.utmSource,
      utmMedium: event.utmMedium,
      utmCampaign: event.utmCampaign,
      affiliateId: event.affiliateId,
      affiliateName: event.affiliateName,
      originLabel: event.originLabel,
    },
  });

  if (!outcome.becamePaid) return;

  await notifySale(supabase, {
    eduzzSaleId: saleId,
    studentId,
    courseId,
    fallbackStudentName: event.buyerName,
    amountCents: event.amountCents,
    currency: event.currency,
    originLabel: event.originLabel,
    isRenewal: outcome.isRenewal,
  });
}
