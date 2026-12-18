import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { recordAudit } from "@/lib/audit/record";
import type { Database, EnrollmentStatus } from "@/types/database";

import { listEduzzSales, type EduzzSaleListItem } from "./client";
import { upsertEnrollment } from "./enrollments";
import { eduzzMoneyCurrency, eduzzMoneyToCents } from "./money";
import { resolveSaleOriginAttribution } from "./origin";
import { canonicalEduzzProductIds } from "./products";
import { upsertEduzzSaleLedger } from "./sales-ledger";
import { resolveOrCreateStudent } from "./students";
import type { EduzzNormalizedEvent } from "./types";

function mapSaleStatus(status: string): EnrollmentStatus | null {
  const normalized = status.toLowerCase();
  if (normalized === "paid") return "active";
  if (normalized === "canceled" || normalized === "cancelled") return "cancelled";
  if (normalized === "refunded" || normalized === "waiting_refund") {
    return normalized === "refunded" ? "cancelled" : "active";
  }
  if (normalized === "expired") return "expired";
  if (
    normalized === "open" ||
    normalized === "waiting_payment" ||
    normalized === "processing" ||
    normalized === "recovering"
  ) {
    return "pending";
  }
  return null;
}

function saleToSyntheticEvent(sale: EduzzSaleListItem): EduzzNormalizedEvent {
  const origin = resolveSaleOriginAttribution({
    utm: sale.utm,
    affiliate: sale.affiliate
      ? {
          id: sale.affiliate.id != null ? String(sale.affiliate.id) : null,
          name: sale.affiliate.name ?? null,
          email: sale.affiliate.email ?? null,
        }
      : null,
    tracker: sale.tracker,
    tracker2: sale.tracker2,
    tracker3: sale.tracker3,
  });

  return {
    externalEventId: `reconcile:sale:${sale.id}`,
    idempotencyKey: `reconcile:sale:${sale.id}`,
    eventName: "reconcile.sale",
    family: "invoice",
    mappedStatus: mapSaleStatus(sale.status) ?? "ignored",
    invoiceId: sale.id,
    saleId: sale.id,
    contractId: sale.contractId ? String(sale.contractId) : null,
    transactionId: sale.id,
    productIds: sale.product?.id ? [String(sale.product.id)] : [],
    nutrorCourseHashes: [],
    buyerId: sale.buyer?.id ? String(sale.buyer.id) : null,
    buyerEmail: sale.buyer?.email?.toLowerCase() ?? null,
    buyerName: sale.buyer?.name ?? null,
    buyerPhone: sale.buyer?.phone ?? null,
    buyerDocument: sale.buyer?.document ?? null,
    buyerAddress: sale.buyer?.address
      ? {
          street: sale.buyer.address.street ?? null,
          number: sale.buyer.address.number ?? null,
          complement: sale.buyer.address.complement ?? null,
          neighborhood: sale.buyer.address.neighborhood ?? null,
          city: sale.buyer.address.city ?? null,
          state: sale.buyer.address.state ?? null,
          postalCode: sale.buyer.address.zipCode ?? null,
        }
      : null,
    contractReason: null,
    contractStatus: null,
    occurredAt: sale.paidAt ?? sale.createdAt ?? null,
    saleCreatedAt: sale.createdAt ?? null,
    creditAt: sale.creditDate ?? null,
    dueAt: sale.dueDate ?? null,
    amountCents: eduzzMoneyToCents(sale.total),
    currency: sale.total
      ? eduzzMoneyCurrency(sale.total, sale.currency ?? "BRL")
      : sale.currency ?? "BRL",
    utmSource: origin.utmSource,
    utmMedium: origin.utmMedium,
    utmCampaign: origin.utmCampaign,
    affiliateId: origin.affiliateId,
    affiliateName: origin.affiliateName,
    originLabel: origin.originLabel,
    raw: sale as unknown as Record<string, unknown>,
  };
}

export interface ReconcileReport {
  checked: number;
  missingEnrollments: number;
  divergences: number;
  synced: number;
  skipped: number;
  errors: string[];
}

/**
 * Compara vendas oficiais (GET /myeduzz/v1/sales) com matrículas locais
 * e corrige lacunas/divergências de status.
 */
function toEduzzDateParam(value: string): string {
  // A API MyEduzz valida startDate/endDate como ISO date (YYYY-MM-DD).
  return value.slice(0, 10);
}

