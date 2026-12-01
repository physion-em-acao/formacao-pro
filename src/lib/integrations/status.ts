import { getPublicEnv, getServerEnv } from "@/lib/env";
import type { IntegrationHealth } from "@/types/domain";

export function getIntegrationHealth(): IntegrationHealth {
  const publicEnv = getPublicEnv();
  const serverEnv = getServerEnv();

  return {
    supabaseConfigured: Boolean(
      publicEnv.NEXT_PUBLIC_SUPABASE_URL &&
        publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    eduzzConfigured: Boolean(serverEnv.EDUZZ_API_KEY),
    mailchimpConfigured: Boolean(
      serverEnv.MAILCHIMP_API_KEY && serverEnv.MAILCHIMP_SERVER_PREFIX,
    ),
    whatsappConfigured: Boolean(
      serverEnv.WHATSAPP_API_URL && serverEnv.WHATSAPP_API_TOKEN,
    ),
  };
}
