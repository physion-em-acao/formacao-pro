import "server-only";

export interface WhatsAppMessageDraft {
  to: string;
  body: string;
  templateName?: string;
}

/**
 * Provedor ainda não definido. Mantido como contrato tipado.
 */
export class WhatsAppClient {
  static fromEnv(): never {
    throw new Error(
      "WhatsApp não configurado. Defina o provedor e as variáveis na Etapa 6.",
    );
  }

  async sendDraft(draft: WhatsAppMessageDraft): Promise<never> {
    void draft;
    throw new Error("Integração WhatsApp ainda não implementada.");
  }
}

export function isWhatsAppConfigured() {
  return false;
}
