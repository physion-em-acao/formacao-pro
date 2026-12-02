import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requirePermission } from "@/lib/auth/session";
import { listTemplates } from "@/lib/campaigns/queries";
import { COMMUNICATION_TYPE_LABELS } from "@/lib/releases/schemas";

export default function TemplatesPage() {
  return (
    <AdminRoute>
      <TemplatesContent />
    </AdminRoute>
  );
}

async function TemplatesContent() {
  await requirePermission("records:view");
  const templates = await listTemplates();

  return (
    <>
      <PageHeader
        title="Templates"
        description="Modelos editáveis das quatro comunicações. Variáveis: {{student_name}}, {{course_name}}, {{release_title}}, etc."
      />
      <DataPanel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Assunto</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-muted-foreground">
                  Nenhum template cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              templates.map((template) => (
                <TableRow key={template.id}>
                  <TableCell className="font-medium">{template.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {COMMUNICATION_TYPE_LABELS[template.communication_type]}
                  </TableCell>
                  <TableCell>{template.subject}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      render={<Link href={`/admin/templates/${template.id}`} />}
                    >
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DataPanel>
    </>
  );
}
