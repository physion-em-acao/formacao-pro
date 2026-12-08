import {
  eventFamily,
  isHandledEduzzEvent,
  mapContractToStatus,
  mapInvoiceEventToStatus,
  mapMembersEventToStatus,
} from "./events";
import {
  eduzzContractDataSchema,
  eduzzInvoiceDataSchema,
  eduzzWebhookEnvelopeSchema,
  nutrorEnrollmentDataSchema,
  type EduzzWebhookEnvelope,
} from "./schema";
import { eduzzMoneyCurrency, eduzzMoneyToCents } from "./money";
import {
  readAffiliate,
  readUtm,
  resolveSaleOriginAttribution,
} from "./origin";
import type { EduzzMappedStatus, EduzzNormalizedEvent } from "./types";

const EMPTY_ORIGIN = resolveSaleOriginAttribution({});

function asPhone(parts: {
  countryCode?: string | null;
  areaCode?: string | null;
  number?: string | null;
} | null | undefined): string | null {
  if (!parts?.number) return null;
  return [parts.countryCode, parts.areaCode, parts.number]
    .filter(Boolean)
    .join("");
}

function unique(values: Array<string | null | undefined>): string[] {
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

export function parseEduzzEnvelope(payload: unknown): EduzzWebhookEnvelope {
  return eduzzWebhookEnvelopeSchema.parse(payload);
}

export function normalizeEduzzEnvelope(
  envelope: EduzzWebhookEnvelope,
): EduzzNormalizedEvent {
  const family = eventFamily(envelope.event);
  const base: EduzzNormalizedEvent = {
    externalEventId: envelope.id,
    idempotencyKey: envelope.id,
    eventName: envelope.event,
    family,
    mappedStatus: "ignored",
    invoiceId: null,
    saleId: null,
    contractId: null,
    transactionId: null,
    productIds: [],
    nutrorCourseHashes: [],
    buyerId: null,
    buyerEmail: null,
    buyerName: null,
    buyerPhone: null,
    buyerDocument: null,
    buyerAddress: null,
    contractReason: null,
    contractStatus: null,
    occurredAt: envelope.sentDate ?? null,
    saleCreatedAt: null,
    creditAt: null,
    dueAt: null,
    amountCents: null,
    currency: null,
    utmSource: EMPTY_ORIGIN.utmSource,
    utmMedium: EMPTY_ORIGIN.utmMedium,
    utmCampaign: EMPTY_ORIGIN.utmCampaign,
    affiliateId: EMPTY_ORIGIN.affiliateId,
    affiliateName: EMPTY_ORIGIN.affiliateName,
    originLabel: EMPTY_ORIGIN.originLabel,
    raw: {
      id: envelope.id,
      event: envelope.event,
      data: envelope.data,
      sentDate: envelope.sentDate ?? null,
    },
  };

  if (!isHandledEduzzEvent(envelope.event)) {
    return base;
  }

  if (family === "invoice") {
    return normalizeInvoice(envelope, base);
  }

  if (family === "contract") {
    return normalizeContract(envelope, base);
  }

  return normalizeMembers(envelope, base);
}

function normalizeInvoice(
  envelope: EduzzWebhookEnvelope,
  base: EduzzNormalizedEvent,
): EduzzNormalizedEvent {
  const data = eduzzInvoiceDataSchema.parse(envelope.data);
  const person = data.student ?? data.buyer;
  const productIds = unique((data.items ?? []).map((item) => item.productId));
  const raw = data as {
    paidAt?: unknown;
    createdAt?: unknown;
    creditDate?: unknown;
    dueDate?: unknown;
  };
  const paidAt = typeof raw.paidAt === "string" ? raw.paidAt : null;
  const saleCreatedAt =
    typeof raw.createdAt === "string" ? raw.createdAt : null;
  const creditAt =
    typeof raw.creditDate === "string" ? raw.creditDate : null;
  const dueAt = typeof raw.dueDate === "string" ? raw.dueDate : null;
  const amountSource = data.paid ?? data.price ?? null;
  const origin = resolveSaleOriginAttribution({
    utm: readUtm((data as { utm?: unknown }).utm),
    affiliate: readAffiliate((data as { affiliate?: unknown }).affiliate),
  });

  return {
    ...base,
    mappedStatus: mapInvoiceEventToStatus(envelope.event),
    invoiceId: data.id ?? null,
    saleId: data.id ?? null,
    contractId: data.contract?.id ?? null,
    transactionId: data.transaction?.id ?? data.id ?? null,
    productIds,
    buyerId: person?.id ?? data.buyer?.id ?? null,
    buyerEmail: (person?.email ?? data.buyer?.email ?? null)?.toLowerCase() ?? null,
    buyerName: person?.name ?? data.buyer?.name ?? null,
    buyerPhone:
      person?.cellphone ?? person?.phone ?? data.buyer?.cellphone ?? data.buyer?.phone ?? null,
    buyerDocument: person?.document ?? data.buyer?.document ?? null,
    buyerAddress: (() => {
      const address = person?.address ?? data.buyer?.address;
      if (!address) return null;
      return {
        street: address.street ?? null,
        number: address.number ?? null,
        complement: address.complement ?? null,
        neighborhood: address.neighborhood ?? null,
        city: address.city ?? null,
        state: address.state ?? null,
        postalCode: address.zipCode ?? null,
      };
    })(),
    occurredAt: paidAt ?? base.occurredAt,
    saleCreatedAt,
    creditAt,
    dueAt,
    amountCents: eduzzMoneyToCents(amountSource),
    currency: amountSource ? eduzzMoneyCurrency(amountSource) : null,
    utmSource: origin.utmSource,
    utmMedium: origin.utmMedium,
    utmCampaign: origin.utmCampaign,
    affiliateId: origin.affiliateId,
    affiliateName: origin.affiliateName,
    originLabel: origin.originLabel,
  };
}

function normalizeContract(
  envelope: EduzzWebhookEnvelope,
  base: EduzzNormalizedEvent,
): EduzzNormalizedEvent {
  const data = eduzzContractDataSchema.parse(envelope.data);
  const productIds = unique((data.products ?? []).map((product) => product.id));
  const phone = asPhone(data.customer?.phone);
  const contractStatus = data.contract?.status ?? null;
  const reason = data.reason ?? null;

  return {
    ...base,
    mappedStatus: mapContractToStatus({
      eventName: envelope.event,
      contractStatus,
      reason,
    }),
    contractId: data.contract?.id ?? null,
    productIds,
    buyerEmail: data.customer?.email?.toLowerCase() ?? null,
    buyerName: data.customer?.name ?? null,
    buyerPhone: phone,
    contractReason: reason,
    contractStatus,
  };
}

function normalizeMembers(
  envelope: EduzzWebhookEnvelope,
  base: EduzzNormalizedEvent,
): EduzzNormalizedEvent {
  const data = nutrorEnrollmentDataSchema.parse(envelope.data);
  const hashes = unique([
    ...(data.courses ?? []).map((course) => course.hash),
    data.course?.hash,
    data.content?.hash,
  ]);

  return {
    ...base,
    mappedStatus: mapMembersEventToStatus(envelope.event),
    nutrorCourseHashes: hashes,
    buyerEmail: data.learner?.email?.toLowerCase() ?? null,
    buyerName: data.learner?.name ?? null,
  };
}

/** Compat: payload genérico → envelope → normalizado. */
export function normalizeEduzzPayload(
  payload: Record<string, unknown>,
): EduzzNormalizedEvent {
  const envelope = parseEduzzEnvelope(payload);
  return normalizeEduzzEnvelope(envelope);
}

export function resolveEnrollmentStatus(
  event: EduzzNormalizedEvent,
): Exclude<EduzzMappedStatus, "ignored"> | null {
  if (event.mappedStatus === "ignored") return null;
  return event.mappedStatus;
}
