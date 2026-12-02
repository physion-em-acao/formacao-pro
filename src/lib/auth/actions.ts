"use server";

import { redirect } from "next/navigation";

import { recordAudit } from "@/lib/audit/record";
import { getSupabasePublicConfig } from "@/lib/env/public";
import { createClient } from "@/lib/supabase/server";

import { loginSchema, safeAdminRedirect, type LoginInput } from "./schemas";

export interface SignInResult {
  error: string;
}

export async function signIn(input: LoginInput): Promise<SignInResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return { error: "Verifique o e-mail e a senha informados." };
  }

  if (!getSupabasePublicConfig()) {
    return { error: "Autenticação indisponível: Supabase não configurado." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: "E-mail ou senha inválidos." };
  }

  await recordAudit(supabase, {
    actorId: data.user.id,
    action: "auth.sign_in",
    entityType: "profile",
    entityId: data.user.id,
  });

  redirect(safeAdminRedirect(parsed.data.next));
}

export async function signOut(): Promise<void> {
  if (getSupabasePublicConfig()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  redirect("/login");
}
