"use server";

import { recordAudit } from "@/lib/audit/record";
import { requireAdmin } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/records/shared";
import { createAdminClient } from "@/lib/supabase/admin";

import { updateOwnProfileSchema, type UpdateOwnProfileInput } from "./schemas";

/** Usuário logado altera os próprios dados permitidos (hoje, só o nome). */
export async function updateOwnProfile(
  input: UpdateOwnProfileInput,
): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = updateOwnProfileSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do perfil inválidos." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ full_name: parsed.data.full_name })
    .eq("id", session.userId);

  if (error) {
    return { ok: false, error: "Não foi possível salvar seus dados." };
  }

  await recordAudit(admin, {
    actorId: session.userId,
    action: "profile.update_self",
    entityType: "profile",
    entityId: session.userId,
    metadata: { from: { full_name: session.fullName }, to: parsed.data },
  });

  return { ok: true, id: session.userId };
}
