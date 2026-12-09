import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { AppRole } from "@/lib/auth/permissions";
import type { Database } from "@/types/database";

/** IDs dos usuários ativos com algum dos papéis informados. Lança em erro do banco. */
export async function listActiveUserIdsByRoles(
  supabase: SupabaseClient<Database>,
  roles: AppRole[],
): Promise<string[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .in("role", roles)
    .eq("is_active", true);

  if (error) throw new Error(error.message);
  return (data ?? []).map((profile) => profile.id);
}
