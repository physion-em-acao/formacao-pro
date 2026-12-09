import { UserPlus } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { UserForm } from "@/components/users/user-form";
import { requirePermission } from "@/lib/auth/session";

export default function NewUserPage() {
  return (
    <AdminRoute>
      <NewUserContent />
    </AdminRoute>
  );
}

async function NewUserContent() {
  const session = await requirePermission("users:manage");

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={UserPlus} />}
        title="Convidar usuário"
        subtitle="Envie um convite por e-mail para liberar acesso ao painel."
        backHref="/admin/usuarios"
        backLabel="Voltar para usuários"
      />
      <UserForm
        actorRole={session.role}
        actorUserId={session.userId}
        backHref="/admin/usuarios"
      />
    </div>
  );
}
