import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { TemplateForm } from "@/components/campaigns/template-form";
import { requirePermission } from "@/lib/auth/session";
import { getTemplate } from "@/lib/campaigns/queries";

export default function EditTemplatePage({
  params,
}: PageProps<"/admin/templates/[id]">) {
  return (
    <AdminRoute>
      <EditTemplateContent params={params} />
    </AdminRoute>
  );
}

async function EditTemplateContent({
  params,
}: Pick<PageProps<"/admin/templates/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const template = await getTemplate(id);
  if (!template) notFound();

  return (
    <>
      <PageHeader
        title={template.name}
        description="Edite o conteúdo antes de gerar campanhas. Não use dados fictícios em envios reais."
      />
      <TemplateForm template={template} />
    </>
  );
}
