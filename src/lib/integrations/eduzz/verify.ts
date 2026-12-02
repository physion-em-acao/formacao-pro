import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { getServerEnv } from "@/lib/env/server";

/**
 * Autenticação oficial do webhook Eduzz:
 * header `x-signature` = hmac('sha256', chave_secreta, corpo_da_requisição)
 * @see https://developers.eduzz.com/docs/webhook/security
 */
export function isEduzzWebhookConfigured(): boolean {
  return Boolean(getServerEnv().EDUZZ_WEBHOOK_SECRET);
}

export function computeEduzzSignature(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

function normalizeProvidedSignature(headerValue: string): string {
  const trimmed = headerValue.trim();
  const withoutPrefix = trimmed.replace(/^sha256=/i, "");
  return withoutPrefix.toLowerCase();
}

export function signaturesMatch(expectedHex: string, provided: string): boolean {
  const normalized = normalizeProvidedSignature(provided);
  const expected = Buffer.from(expectedHex.toLowerCase(), "utf8");
  const actual = Buffer.from(normalized, "utf8");

  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function verifyEduzzSignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  secret?: string;
}): { ok: boolean; reason?: string } {
  const secret = params.secret ?? getServerEnv().EDUZZ_WEBHOOK_SECRET;

  if (!secret) {
    return { ok: false, reason: "EDUZZ_WEBHOOK_SECRET não configurada." };
  }

  if (!params.signatureHeader) {
    return { ok: false, reason: "Cabeçalho x-signature ausente." };
  }

  const expected = computeEduzzSignature(params.rawBody, secret);
  if (!signaturesMatch(expected, params.signatureHeader)) {
    return { ok: false, reason: "Assinatura x-signature inválida." };
  }

  return { ok: true };
}
