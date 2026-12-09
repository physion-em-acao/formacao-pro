import { FileText, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActiveBadge } from "@/components/admin/active-badge";
import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { EntityHero, EntityIcon } from "@/components/admin/entity/entity-hero";
import { HtmlPreview } from "@/components/campaigns/html-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { getTemplate } from "@/lib/campaigns/queries";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { formatDateSaoPaulo } from "@/lib/records/students/format";
import { COMMUNICATION_TYPE_LABELS } from "@/lib/releases/schemas";

export default function TemplateDetailPage({
  params,
}: PageProps<"/admin/templates/[id]">) {
  return (
    <AdminRoute>
      <TemplateDetailContent params={params} />
    </AdminRoute>
  );
}

async function TemplateDetailContent({
  params,
}: Pick<PageProps<"/admin/templates/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const template = await getTemplate(id);
  if (!template) notFound();

  const typeLabel = COMMUNICATION_TYPE_LABELS[template.communication_type];

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <EntityHero
        leading={<EntityIcon icon={FileText} />}
        title={template.name}
        badges={
          <>
            <ActiveBadge active={template.is_active} />
            <Badge variant="secondary">{typeLabel}</Badge>
          </>
        }
        actions={
          <Button
            variant="secondary"
            render={<Link href={`/admin/templates/${template.id}/editar`} />}
          >
            <Pencil size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            Editar
          </Button>
        }
        details={[
          { label: "Assunto", value: template.subject, title: template.subject },
          { label: "Tipo", value: typeLabel },
          { label: "Atualizado em", value: formatDateSaoPaulo(template.updated_at) },
        ]}
      />

      <DataPanel title="Prévia">
        <div className="p-4">
          <HtmlPreview html={template.html_body} title={`Prévia de ${template.name}`} />
        </div>
      </DataPanel>
    </div>
  );
}
