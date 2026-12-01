export interface EduzzWebhookPayload {
  event: string;
  transactionId: string;
  productId: string;
  buyerEmail: string;
  buyerName: string;
  buyerPhone?: string;
  status: string;
  raw: Record<string, unknown>;
}

export interface EduzzClientConfig {
  apiKey: string;
  webhookSecret?: string;
}
