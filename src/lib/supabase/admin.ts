import "server-only";

import { createClient } from "@supabase/supabase-js";

import { requireSupabasePublicConfig } from "@/lib/env/public";
import { getServerEnv } from "@/lib/env/server";
import type { Database } from "@/types/database";

/** Cliente com service role — somente em Route Handlers / jobs no servidor. */
export function createAdminClient() {
  const { url } = requireSupabasePublicConfig();
  const serviceRole = getServerEnv().SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRole) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada.");
  }

  return createClient<Database>(url, serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
