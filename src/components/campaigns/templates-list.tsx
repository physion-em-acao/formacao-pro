import { FileText } from "lucide-react";

import { type ListEmptyConfig, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { ActiveBadge } from "@/components/admin/active-badge";
import { ListIconCell } from "@/components/admin/list-icon-cell";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { MessageTemplate } from "@/lib/campaigns/queries";
import { formatDateSaoPaulo } from "@/lib/records/students/format";
import { COMMUNICATION_TYPE_LABELS } from "@/lib/releases/schemas";

function templateHref(template: MessageTemplate) {
  return `/admin/templates/${template.id}`;
}

function TypeBadge({ template }: { template: MessageTemplate }) {
  return (
    <Badge variant="secondary">
      {COMMUNICATION_TYPE_LABELS[template.communication_type]}
    </Badge>
  );
}

export function TemplatesMobileList({
  templates,
  empty,
}: {
  templates: MessageTemplate[];
  empty: ListEmptyConfig;
}) {
  if (templates.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {templates.map((template) => (
        <ListMobileCard
          key={template.id}
          title={template.name}
          subtitle={template.subject}
          href={templateHref(template)}
          meta={
            <>
              <TypeBadge template={template} />
              <ActiveBadge active={template.is_active} />
            </>
          }
        />
      ))}
    </ListMobileList>
  );
}

export function TemplatesTable({
  templates,
  empty,
}: {
  templates: MessageTemplate[];
  empty: ListEmptyConfig;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Template</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Atualizado em</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {templates.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          templates.map((template) => (
            <TableRow key={template.id}>
              <TableCell>
                <ListIconCell
                  icon={FileText}
                  title={template.name}
                  subtitle={template.subject}
                />
              </TableCell>
              <TableCell>
                <TypeBadge template={template} />
              </TableCell>
              <TableCell>
                <ActiveBadge active={template.is_active} />
              </TableCell>
              <TableCell className="text-sm tabular-nums text-foreground">
                {formatDateSaoPaulo(template.updated_at)}
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={templateHref(template)} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
