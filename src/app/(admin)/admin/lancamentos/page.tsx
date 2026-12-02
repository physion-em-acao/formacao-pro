import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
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
import { listCourses } from "@/lib/records/courses/queries";
import { listMonthlyReleases } from "@/lib/releases/queries";
import { RELEASE_STATUS_LABELS } from "@/lib/releases/schemas";

export default function MonthlyReleasesPage({
  searchParams,
}: PageProps<"/admin/lancamentos">) {
  return (
    <AdminRoute>
      <MonthlyReleasesContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function MonthlyReleasesContent({
  searchParams,
}: Pick<PageProps<"/admin/lancamentos">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const courseId = typeof params.curso === "string" ? params.curso : undefined;
  const [releases, courses] = await Promise.all([
    listMonthlyReleases({ courseId }),
    listCourses(),
  ]);

  return (
    <>
      <PageHeader
        title="Lançamentos Mensais"
        description="Calendário de lives por curso, reagendamentos e gravações."
        actions={
          <Button render={<Link href="/admin/lancamentos/novo" />}>
            Novo lançamento
          </Button>
        }
      />

      <form className="mb-4 flex flex-wrap gap-2">
        <select
          name="curso"
          defaultValue={courseId ?? ""}
          className="h-10 rounded-2xl border border-input bg-surface px-3 text-sm text-foreground"
        >
          <option value="">Todos os cursos</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary">
          Filtrar
        </Button>
      </form>

      <DataPanel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tema</TableHead>
              <TableHead>Curso</TableHead>
              <TableHead>Live</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {releases.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground">
                  Nenhum lançamento cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              releases.map((release) => (
                <TableRow key={release.id}>
                  <TableCell className="font-medium">{release.title}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {release.course?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    {new Date(release.live_at).toLocaleString("pt-BR")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {RELEASE_STATUS_LABELS[release.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      render={<Link href={`/admin/lancamentos/${release.id}`} />}
                    >
                      Abrir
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
