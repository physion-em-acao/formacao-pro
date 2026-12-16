import "server-only";

import { createClient } from "@supabase/supabase-js";

import { requireSupabasePublicConfig } from "@/lib/env/public";
import type { Database } from "@/types/database";

/**
 * Rota pública: sem cookies de sessão. A RPC é security definer e só expõe
 * o destino de links ativos.
 */
export async function resolveShortLink(slug: string): Promise<string | null> {
  const { url, anonKey } = requireSupabasePublicConfig();
  const supabase = createClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.rpc("resolve_short_link", {
    p_slug: slug,
  });

  if (error) {
    console.error("[short-links] falha ao resolver", slug, error.message);
    return null;
  }

  return data;
}
