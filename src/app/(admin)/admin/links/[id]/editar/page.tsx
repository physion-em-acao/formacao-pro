import { Link2 } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { ShortLinkForm } from "@/components/short-links/short-link-form";
import { requirePermission } from "@/lib/auth/session";
import { getShortLink, getShortLinkBaseUrl } from "@/lib/short-links/queries";

export default function EditShortLinkPage({
  params,
}: PageProps<"/admin/links/[id]/editar">) {
  return (
    <AdminRoute>
      <EditShortLinkContent params={params} />
    </AdminRoute>
  );
}

async function EditShortLinkContent({
  params,
}: Pick<PageProps<"/admin/links/[id]/editar">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const link = await getShortLink(id);

  if (!link) {
    notFound();
  }

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={Link2} />}
        title="Editar link curto"
        subtitle={`${link.title} · ${link.clicks} cliques`}
        backHref="/admin/links"
        backLabel="Voltar para links"
      />
      <ShortLinkForm link={link} baseUrl={getShortLinkBaseUrl()} />
    </div>
  );
}
