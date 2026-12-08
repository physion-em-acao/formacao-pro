import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { recordAudit } from "@/lib/audit/record";
import type { Database, Json } from "@/types/database";

import { findCoursesForEvent, upsertEnrollment } from "./enrollments";
import { normalizeEduzzEnvelope, parseEduzzEnvelope, resolveEnrollmentStatus } from "./normalize";
import { upsertEduzzSaleLedger } from "./sales-ledger";
import { resolveOrCreateStudent } from "./students";
import type { EduzzNormalizedEvent, EduzzProcessResult } from "./types";

async function markWebhook(
  supabase: SupabaseClient<Database>,
  webhookEventId: string,
  status: "processed" | "ignored" | "error",
  errorMessage?: string | null,
): Promise<void> {
  await supabase
    .from("webhook_events")
    .update({
      status,
      error_message: errorMessage ?? null,
      processed_at: new Date().toISOString(),
    })
    .eq("id", webhookEventId);
}

export async function processStoredEduzzEvent(
  supabase: SupabaseClient<Database>,
  webhookEventId: string,
): Promise<EduzzProcessResult> {
  const { data: row, error } = await supabase
    .from("webhook_events")
    .select("id, status, payload, idempotency_key")
    .eq("id", webhookEventId)
    .single();

  if (error || !row) {
    return { status: "error", detail: error?.message ?? "Webhook não encontrado." };
  }

  if (row.status === "processed" || row.status === "ignored") {
    return { status: "duplicate", detail: "Evento já processado." };
  }

  try {
    const envelope = parseEduzzEnvelope(row.payload);
    const event = normalizeEduzzEnvelope(envelope);
    return await applyEduzzEvent(supabase, webhookEventId, event);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    console.error("[eduzz] processamento falhou", webhookEventId, message);
    await markWebhook(supabase, webhookEventId, "error", message);
    return { status: "error", detail: message };
  }
}

/**
 * Fluxo legado/síncrono: ingest implícito via payload já validado.
 * Preferir ingest + processStoredEduzzEvent no route handler.
 */
export async function processEduzzWebhook(
  supabase: SupabaseClient<Database>,
  payload: Record<string, unknown>,
): Promise<EduzzProcessResult> {
  const envelope = parseEduzzEnvelope(payload);
  const event = normalizeEduzzEnvelope(envelope);

  const { data: existing } = await supabase
    .from("webhook_events")
    .select("id, status")
    .eq("idempotency_key", event.idempotencyKey)
    .maybeSingle();

  if (existing?.status === "processed" || existing?.status === "ignored") {
    return { status: "duplicate", detail: "Evento já processado." };
  }

  let webhookEventId = existing?.id;

  if (!webhookEventId) {
    const { data: stored, error: storeError } = await supabase
      .from("webhook_events")
      .insert({
        provider: "eduzz",
        external_event_id: event.externalEventId,
        idempotency_key: event.idempotencyKey,
        event_name: event.eventName,
        payload: event.raw as Json,
        status: "received",
      })
      .select("id")
      .single();

    if (storeError || !stored) {
      throw new Error(storeError?.message ?? "Falha ao registrar webhook.");
    }
    webhookEventId = stored.id;
  }

  return applyEduzzEvent(supabase, webhookEventId, event);
}

async function applyEduzzEvent(
  supabase: SupabaseClient<Database>,
  webhookEventId: string,
  event: EduzzNormalizedEvent,
): Promise<EduzzProcessResult> {
  const mapped = resolveEnrollmentStatus(event);

  if (!mapped) {
    await markWebhook(
      supabase,
      webhookEventId,
      "ignored",
      `Evento não mapeado para matrícula: ${event.eventName}`,
    );
    return { status: "ignored", detail: "Evento ignorado." };
  }

  const needsProduct = event.family === "invoice" || event.family === "contract";
  const needsNutror = event.family === "members";

  if (needsProduct && event.productIds.length === 0 && !needsNutror) {
    await markWebhook(
      supabase,
      webhookEventId,
      "ignored",
      "Evento sem productId.",
    );
    return { status: "ignored", detail: "Evento ignorado: sem produto." };
  }

  if (!event.buyerEmail && !event.buyerId) {
    await markWebhook(
      supabase,
      webhookEventId,
      "ignored",
      "Evento sem comprador identificável.",
    );
    return { status: "ignored", detail: "Evento ignorado: sem aluno." };
  }

  const courses = await findCoursesForEvent(supabase, event);

  if (courses.length === 0) {
    const keys = [...event.productIds, ...event.nutrorCourseHashes].join(", ");
    const message = `Curso não cadastrado para identificador(es) Eduzz/Nutror: ${keys}`;
    await markWebhook(supabase, webhookEventId, "error", message);
    return { status: "error", detail: message };
  }

  const student = await resolveOrCreateStudent(supabase, {
    buyerId: event.buyerId,
    email: event.buyerEmail,
    fullName: event.buyerName,
    phone: event.buyerPhone,
    document: event.buyerDocument,
    address: event.buyerAddress,
  });

  const enrollmentIds: string[] = [];

  for (const course of courses) {
    const enrollment = await upsertEnrollment({
      supabase,
      studentId: student.id,
      courseId: course.id,
      status: mapped,
      event,
    });
    enrollmentIds.push(enrollment.id);

    const saleId = event.saleId ?? event.invoiceId ?? event.transactionId;
    if (saleId && event.amountCents != null && event.amountCents >= 0) {
      const ledgerStatus =
        mapped === "active" || mapped === "completed"
          ? "paid"
          : mapped;
      await upsertEduzzSaleLedger({
        supabase,
        eduzzSaleId: saleId,
        courseId: course.id,
        studentId: student.id,
        enrollmentId: enrollment.id,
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
    }

    await recordAudit(supabase, {
      actorId: null,
      action: enrollment.created
        ? "eduzz.enrollment.created"
        : "eduzz.enrollment.updated",
      entityType: "enrollment",
      entityId: enrollment.id,
      metadata: {
        webhookEventId,
        eventName: event.eventName,
        family: event.family,
        status: mapped,
        studentId: student.id,
        courseId: course.id,
        studentCreated: student.created,
        invoiceId: event.invoiceId,
        contractId: event.contractId,
        productKey: course.key,
      },
    });
  }

  await markWebhook(supabase, webhookEventId, "processed");

  return {
    status: "processed",
    detail: `Matrícula(s) sincronizada(s): ${enrollmentIds.length}`,
    enrollmentIds,
  };
}
