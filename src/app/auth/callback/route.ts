import { createServerClient } from "@supabase/ssr";
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import {
  applyPersistCookieOptions,
  isPersistSessionValue,
  PERSIST_SESSION_COOKIE,
} from "@/lib/auth/session-persist";
import { AUTH_PASSWORD_PATH, safeAuthNext } from "@/lib/auth/schemas";
import { requireSupabasePublicConfig } from "@/lib/env/public";
import type { Database } from "@/types/database";

function resolveOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  if (!isLocal && forwardedHost) {
    return `https://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeAuthNext(searchParams.get("next") ?? AUTH_PASSWORD_PATH);
  const origin = resolveOrigin(request);

  const successRedirect = NextResponse.redirect(new URL(next, origin));
  const errorRedirect = NextResponse.redirect(
    new URL("/login?erro=link-invalido", origin),
  );

  // Sem code/token_hash: tokens podem estar no hash (#access_token=...).
  // Redirect HTTP descartaria o hash — rewrite preserva a URL do browser.
  if (!code && !(tokenHash && type)) {
    const bridge = request.nextUrl.clone();
    bridge.pathname = "/auth/callback/bridge";
    bridge.searchParams.set("next", next);
    return NextResponse.rewrite(bridge);
  }

  const { url, anonKey } = requireSupabasePublicConfig();
  const persist = isPersistSessionValue(
    request.cookies.get(PERSIST_SESSION_COOKIE)?.value,
  );

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          const cookieOptions = applyPersistCookieOptions(options, persist);
          successRedirect.cookies.set(name, value, cookieOptions);
          errorRedirect.cookies.set(name, value, cookieOptions);
        });
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return successRedirect;
    console.error(
      "[auth/callback] exchangeCodeForSession falhou",
      error.message,
    );
    return errorRedirect;
  }

  const { error } = await supabase.auth.verifyOtp({
    type: type!,
    token_hash: tokenHash!,
  });
  if (!error) return successRedirect;
  console.error("[auth/callback] verifyOtp falhou", type, error.message);
  return errorRedirect;
}
