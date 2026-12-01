import { getServerEnv } from "@/lib/env";

import type { EduzzClientConfig, EduzzWebhookPayload } from "./types";

export class EduzzClient {
  constructor(private readonly config: EduzzClientConfig) {}

  static fromEnv() {
    const env = getServerEnv();

    if (!env.EDUZZ_API_KEY) {
      throw new Error("EDUZZ_API_KEY não configurada.");
    }

    return new EduzzClient({
      apiKey: env.EDUZZ_API_KEY,
      webhookSecret: env.EDUZZ_WEBHOOK_SECRET,
    });
  }

  isConfigured() {
    return Boolean(this.config.apiKey);
  }

  /**
   * Stub tipado para normalização de webhooks Eduzz.
   * A implementação real entra na fase de integrações.
   */
  normalizeWebhook(payload: Record<string, unknown>): EduzzWebhookPayload {
    return {
      event: String(payload.event ?? "unknown"),
      transactionId: String(payload.transaction_id ?? payload.trans_cod ?? ""),
      productId: String(payload.product_id ?? payload.pro_cod ?? ""),
      buyerEmail: String(payload.buyer_email ?? payload.cus_email ?? ""),
      buyerName: String(payload.buyer_name ?? payload.cus_name ?? ""),
      buyerPhone: payload.buyer_phone
        ? String(payload.buyer_phone)
        : undefined,
      status: String(payload.status ?? "unknown"),
      raw: payload,
    };
  }
}

export function isEduzzConfigured() {
  return Boolean(getServerEnv().EDUZZ_API_KEY);
}
