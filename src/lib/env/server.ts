import "server-only";

import { z } from "zod";

import { optional } from "./shared";

const serverEnvSchema = z.object({
  /** URL canônica da app (server-only). Preferir em vez de NEXT_PUBLIC_APP_URL. */
  NEXT_APP_URL: optional(z.url()),
  SUPABASE_SERVICE_ROLE_KEY: optional(z.string().min(1)),
  MAILCHIMP_API_KEY: optional(z.string().min(1)),
  MAILCHIMP_SERVER_PREFIX: optional(z.string().regex(/^[a-z]+\d+$/)),
  EDUZZ_CLIENT_ID: optional(z.string().min(1)),
  EDUZZ_CLIENT_SECRET: optional(z.string().min(1)),
  /** Token pessoal ou access_token persistido (dev/reconciliação). */
  EDUZZ_API_KEY: optional(z.string().min(1)),
  EDUZZ_WEBHOOK_SECRET: optional(z.string().min(1)),
  /** Protege POST /api/cron/eduzz-reconcile. */
  EDUZZ_RECONCILE_SECRET: optional(z.string().min(1)),
  /** Web Push: chave pública VAPID (entregue ao navegador via props, não pelo bundle). */
  NEXT_VAPID_PUBLIC_KEY: optional(z.string().min(1)),
  /** Web Push: par da NEXT_VAPID_PUBLIC_KEY. */
  VAPID_PRIVATE_KEY: optional(z.string().min(1)),
  /** Web Push: contato do remetente, ex.: mailto:contato@dominio.com. */
  VAPID_SUBJECT: optional(z.string().min(1)),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    NEXT_APP_URL: process.env.NEXT_APP_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    MAILCHIMP_API_KEY: process.env.MAILCHIMP_API_KEY,
    MAILCHIMP_SERVER_PREFIX: process.env.MAILCHIMP_SERVER_PREFIX,
    EDUZZ_CLIENT_ID: process.env.EDUZZ_CLIENT_ID,
    EDUZZ_CLIENT_SECRET: process.env.EDUZZ_CLIENT_SECRET,
    EDUZZ_API_KEY: process.env.EDUZZ_API_KEY,
    EDUZZ_WEBHOOK_SECRET: process.env.EDUZZ_WEBHOOK_SECRET,
    EDUZZ_RECONCILE_SECRET: process.env.EDUZZ_RECONCILE_SECRET,
    NEXT_VAPID_PUBLIC_KEY: process.env.NEXT_VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY,
    VAPID_SUBJECT: process.env.VAPID_SUBJECT,
  });
}

function isDeployedRuntime(): boolean {
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

function normalizeAppUrl(value: string): string {
  return value.trim().replace(/\/$/, "");
}

function isLocalAppUrl(url: string): boolean {
  return (
    url.includes("localhost") ||
    url.includes("127.0.0.1") ||
    url.startsWith("http://")
  );
}

/** URL base da aplicação no servidor (redirects de auth/e-mail). */
export function getAppUrl(): string {
  const server = getServerEnv().NEXT_APP_URL;
  const legacy = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const resolved = server
    ? normalizeAppUrl(server)
    : legacy
      ? normalizeAppUrl(legacy)
      : null;

  if (isDeployedRuntime()) {
    if (!resolved) {
      throw new Error(
        "NEXT_APP_URL é obrigatória em produção. Configure https://formacao-pro.escarlletalves.com na Vercel e faça redeploy.",
      );
    }
    if (isLocalAppUrl(resolved)) {
      throw new Error(
        `NEXT_APP_URL inválida em produção ("${resolved}"). Use https://formacao-pro.escarlletalves.com e faça redeploy.`,
      );
    }
    return resolved;
  }

  return resolved ?? "http://localhost:3000";
}

export function isUnsafeInviteAppUrl(url: string = getAppUrl()): boolean {
  return isLocalAppUrl(url);
}
