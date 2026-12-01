import { getServerEnv } from "@/lib/env";

import type { MailchimpCampaignDraft, MailchimpClientConfig } from "./types";

export class MailchimpClient {
  constructor(private readonly config: MailchimpClientConfig) {}

  static fromEnv() {
    const env = getServerEnv();

    if (!env.MAILCHIMP_API_KEY || !env.MAILCHIMP_SERVER_PREFIX) {
      throw new Error(
        "Mailchimp não configurado. Defina MAILCHIMP_API_KEY e MAILCHIMP_SERVER_PREFIX.",
      );
    }

    return new MailchimpClient({
      apiKey: env.MAILCHIMP_API_KEY,
      serverPrefix: env.MAILCHIMP_SERVER_PREFIX,
      audienceId: env.MAILCHIMP_AUDIENCE_ID,
    });
  }

  /**
   * Stub tipado: campanhas são preparadas no admin e enviadas manualmente
   * após aprovação. Sem autoenvio nesta fundação.
   */
  async prepareCampaign(draft: MailchimpCampaignDraft): Promise<{
    draftId: string;
    status: "prepared_locally";
  }> {
    return {
      draftId: `local-${draft.name.toLowerCase().replace(/\s+/g, "-")}`,
      status: "prepared_locally",
    };
  }
}

export function isMailchimpConfigured() {
  const env = getServerEnv();
  return Boolean(env.MAILCHIMP_API_KEY && env.MAILCHIMP_SERVER_PREFIX);
}
