import "server-only";

import { z } from "zod";

import { optional } from "./shared";

const serverEnvSchema = z.object({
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
