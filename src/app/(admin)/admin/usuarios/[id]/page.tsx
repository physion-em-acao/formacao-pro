import { Mail, Pencil } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityHero } from "@/components/admin/entity/entity-hero";
import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RolePermissionsPanel } from "@/components/users/role-permissions-panel";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { formatDateTimePtBr } from "@/lib/records/students/format";
import { requireManageableUser } from "@/lib/users/access";
import { ROLE_LABELS } from "@/lib/users/schemas";

export default function UserDetailPage({
  params,
}: PageProps<"/admin/usuarios/[id]">) {
  return (
    <AdminRoute>
      <UserDetailContent params={params} />
    </AdminRoute>
  );
}

async function UserDetailContent({
  params,
}: Pick<PageProps<"/admin/usuarios/[id]">, "params">) {
  const { id } = await params;
  const { session, user } = await requireManageableUser(id);
  const displayName = user.full_name ?? user.email;
  const isSelf = user.id === session.userId;

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <EntityHero
        leading={<InitialsAvatar name={displayName} size="lg" className="ring-4 ring-card" />}
        title={displayName}
        badges={
          <>
            <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
            <Badge variant={user.is_active ? "success" : "neutral"}>
              {user.is_active ? "Ativo" : "Inativo"}
            </Badge>
            {isSelf ? <Badge variant="info">Você</Badge> : null}
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="icon"
              aria-label="Enviar e-mail"
              title="Enviar e-mail"
              render={<a href={`mailto:${user.email}`} />}
            >
              <Mail size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            </Button>
            <Button
              variant="secondary"
              render={<Link href={`/admin/usuarios/${user.id}/editar`} />}
            >
              <Pencil size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
              Editar
            </Button>
          </>
        }
        details={[
          { label: "E-mail", value: user.email, title: user.email },
          { label: "Papel", value: ROLE_LABELS[user.role] },
          { label: "Criado em", value: formatDateTimePtBr(user.created_at) },
          { label: "Atualizado em", value: formatDateTimePtBr(user.updated_at) },
        ]}
      />

      <RolePermissionsPanel role={user.role} />
    </div>
  );
}
