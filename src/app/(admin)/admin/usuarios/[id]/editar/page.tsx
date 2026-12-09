import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { UserForm } from "@/components/users/user-form";
import { requireManageableUser } from "@/lib/users/access";

export default function EditUserPage({
  params,
}: PageProps<"/admin/usuarios/[id]/editar">) {
  return (
    <AdminRoute>
      <EditUserContent params={params} />
    </AdminRoute>
  );
}

async function EditUserContent({
  params,
}: Pick<PageProps<"/admin/usuarios/[id]/editar">, "params">) {
  const { id } = await params;
  const { session, user } = await requireManageableUser(id);
  const displayName = user.full_name ?? user.email;
  const detailHref = `/admin/usuarios/${user.id}`;

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<InitialsAvatar name={displayName} size="lg" className="ring-4 ring-card" />}
        title="Editar usuário"
        subtitle={user.full_name ? `${user.full_name} · ${user.email}` : user.email}
        backHref={detailHref}
        backLabel="Voltar ao usuário"
      />
      <UserForm
        user={user}
        actorRole={session.role}
        actorUserId={session.userId}
        backHref={detailHref}
      />
    </div>
  );
}
