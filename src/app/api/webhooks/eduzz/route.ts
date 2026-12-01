import { NextResponse } from "next/server";

import { EduzzClient, isEduzzConfigured } from "@/lib/integrations/eduzz/client";

export async function POST(request: Request) {
  if (!isEduzzConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message: "Webhook Eduzz recebido, mas EDUZZ_API_KEY ainda não está configurada.",
      },
      { status: 503 },
    );
  }

  const payload = (await request.json()) as Record<string, unknown>;
  const client = EduzzClient.fromEnv();
  const normalized = client.normalizeWebhook(payload);

  // Persistência e matrícula automática entram na fase de integração Eduzz.
  return NextResponse.json({
    ok: true,
    received: true,
    event: normalized.event,
    transactionId: normalized.transactionId,
  });
}
