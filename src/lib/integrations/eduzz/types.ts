import type { EnrollmentStatus } from "@/types/database";

export type EduzzEventFamily = "invoice" | "contract" | "members" | "unknown";

export type EduzzMappedStatus = EnrollmentStatus | "ignored";

export interface EduzzNormalizedEvent {
  externalEventId: string;
  idempotencyKey: string;
  eventName: string;
  family: EduzzEventFamily;
  mappedStatus: EduzzMappedStatus;
  invoiceId: string | null;
  saleId: string | null;
  contractId: string | null;
  transactionId: string | null;
  productIds: string[];
  nutrorCourseHashes: string[];
  buyerId: string | null;
  buyerEmail: string | null;
  buyerName: string | null;
  buyerPhone: string | null;
  contractReason: string | null;
  contractStatus: string | null;
  /** Data real do evento/pagamento (ISO), quando disponível. */
  occurredAt: string | null;
  /** Valor da venda em centavos (Eduzz total/paid). */
  amountCents: number | null;
  currency: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  affiliateId: string | null;
  affiliateName: string | null;
  originLabel: string;
  raw: Record<string, unknown>;
}

export interface EduzzProcessResult {
  status: "processed" | "ignored" | "duplicate" | "error";
  detail: string;
  enrollmentIds?: string[];
}
