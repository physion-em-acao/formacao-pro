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
import { listReleaseContents } from "@/lib/releases/queries";

export default function ContentsPage() {
  return (
    <AdminRoute>
      <ContentsContent />
    </AdminRoute>
  );
}

async function ContentsContent() {
  await requirePermission("records:view");
  const contents = await listReleaseContents();

  return (
    <>
      <PageHeader
        title="Conteúdos"
        description="Aulas, materiais e arquivos associados aos lançamentos mensais."
        actions={
          <Button render={<Link href="/admin/conteudos/novo" />}>
            Novo conteúdo
          </Button>
        }
      />

      <DataPanel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Lançamento</TableHead>
              <TableHead>URL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-muted-foreground">
                  Nenhum conteúdo cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              contents.map((content) => (
                <TableRow key={content.id}>
                  <TableCell className="font-medium">{content.title}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {content.content_type}
                  </TableCell>
                  <TableCell>
                    {(content.monthly_release as { title?: string } | null)
                      ?.title ?? "—"}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    <a
                      href={content.content_url}
                      className="underline underline-offset-4"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {content.content_url}
                    </a>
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
