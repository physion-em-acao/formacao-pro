import { getServerEnv } from "@/lib/env";

import type { WhatsAppClientConfig, WhatsAppMessageDraft } from "./types";

/**
 * Integração futura. Mantida como contrato tipado para evolução sem
 * acoplar o domínio a um provedor específico.
 */
export class WhatsAppClient {
  constructor(private readonly config: WhatsAppClientConfig) {}

  static fromEnv() {
    const env = getServerEnv();

    if (!env.WHATSAPP_API_URL || !env.WHATSAPP_API_TOKEN) {
      throw new Error(
        "WhatsApp não configurado. Defina WHATSAPP_API_URL e WHATSAPP_API_TOKEN.",
      );
    }

    return new WhatsAppClient({
      apiUrl: env.WHATSAPP_API_URL,
      apiToken: env.WHATSAPP_API_TOKEN,
    });
  }

  async sendDraft(draft: WhatsAppMessageDraft): Promise<{
    status: "not_implemented";
    to: string;
  }> {
    return { status: "not_implemented", to: draft.to };
  }
}

export function isWhatsAppConfigured() {
  const env = getServerEnv();
  return Boolean(env.WHATSAPP_API_URL && env.WHATSAPP_API_TOKEN);
}
