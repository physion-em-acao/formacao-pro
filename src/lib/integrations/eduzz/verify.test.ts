import { describe, expect, it } from "vitest";

import {
  computeEduzzSignature,
  signaturesMatch,
  verifyEduzzSignature,
} from "./verify";

describe("verifyEduzzSignature", () => {
  const secret = "test-webhook-secret";
  const body = JSON.stringify({ id: "1", event: "myeduzz.invoice_paid", data: {} });

  it("aceita assinatura HMAC-SHA256 válida", () => {
    const signature = computeEduzzSignature(body, secret);
    const result = verifyEduzzSignature({
      rawBody: body,
      signatureHeader: signature,
      secret,
    });
    expect(result.ok).toBe(true);
  });

  it("aceita prefixo sha256=", () => {
    const signature = computeEduzzSignature(body, secret);
    const result = verifyEduzzSignature({
      rawBody: body,
      signatureHeader: `sha256=${signature}`,
      secret,
    });
    expect(result.ok).toBe(true);
  });

  it("rejeita falha de autenticação", () => {
    const result = verifyEduzzSignature({
      rawBody: body,
      signatureHeader: "assinatura-invalida",
      secret,
    });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/inválida/i);
  });

  it("rejeita ausência de cabeçalho", () => {
    const result = verifyEduzzSignature({
      rawBody: body,
      signatureHeader: null,
      secret,
    });
    expect(result.ok).toBe(false);
  });

  it("compara assinaturas de forma segura", () => {
    const expected = computeEduzzSignature(body, secret);
    expect(signaturesMatch(expected, expected)).toBe(true);
    expect(signaturesMatch(expected, "00")).toBe(false);
  });
});
