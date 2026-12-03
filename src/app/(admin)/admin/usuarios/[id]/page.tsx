import { notFound, redirect } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { UserForm } from "@/components/users/user-form";
import { requirePermission } from "@/lib/auth/session";
import { getUser } from "@/lib/users/queries";
import { rolesAssignableBy } from "@/lib/users/schemas";

export default function EditUserPage({
  params,
}: PageProps<"/admin/usuarios/[id]">) {
  return (
    <AdminRoute>
      <EditUserContent params={params} />
    </AdminRoute>
  );
}

async function EditUserContent({
  params,
}: Pick<PageProps<"/admin/usuarios/[id]">, "params">) {
  const session = await requirePermission("users:manage");
  const { id } = await params;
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

  return (
    <>
      <PageHeader
        title="Editar usuário"
        description={`Atualize o perfil e o status de ${user.full_name ?? user.email}.`}
      />
      <UserForm
        user={user}
        actorRole={session.role}
        actorUserId={session.userId}
      />
    </>
  );
}
