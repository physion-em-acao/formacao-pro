import { after } from "next/server";

import { ingestEduzzWebhook } from "@/lib/integrations/eduzz/ingest";
import { processStoredEduzzEvent } from "@/lib/integrations/eduzz/process";
import { verifyEduzzSignature } from "@/lib/integrations/eduzz/verify";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status });
}

/**
 * Webhook oficial Eduzz.
 * 1) Valida HMAC x-signature
 * 2) Persiste em webhook_events (idempotente)
 * 3) Responde 200
 * 4) Processa matrículas de forma assíncrona via `after`
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  const auth = verifyEduzzSignature({
    rawBody,
    signatureHeader: signature,
  });

  if (!auth.ok) {
    console.warn("[eduzz.webhook] autenticação falhou", auth.reason);
    return json(401, { ok: false, error: auth.reason });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json(400, { ok: false, error: "JSON inválido." });
  }

  // Evento oficial de ativação/teste: só precisa de HTTP 2xx.
  // https://developers.eduzz.com/docs/webhook/ping
  if (
    typeof payload === "object" &&
    payload !== null &&
    "event" in payload &&
    (payload as { event?: unknown }).event === "ping"
  ) {
    return json(200, { ok: true, status: "pong" });
  }

  let supabase;
  try {
    supabase = createAdminClient();
  } catch (err) {
    console.error("[eduzz.webhook] admin client", err);
    return json(503, { ok: false, error: "Integração indisponível." });
  }

  try {
    const ingested = await ingestEduzzWebhook(supabase, payload);

    if (ingested.alreadyTerminal) {
      return json(200, {
        ok: true,
        status: "duplicate",
        eventId: ingested.event.externalEventId,
      });
    }

    const webhookEventId = ingested.webhookEventId;

    after(async () => {
      try {
        const result = await processStoredEduzzEvent(supabase, webhookEventId);
        console.info("[eduzz.webhook] processado", webhookEventId, result.status);
      } catch (err) {
        console.error("[eduzz.webhook] falha async", webhookEventId, err);
      }
    });

    return json(200, {
      ok: true,
      status: ingested.duplicate ? "accepted_duplicate" : "accepted",
      eventId: ingested.event.externalEventId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao ingestão";
    // Erro de validação Zod → 400; demais → 500 (Eduzz reenvia)
    const isValidation =
      typeof err === "object" &&
      err !== null &&
      "name" in err &&
      (err as { name: string }).name === "ZodError";

    console.error("[eduzz.webhook] ingestão", message);
    return json(isValidation ? 400 : 500, { ok: false, error: message });
  }
}
