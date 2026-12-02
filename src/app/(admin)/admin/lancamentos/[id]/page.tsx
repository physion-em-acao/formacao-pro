import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { ReleaseForm } from "@/components/releases/release-form";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";
import {
  getMonthlyRelease,
  listReleaseCommunications,
  listReleaseContents,
} from "@/lib/releases/queries";
import {
  COMMUNICATION_STATUS_LABELS,
  COMMUNICATION_TYPE_LABELS,
} from "@/lib/releases/schemas";

export default function ReleaseDetailPage({
  params,
}: PageProps<"/admin/lancamentos/[id]">) {
  return (
    <AdminRoute>
      <ReleaseDetailContent params={params} />
    </AdminRoute>
  );
}

async function ReleaseDetailContent({
  params,
}: Pick<PageProps<"/admin/lancamentos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const [release, communications, contents, courses] = await Promise.all([
    getMonthlyRelease(id),
    listReleaseCommunications(id),
    listReleaseContents(id),
    listCourses(),
  ]);

  if (!release) notFound();

  return (
    <>
      <PageHeader
        title={release.title}
        description={`${release.course?.name ?? "Curso"} · ${release.timezone}`}
      />

      <section className="mb-8">
        <h3 className="mb-3 font-medium">Comunicações</h3>
        <DataPanel>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead>Agendada para</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {communications.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {COMMUNICATION_TYPE_LABELS[item.communication_type]}
                  </TableCell>
                  <TableCell>
                    {item.scheduled_at
                      ? new Date(item.scheduled_at).toLocaleString("pt-BR")
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {COMMUNICATION_STATUS_LABELS[item.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataPanel>
      </section>

      <section className="mb-8">
        <h3 className="mb-3 font-medium">Conteúdos associados</h3>
        {contents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum conteúdo vinculado. Cadastre em Conteúdos.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {contents.map((content) => (
              <li key={content.id}>
                {content.title}{" "}
                <span className="text-muted-foreground">
                  ({content.content_type})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ReleaseForm
        release={release}
        courses={courses.map((c) => ({ id: c.id, name: c.name }))}
      />
    </>
  );
}
