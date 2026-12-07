"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import type { AppRole } from "@/lib/auth/permissions";
import { getPasswordRedirectTo } from "@/lib/auth/password-redirect";
import { requirePermission } from "@/lib/auth/session";
import { getAppUrl, isUnsafeInviteAppUrl } from "@/lib/env/server";
import { emptyToNull, type ActionResult } from "@/lib/records/shared";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import {
  inviteUserSchema,
  rolesAssignableBy,
  updateUserSchema,
  type InviteUserInput,
  type UpdateUserInput,
} from "./schemas";

function assertPublicInviteRedirect(): ActionResult | null {
  try {
    const appUrl = getAppUrl();
    if (!isUnsafeInviteAppUrl(appUrl)) return null;

    return {
      ok: false,
      error: `O link de convite usaria "${appUrl}". Na Vercel, configure NEXT_APP_URL=https://formacao-pro.escarlletalves.com (Production), faça Redeploy e convide de novo.`,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "NEXT_APP_URL inválida para envio de convite.",
    };
  }
}

function canManageTarget(actorRole: AppRole, targetRole: AppRole): boolean {
  if (targetRole === "owner" && actorRole !== "owner") {
    return false;
  }
  return rolesAssignableBy(actorRole).includes(targetRole);
}

export async function inviteUser(
  input: InviteUserInput,
): Promise<ActionResult> {
  const session = await requirePermission("users:manage");
  const parsed = inviteUserSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do convite inválidos." };
  }

  const { full_name, email, role } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  if (!canManageTarget(session.role, role)) {
    return {
      ok: false,
      error: "Você não pode convidar um usuário com este perfil.",
    };
  }

  const admin = createAdminClient();

  const { data: existingProfile } = await admin
    .from("profiles")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existingProfile) {
    return { ok: false, error: "Já existe um usuário com este e-mail." };
  }

  const redirectGuard = assertPublicInviteRedirect();
  if (redirectGuard) return redirectGuard;

  const { data: invited, error: inviteError } =
    await admin.auth.admin.inviteUserByEmail(normalizedEmail, {
      data: { full_name },
      redirectTo: getPasswordRedirectTo(),
    });

  if (inviteError || !invited.user) {
    return {
      ok: false,
      error: inviteError?.message ?? "Falha ao enviar o convite.",
    };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: invited.user.id,
    email: normalizedEmail,
    full_name,
    role,
    is_active: true,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(invited.user.id);
    return {
      ok: false,
      error:
        profileError.code === "23505"
          ? "Já existe um usuário com este e-mail."
          : profileError.message,
    };
  }

  await recordAudit(admin, {
    actorId: session.userId,
    action: "user.invite",
    entityType: "profile",
    entityId: invited.user.id,
    metadata: { email: normalizedEmail, role },
  });

  revalidatePath("/admin/usuarios");
  return { ok: true, id: invited.user.id };
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
): Promise<ActionResult> {
  const session = await requirePermission("users:manage");
  const parsed = updateUserSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do usuário inválidos." };
  }

  const admin = createAdminClient();
  const { data: current, error: currentError } = await admin
    .from("profiles")
    .select("id, role, is_active, email")
    .eq("id", id)
    .maybeSingle();

  if (currentError) {
    return { ok: false, error: currentError.message };
  }

  if (!current) {
    return { ok: false, error: "Usuário não encontrado." };
  }

  if (!canManageTarget(session.role, current.role)) {
    return {
      ok: false,
      error: "Você não pode editar este usuário.",
    };
  }

  if (!canManageTarget(session.role, parsed.data.role)) {
    return {
      ok: false,
      error: "Você não pode atribuir este perfil.",
    };
  }

  if (id === session.userId && !parsed.data.is_active) {
    return { ok: false, error: "Você não pode desativar a si mesmo." };
  }

  const demotingOrDeactivatingOwner =
    current.role === "owner" &&
    current.is_active &&
    (parsed.data.role !== "owner" || !parsed.data.is_active);

  if (demotingOrDeactivatingOwner) {
    const { count, error: ownersError } = await admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "owner")
      .eq("is_active", true);

    if (ownersError) {
      return { ok: false, error: ownersError.message };
    }

    if ((count ?? 0) <= 1) {
      return {
        ok: false,
        error: "Não é possível remover ou desativar o último proprietário ativo.",
      };
    }
  }

  const { error } = await admin
    .from("profiles")
    .update({
      full_name: emptyToNull(parsed.data.full_name),
      role: parsed.data.role,
      is_active: parsed.data.is_active,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, error: error.message };
  }

  await recordAudit(admin, {
    actorId: session.userId,
    action: "user.update",
    entityType: "profile",
    entityId: id,
    metadata: {
      from: {
        role: current.role,
        is_active: current.is_active,
      },
      to: {
        role: parsed.data.role,
        is_active: parsed.data.is_active,
        full_name: parsed.data.full_name,
      },
    },
  });

  revalidatePath("/admin/usuarios");
  revalidatePath(`/admin/usuarios/${id}`);
  return { ok: true, id };
}

export async function sendPasswordReset(
  id: string,
): Promise<ActionResult> {
  const session = await requirePermission("users:manage");
  const admin = createAdminClient();

  const { data: current, error: currentError } = await admin
    .from("profiles")
    .select("id, role, email, is_active")
    .eq("id", id)
    .maybeSingle();

  if (currentError) {
    return { ok: false, error: currentError.message };
  }

  if (!current) {
    return { ok: false, error: "Usuário não encontrado." };
  }

  if (!canManageTarget(session.role, current.role)) {
    return {
      ok: false,
      error: "Você não pode redefinir a senha deste usuário.",
    };
  }

  if (!current.is_active) {
    return {
      ok: false,
      error: "Ative o usuário antes de enviar o link de senha.",
    };
  }

  const redirectGuard = assertPublicInviteRedirect();
  if (redirectGuard) return redirectGuard;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(current.email, {
    redirectTo: getPasswordRedirectTo(),
  });

  if (error) {
    return {
      ok: false,
      error: error.message || "Falha ao enviar o link de redefinição.",
    };
  }

  await recordAudit(admin, {
    actorId: session.userId,
    action: "user.password_reset_request",
    entityType: "profile",
    entityId: id,
    metadata: { email: current.email },
  });

  return { ok: true, id };
}
