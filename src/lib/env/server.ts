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
  });
}

/** URL base da aplicação no servidor (redirects de auth/e-mail). */
export function getAppUrl(): string {
  const server = getServerEnv().NEXT_APP_URL;
  if (server) return server.replace(/\/$/, "");

  // Compatibilidade local/legado.
  const legacy = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (legacy) return legacy.replace(/\/$/, "");

  return "http://localhost:3000";
}
