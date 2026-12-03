import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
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
    <>
      <PageHeader
        title="Convidar usuário"
        description="Envie um convite por e-mail para liberar acesso ao painel."
      />
      <UserForm actorRole={session.role} actorUserId={session.userId} />
    </>
  );
}
