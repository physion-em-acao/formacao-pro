import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import {
  applyPersistCookieOptions,
  isPersistSessionValue,
  PERSIST_SESSION_COOKIE,
  PERSIST_SESSION_MAX_AGE,
} from "@/lib/auth/session-persist";
import { requireSupabasePublicConfig } from "@/lib/env/public";
import type { Database } from "@/types/database";

export async function createClient(options?: { persistSession?: boolean }) {
  const cookieStore = await cookies();
  const { url, anonKey } = requireSupabasePublicConfig();
  const persist =
    options?.persistSession ??
    isPersistSessionValue(cookieStore.get(PERSIST_SESSION_COOKIE)?.value);

  return createServerClient<Database>(url, anonKey, {
    cookieOptions: persist
      ? {
          maxAge: PERSIST_SESSION_MAX_AGE,
          path: "/",
          sameSite: "lax",
        }
      : { path: "/", sameSite: "lax" },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options: cookieOptions }) => {
            cookieStore.set(
              name,
              value,
              applyPersistCookieOptions(cookieOptions, persist),
            );
          });
        } catch {
          // Server Components não podem gravar cookies; o Proxy renova a sessão.
        }
      },
    },
  });
}
