import { Link2 } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { ShortLinkForm } from "@/components/short-links/short-link-form";
import { requirePermission } from "@/lib/auth/session";
import { getShortLinkBaseUrl } from "@/lib/short-links/queries";

export default function NewShortLinkPage() {
  return (
    <AdminRoute>
      <NewShortLinkContent />
    </AdminRoute>
  );
}

async function NewShortLinkContent() {
  await requirePermission("records:view");

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={Link2} />}
        title="Novo link curto"
        subtitle="Crie um endereço curto que redireciona para o destino."
        backHref="/admin/links"
        backLabel="Voltar para links"
      />
      <ShortLinkForm baseUrl={getShortLinkBaseUrl()} />
    </div>
  );
}
