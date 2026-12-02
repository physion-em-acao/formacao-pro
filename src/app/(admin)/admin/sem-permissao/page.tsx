import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";

export default function ForbiddenPage() {
  return (
    <AdminRoute>
      <ForbiddenContent />
    </AdminRoute>
  );
}

async function ForbiddenContent() {
  await requireAdmin();

  return (
    <>
      <PageHeader
        title="Acesso não permitido"
        description="Seu perfil não tem permissão para acessar esta área. Fale com o proprietário da conta se precisar de acesso."
      />
      <Button variant="secondary" render={<Link href="/admin" />}>
        Voltar ao dashboard
      </Button>
    </>
  );
}
