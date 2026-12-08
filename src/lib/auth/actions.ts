"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { recordAudit } from "@/lib/audit/record";
import { getSupabasePublicConfig } from "@/lib/env/public";
import { createClient } from "@/lib/supabase/server";

import { getPasswordRedirectTo } from "./password-redirect";
import {
  loginSchema,
  passwordResetRequestSchema,
  safeAdminRedirect,
  updatePasswordSchema,
  type LoginInput,
  type PasswordResetRequestInput,
  type UpdatePasswordInput,
} from "./schemas";
import {
  PERSIST_SESSION_COOKIE,
  persistPreferenceCookieOptions,
} from "./session-persist";

export interface SignInResult {
  error: string;
}

export interface AuthActionResult {
  error?: string;
  ok?: boolean;
}

export async function signIn(input: LoginInput): Promise<SignInResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return { error: "Verifique o e-mail e a senha informados." };
  }

  if (!getSupabasePublicConfig()) {
    return { error: "Autenticação indisponível: Supabase não configurado." };
  }

  const rememberMe = parsed.data.rememberMe;
  const cookieStore = await cookies();

  if (rememberMe) {
    cookieStore.set(
      PERSIST_SESSION_COOKIE,
      "1",
      persistPreferenceCookieOptions(true),
    );
  } else {
    // Remove preferência anterior para o proxy não tratar como sessão longa.
    cookieStore.delete(PERSIST_SESSION_COOKIE);
  }

  const supabase = await createClient({ persistSession: rememberMe });
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    cookieStore.delete(PERSIST_SESSION_COOKIE);
    return { error: "E-mail ou senha inválidos." };
  }

  // Garante a preferência no response mesmo se o set pré-login for sobrescrito.
  if (rememberMe) {
    cookieStore.set(
      PERSIST_SESSION_COOKIE,
      "1",
      persistPreferenceCookieOptions(true),
    );
  }

  await recordAudit(supabase, {
    actorId: data.user.id,
    action: "auth.sign_in",
    entityType: "profile",
    entityId: data.user.id,
    metadata: { rememberMe },
  });

  redirect(safeAdminRedirect(parsed.data.next));
}

export async function signOut(): Promise<void> {
  const cookieStore = await cookies();

  if (getSupabasePublicConfig()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  cookieStore.delete(PERSIST_SESSION_COOKIE);
  redirect("/login");
}

export async function requestPasswordReset(
  input: PasswordResetRequestInput,
): Promise<AuthActionResult> {
  const parsed = passwordResetRequestSchema.safeParse(input);

  if (!parsed.success) {
    return { error: "Informe um e-mail válido." };
  }

  if (!getSupabasePublicConfig()) {
    return { error: "Autenticação indisponível: Supabase não configurado." };
  }

  const supabase = await createClient();
  const email = parsed.data.email.toLowerCase();

  try {
    // Sempre retorna sucesso neutro para não vazar existência da conta.
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getPasswordRedirectTo(),
    });
  } catch (error) {
    console.error("[auth] resetPassword redirect inválido", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Não foi possível gerar o link de redefinição.",
    };
  }

  return { ok: true };
}

export async function updatePassword(
  input: UpdatePasswordInput,
): Promise<AuthActionResult> {
  const parsed = updatePasswordSchema.safeParse(input);

  if (!parsed.success) {
    return { error: "Verifique a senha informada." };
  }

  if (!getSupabasePublicConfig()) {
    return { error: "Autenticação indisponível: Supabase não configurado." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData?.claims) {
    return {
      error: "Sessão expirada. Abra novamente o link enviado por e-mail.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message || "Não foi possível atualizar a senha." };
  }

  const subject =
    typeof claimsData.claims.sub === "string" ? claimsData.claims.sub : null;

  if (subject) {
    await recordAudit(supabase, {
      actorId: subject,
      action: "auth.password_update",
      entityType: "profile",
      entityId: subject,
    });
  }

  return { ok: true };
}
