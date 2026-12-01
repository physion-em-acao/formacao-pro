export interface MailchimpCampaignDraft {
  name: string;
  subject: string;
  previewText?: string;
  htmlBody: string;
  audienceId?: string;
}

export interface MailchimpClientConfig {
  apiKey: string;
  serverPrefix: string;
  audienceId?: string;
}
