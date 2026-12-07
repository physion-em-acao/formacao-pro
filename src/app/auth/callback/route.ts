import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { AUTH_PASSWORD_PATH, safeAuthNext } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";

function buildRedirect(request: NextRequest, path: string) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";

  if (!isLocal && forwardedHost) {
    return NextResponse.redirect(`https://${forwardedHost}${path}`);
  }

  return NextResponse.redirect(new URL(path, request.nextUrl.origin));
}

function loginErrorRedirect(request: NextRequest) {
  return buildRedirect(request, "/login?erro=link-invalido");
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeAuthNext(searchParams.get("next") ?? AUTH_PASSWORD_PATH);

  const supabase = await createClient();

  // Fluxo PKCE (code).
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return buildRedirect(request, next);
    }
    console.error("[auth/callback] exchangeCodeForSession falhou", error.message);
    return loginErrorRedirect(request);
  }

  // Fluxo de e-mail SSR (invite/recovery/magiclink) via token_hash.
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return buildRedirect(request, next);
    }
    console.error("[auth/callback] verifyOtp falhou", type, error.message);
    return loginErrorRedirect(request);
  }

  console.error(
    "[auth/callback] parâmetros ausentes",
    Object.fromEntries(searchParams.entries()),
  );
  return loginErrorRedirect(request);
}
