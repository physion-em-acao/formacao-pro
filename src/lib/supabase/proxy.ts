import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  applyPersistCookieOptions,
  isPersistSessionValue,
  PERSIST_SESSION_COOKIE,
  PERSIST_SESSION_MAX_AGE,
  persistPreferenceCookieOptions,
} from "@/lib/auth/session-persist";
import { getSupabasePublicConfig } from "@/lib/env/public";
import type { Database } from "@/types/database";

const PROTECTED_PREFIX = "/admin";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = getSupabasePublicConfig();

  if (!config) {
    return response;
  }

  const persist = isPersistSessionValue(
    request.cookies.get(PERSIST_SESSION_COOKIE)?.value,
  );

  const supabase = createServerClient<Database>(config.url, config.anonKey, {
    cookieOptions: persist
      ? { maxAge: PERSIST_SESSION_MAX_AGE, path: "/", sameSite: "lax" }
      : { path: "/", sameSite: "lax" },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(
            name,
            value,
            applyPersistCookieOptions(options, persist),
          );
        });

        // Renova a preferência (janela deslizante) para não perder o flag
        // antes dos cookies de auth.
        if (persist) {
          response.cookies.set(
            PERSIST_SESSION_COOKIE,
            "1",
            persistPreferenceCookieOptions(true),
          );
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const { pathname } = request.nextUrl;

  // Checagem otimista. A autorização real acontece no DAL e na RLS.
  if (!data?.claims && pathname.startsWith(PROTECTED_PREFIX)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", pathname);

    const redirect = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie);
    });
    return redirect;
  }

  // Mesmo sem setAll (token ainda válido), mantém a preferência viva.
  if (persist && data?.claims) {
    response.cookies.set(
      PERSIST_SESSION_COOKIE,
      "1",
      persistPreferenceCookieOptions(true),
    );
  }

  return response;
}
