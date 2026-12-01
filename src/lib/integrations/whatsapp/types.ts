export interface WhatsAppMessageDraft {
  to: string;
  body: string;
  templateName?: string;
}

export interface WhatsAppClientConfig {
  apiUrl: string;
  apiToken: string;
}
