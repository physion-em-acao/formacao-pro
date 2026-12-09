import { FileText } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { TemplateForm } from "@/components/campaigns/template-form";
import { requirePermission } from "@/lib/auth/session";
import { getTemplate } from "@/lib/campaigns/queries";

export default function EditTemplatePage({
  params,
}: PageProps<"/admin/templates/[id]/editar">) {
  return (
    <AdminRoute>
      <EditTemplateContent params={params} />
    </AdminRoute>
  );
}

async function EditTemplateContent({
  params,
}: Pick<PageProps<"/admin/templates/[id]/editar">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const template = await getTemplate(id);
  if (!template) notFound();

  const detailHref = `/admin/templates/${template.id}`;

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={FileText} />}
        title="Editar template"
        subtitle={`${template.name} · Não use dados fictícios em envios reais.`}
        backHref={detailHref}
        backLabel="Voltar ao template"
      />
      <TemplateForm template={template} backHref={detailHref} />
    </div>
  );
}
