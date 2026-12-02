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

export default function CoursesPage() {
  return (
    <AdminRoute>
      <CoursesContent />
    </AdminRoute>
  );
}

async function CoursesContent() {
  await requirePermission("records:view");
  const courses = await listCourses();

  return (
    <>
      <PageHeader
        title="Cursos"
        description="Catálogo de cursos e vínculo com produtos da Eduzz."
        actions={
          <Button render={<Link href="/admin/cursos/novo" />}>Novo curso</Button>
        }
      />

      <DataPanel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Produto Eduzz</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground">
                  Nenhum curso cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium">{course.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {course.slug}
                  </TableCell>
                  <TableCell>
                    <Badge variant={course.is_active ? "success" : "neutral"}>
                      {course.is_active ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell>{course.eduzz_product_id ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      render={<Link href={`/admin/cursos/${course.id}`} />}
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
