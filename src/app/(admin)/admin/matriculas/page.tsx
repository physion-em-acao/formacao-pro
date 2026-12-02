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
import { listEnrollments } from "@/lib/records/enrollments/queries";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/records/enrollments/schemas";

export default function EnrollmentsPage() {
  return (
    <AdminRoute>
      <EnrollmentsContent />
    </AdminRoute>
  );
}

async function EnrollmentsContent() {
  await requirePermission("records:view");
  const enrollments = await listEnrollments();

  return (
    <>
      <PageHeader
        title="Matrículas"
        description="Situação de cada aluno em cada curso. A comunicação considera o status por curso."
        actions={
          <Button render={<Link href="/admin/matriculas/nova" />}>
            Nova matrícula
          </Button>
        }
      />

      <DataPanel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Aluno</TableHead>
              <TableHead>Curso</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Matriculado em</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {enrollments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground">
                  Nenhuma matrícula cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              enrollments.map((enrollment) => (
                <TableRow key={enrollment.id}>
                  <TableCell className="font-medium">
                    {enrollment.student?.full_name ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {enrollment.course?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        enrollment.status === "active" ? "success" : "neutral"
                      }
                    >
                      {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(enrollment.enrolled_at).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      render={<Link href={`/admin/matriculas/${enrollment.id}`} />}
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
