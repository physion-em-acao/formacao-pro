import { describe, expect, it } from "vitest";

import {
  contractUpdatedCancellationFixture,
  invoiceCanceledFixture,
  invoicePaidFixture,
  invoiceRefundedFixture,
  nutrorEnrollmentFixture,
} from "./fixtures";
import { normalizeEduzzPayload, parseEduzzEnvelope } from "./normalize";

describe("normalizeEduzzPayload", () => {
  it("mapeia pagamento aprovado", () => {
    const event = normalizeEduzzPayload(invoicePaidFixture);
    expect(event.eventName).toBe("myeduzz.invoice_paid");
    expect(event.family).toBe("invoice");
    expect(event.mappedStatus).toBe("active");
    expect(event.productIds).toEqual(["P567"]);
    expect(event.buyerEmail).toBe("alice.johnson@example.com");
    expect(event.idempotencyKey).toBe(invoicePaidFixture.id);
    expect(event.utmSource).toBe("instagram");
    expect(event.utmMedium).toBe("organic");
    expect(event.originLabel).toBe("instagram · organic");
  });

  it("mapeia reembolso", () => {
    const event = normalizeEduzzPayload(invoiceRefundedFixture);
    expect(event.mappedStatus).toBe("cancelled");
    expect(event.eventName).toBe("myeduzz.invoice_refunded");
  });

  it("mapeia cancelamento de fatura", () => {
    const event = normalizeEduzzPayload(invoiceCanceledFixture);
    expect(event.mappedStatus).toBe("cancelled");
  });

  it("mapeia cancelamento de contrato", () => {
    const event = normalizeEduzzPayload(contractUpdatedCancellationFixture);
    expect(event.family).toBe("contract");
    expect(event.mappedStatus).toBe("cancelled");
    expect(event.contractReason).toBe("cancellation");
  });

  it("mapeia matrícula Nutror (área de membros)", () => {
    const event = normalizeEduzzPayload(nutrorEnrollmentFixture);
    expect(event.family).toBe("members");
    expect(event.mappedStatus).toBe("active");
    expect(event.nutrorCourseHashes).toContain(
      "6b25298f91736fa32da03d986b354c304ee0442d",
    );
  });

  it("rejeita envelope inválido", () => {
    expect(() => parseEduzzEnvelope({ foo: "bar" })).toThrow();
  });
});
