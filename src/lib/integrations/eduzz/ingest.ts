import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/types/database";

import { normalizeEduzzEnvelope, parseEduzzEnvelope } from "./normalize";
import type { EduzzNormalizedEvent } from "./types";

export interface IngestResult {
  webhookEventId: string;
  event: EduzzNormalizedEvent;
  duplicate: boolean;
  alreadyTerminal: boolean;
}

/**
 * Persiste o evento com segurança e idempotência pelo `id` oficial do webhook.
 * Responder HTTP 2xx após este passo; o processamento de matrícula pode ser async.
 */
export async function ingestEduzzWebhook(
  supabase: SupabaseClient<Database>,
  payload: unknown,
): Promise<IngestResult> {
  const envelope = parseEduzzEnvelope(payload);
  const event = normalizeEduzzEnvelope(envelope);

  const { data: existing } = await supabase
    .from("webhook_events")
    .select("id, status")
    .eq("provider", "eduzz")
    .eq("idempotency_key", event.idempotencyKey)
    .maybeSingle();

  if (existing) {
    const alreadyTerminal =
      existing.status === "processed" || existing.status === "ignored";

    return {
      webhookEventId: existing.id,
      event,
      duplicate: true,
      alreadyTerminal,
    };
  }

  const { data: stored, error } = await supabase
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

  if (error) {
    // Corrida: outro worker inseriu o mesmo evento.
    if (error.code === "23505") {
      const { data: raced } = await supabase
        .from("webhook_events")
        .select("id, status")
        .eq("provider", "eduzz")
        .eq("idempotency_key", event.idempotencyKey)
        .single();

      if (raced) {
        return {
          webhookEventId: raced.id,
          event,
          duplicate: true,
          alreadyTerminal:
            raced.status === "processed" || raced.status === "ignored",
        };
      }
    }

    throw new Error(`Falha ao registrar webhook Eduzz: ${error.message}`);
  }

  return {
    webhookEventId: stored.id,
    event,
    duplicate: false,
    alreadyTerminal: false,
  };
}
