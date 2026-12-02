import "server-only";

import { getMailchimpConfig, type MailchimpConfig } from "./config";

export class MailchimpNotConfiguredError extends Error {
  constructor() {
    super(
      "Mailchimp não configurado. Defina MAILCHIMP_API_KEY antes de chamar a API.",
    );
    this.name = "MailchimpNotConfiguredError";
  }
}

export interface MailchimpDraftInput {
  subject: string;
  html: string;
  title: string;
}

/**
 * Cliente tipado. Sem configuração, lança erro explícito.
 * Nunca inventa IDs de campanha.
 */
export class MailchimpClient {
  constructor(private readonly config: MailchimpConfig) {}

  static fromEnv() {
    const config = getMailchimpConfig();
    if (!config) throw new MailchimpNotConfiguredError();
    return new MailchimpClient(config);
  }

  private async request(path: string, init?: RequestInit) {
    const response = await fetch(
      `https://${this.config.serverPrefix}.api.mailchimp.com/3.0${path}`,
      {
        ...init,
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "Content-Type": "application/json",
          ...(init?.headers ?? {}),
        },
      },
    );

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Mailchimp ${response.status}: ${body.slice(0, 300)}`);
    }

    return response.json();
  }

  async createDraftCampaign(input: MailchimpDraftInput): Promise<{
    id: string;
    web_id?: string | number;
    status?: string;
  }> {
    return this.request("/campaigns", {
      method: "POST",
      body: JSON.stringify({
        type: "regular",
        settings: {
          subject_line: input.subject,
          title: input.title,
        },
      }),
    });
  }

  async getCampaign(campaignId: string): Promise<{
    id: string;
    status?: string;
    web_id?: string | number;
  }> {
    return this.request(`/campaigns/${campaignId}`);
  }
}

export { renderTemplate } from "./client-preview";