export async function reconcileEduzzSales(
  supabase: SupabaseClient<Database>,
  params: { startDate: string; endDate: string; dryRun?: boolean },
): Promise<ReconcileReport> {
  const report: ReconcileReport = {
    checked: 0,
    missingEnrollments: 0,
    divergences: 0,
    synced: 0,
    skipped: 0,
    errors: [],
  };

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await listEduzzSales({
      startDate: toEduzzDateParam(params.startDate),
      endDate: toEduzzDateParam(params.endDate),
      page,
    });

    totalPages = response.pages ?? 1;
    const items = response.items ?? [];

    for (const sale of items) {
      report.checked += 1;
      const status = mapSaleStatus(sale.status);
      if (!status) {
        report.skipped += 1;
        continue;
      }

      const productId = sale.product?.id ? String(sale.product.id) : null;
      if (!productId || !sale.buyer?.email) {
        report.skipped += 1;
        continue;
      }

      const { data: course } = await supabase
        .from("courses")
        .select("id")
        .eq("eduzz_product_id", canonicalEduzzProductIds([productId])[0] ?? productId)
        .maybeSingle();

      if (!course) {
        report.skipped += 1;
        continue;
      }

      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("id, status, student_id, eduzz_contract_id")
        .eq("eduzz_sale_id", sale.id)
        .maybeSingle();

      const event = saleToSyntheticEvent(sale);

      if (!enrollment) {
        report.missingEnrollments += 1;
        if (params.dryRun) continue;

        try {
          const student = await resolveOrCreateStudent(supabase, {
            buyerId: event.buyerId,
            email: event.buyerEmail,
            fullName: event.buyerName,
            phone: event.buyerPhone,
            document: event.buyerDocument,
            address: event.buyerAddress,
          });
          const upserted = await upsertEnrollment({
            supabase,
            studentId: student.id,
            courseId: course.id,
            status,
            event,
          });
          if (event.amountCents != null) {
            await upsertEduzzSaleLedger({
              supabase,
              eduzzSaleId: sale.id,
              courseId: course.id,
              studentId: student.id,
              enrollmentId: upserted.id,
              status: sale.status,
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
          }
          report.synced += 1;
          await recordAudit(supabase, {
            actorId: null,
            action: "eduzz.reconcile.enrollment_synced",
            entityType: "enrollment",
            entityId: upserted.id,
            metadata: { saleId: sale.id, status, source: "missing" },
          });
        } catch (err) {
          report.errors.push(
            err instanceof Error ? err.message : `Erro na venda ${sale.id}`,
          );
        }
        continue;
      }

      // Atualiza CPF/telefone quando a listagem já traz o comprador.
      if (!params.dryRun) {
        try {
          await resolveOrCreateStudent(supabase, {
            buyerId: event.buyerId,
            email: event.buyerEmail,
            fullName: event.buyerName,
            phone: event.buyerPhone,
            document: event.buyerDocument,
            address: event.buyerAddress,
          });
        } catch (err) {
          report.errors.push(
            err instanceof Error
              ? err.message
              : `Erro ao atualizar aluno da venda ${sale.id}`,
          );
        }
      }

      // Ledger de receita: sempre 1 linha por sale_id (cobranças recorrentes inclusive).
      if (!params.dryRun && event.amountCents != null) {
        try {
          await upsertEduzzSaleLedger({
            supabase,
            eduzzSaleId: sale.id,
            courseId: course.id,
            studentId: enrollment.student_id,
            enrollmentId: enrollment.id,
            status: sale.status,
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
        } catch (err) {
          report.errors.push(
            err instanceof Error
              ? err.message
              : `Erro no ledger da venda ${sale.id}`,
          );
        }
      }

      // Assinatura é a fonte de verdade do status de acesso quando já há contract id.
      if (enrollment.eduzz_contract_id) {
        report.skipped += 1;
        continue;
      }

      if (enrollment.status !== status) {
        report.divergences += 1;
        if (params.dryRun) continue;

        try {
          await upsertEnrollment({
            supabase,
            studentId: enrollment.student_id,
            courseId: course.id,
            status,
            event,
          });
          report.synced += 1;
          await recordAudit(supabase, {
            actorId: null,
            action: "eduzz.reconcile.status_fixed",
            entityType: "enrollment",
            entityId: enrollment.id,
            metadata: {
              saleId: sale.id,
              from: enrollment.status,
              to: status,
            },
          });
        } catch (err) {
          report.errors.push(
            err instanceof Error ? err.message : `Erro na venda ${sale.id}`,
          );
        }
      }
    }

    page += 1;
  }

  return report;
}
