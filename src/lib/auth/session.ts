import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { getSupabasePublicConfig } from "@/lib/env/public";
import { createClient } from "@/lib/supabase/server";

import { can, type AppRole, type Permission } from "./permissions";

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string | null;
  role: AppRole;
}

type SessionResult =
  | { status: "anonymous" }
  | { status: "no_access" }
  | { status: "authenticated"; session: AdminSession };

export const getSessionResult = cache(async (): Promise<SessionResult> => {
  // Deve ser chamado apenas atrás de <Suspense> (AdminRoute / layout).
  // Necessário porque o cliente Supabase usa Date.now() na validação do JWT.
  await connection();

  if (!getSupabasePublicConfig()) {
    return { status: "anonymous" };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    return { status: "anonymous" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, full_name, role, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.is_active) {
    return { status: "no_access" };
  }

  return {
    status: "authenticated",
    session: {
      userId,
      email: profile.email,
      fullName: profile.full_name,
      role: profile.role,
    },
  };
});

export async function requireAdmin(): Promise<AdminSession> {
  const result = await getSessionResult();

  if (result.status === "anonymous") {
    redirect("/login");
  }

  if (result.status === "no_access") {
    redirect("/login?erro=sem-acesso");
  }

  return result.session;
}

export async function requirePermission(
  permission: Permission,
): Promise<AdminSession> {
  const session = await requireAdmin();

  if (!can(session.role, permission)) {
    redirect("/admin/sem-permissao");
  }

  return session;
}
