import "server-only";

import { notFound, redirect } from "next/navigation";

import { requirePermission } from "@/lib/auth/session";
import { getUser } from "@/lib/users/queries";
import { rolesAssignableBy } from "@/lib/users/schemas";

/**
 * Carrega um usuário da equipe aplicando as regras de gestão: exige `users:manage`,
 * só proprietários acessam proprietários e o papel do alvo precisa ser atribuível pelo ator.
 */
export async function requireManageableUser(id: string) {
  const session = await requirePermission("users:manage");
  const user = await getUser(id);

  if (!user) {
    notFound();
  }

  if (user.role === "owner" && session.role !== "owner") {
    redirect("/admin/sem-permissao");
  }

  if (
    session.role !== "owner" &&
    !rolesAssignableBy(session.role).includes(user.role)
  ) {
    redirect("/admin/sem-permissao");
  }

  return { session, user };
}
