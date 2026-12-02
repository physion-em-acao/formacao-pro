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
import { listStudents } from "@/lib/records/students/queries";
import { STUDENT_STATUS_LABELS } from "@/lib/records/students/schemas";

export default function StudentsPage() {
  return (
    <AdminRoute>
      <StudentsContent />
    </AdminRoute>
  );
}

async function StudentsContent() {
  await requirePermission("records:view");
  const students = await listStudents();

  return (
    <>
      <PageHeader
        title="Alunos"
        description="Cadastro de alunos, preferências de comunicação e consentimento."
        actions={
          <Button render={<Link href="/admin/alunos/novo" />}>Novo aluno</Button>
        }
      />

      <DataPanel>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>E-mail marketing</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground">
                  Nenhum aluno cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.full_name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {student.email}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        student.status === "active" ? "success" : "neutral"
                      }
                    >
                      {STUDENT_STATUS_LABELS[student.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {student.email_opt_in && !student.unsubscribed_at
                      ? "Sim"
                      : "Não"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      render={<Link href={`/admin/alunos/${student.id}`} />}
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
