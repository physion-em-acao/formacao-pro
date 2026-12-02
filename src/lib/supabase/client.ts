import { createBrowserClient } from "@supabase/ssr";

import { requireSupabasePublicConfig } from "@/lib/env/public";
import type { Database } from "@/types/database";

export function createClient() {
  const { url, anonKey } = requireSupabasePublicConfig();

  return createBrowserClient<Database>(url, anonKey);
}
