import { createBrowserClient } from "@supabase/ssr";

import { assertSupabasePublicConfig } from "@/lib/env";
import type { Database } from "@/types/database";

export function createClient() {
  const { url, anonKey } = assertSupabasePublicConfig();

  return createBrowserClient<Database>(url, anonKey);
}
