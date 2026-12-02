import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import {
  ListMobileCard,
  ListMobileEmpty,
} from "@/components/admin/list-mobile-card";
import { ListPagination } from "@/components/admin/list-pagination";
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
import {
  DEFAULT_PAGE_SIZE,
  parseOptionalString,
  parsePage,
  parsePageSize,
  parseSearchQuery,
} from "@/lib/admin/list-params";
import { requirePermission } from "@/lib/auth/session";
import { listStudentsPaged } from "@/lib/records/students/queries";
import {
  STUDENT_STATUS_LABELS,
  type StudentFormInput,
} from "@/lib/records/students/schemas";

const STUDENT_STATUSES = Object.keys(
  STUDENT_STATUS_LABELS,
) as Array<StudentFormInput["status"]>;

export default function StudentsPage({
  searchParams,
}: PageProps<"/admin/alunos">) {
  return (
    <AdminRoute>
      <StudentsContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function StudentsContent({
  searchParams,
}: Pick<PageProps<"/admin/alunos">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const statusRaw = parseOptionalString(params.status);
  const status = STUDENT_STATUSES.includes(
    statusRaw as StudentFormInput["status"],
  )
    ? (statusRaw as StudentFormInput["status"])
    : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const result = await listStudentsPaged({ q, status, page, pageSize });
  const hasActiveFilters = Boolean(
    q || status || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyMessage = hasActiveFilters
    ? "Nenhum aluno encontrado com esses filtros."
    : "Nenhum aluno cadastrado.";

  return (
    <>
      <PageHeader
        title="Alunos"
        description="Cadastro de alunos, preferências de comunicação e consentimento."
        actions={
          <Button render={<Link href="/admin/alunos/novo" />}>Novo aluno</Button>
        }
      />

      <ListFilters
        action="/admin/alunos"
        clearHref="/admin/alunos"
        search={{
          defaultValue: q,
          placeholder: "Nome ou e-mail",
        }}
        selects={[
          {
            name: "status",
            label: "Status",
            defaultValue: status,
            emptyLabel: "Todos os status",
            options: STUDENT_STATUSES.map((value) => ({
              value,
              label: STUDENT_STATUS_LABELS[value],
            })),
          },
        ]}
        pageSize={pageSize}
        hasActiveFilters={hasActiveFilters}
      />

      <DataPanel>
        <div className="md:hidden">
          {result.items.length === 0 ? (
            <ListMobileEmpty message={emptyMessage} />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((student) => (
                <ListMobileCard
                  key={student.id}
                  title={student.full_name}
                  subtitle={student.email}
                  href={`/admin/alunos/${student.id}`}
                  meta={
                    <>
                      <Badge
                        variant={
                          student.status === "active" ? "success" : "neutral"
                        }
                      >
                        {STUDENT_STATUS_LABELS[student.status]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        E-mail marketing:{" "}
                        {student.email_opt_in && !student.unsubscribed_at
                          ? "Sim"
                          : "Não"}
                      </span>
                    </>
                  }
                />
              ))}
            </div>
          )}
        </div>

        <div className="hidden md:block">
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
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                result.items.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">
                      {student.full_name}
                    </TableCell>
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
        </div>

        <ListPagination
          pathname="/admin/alunos"
          result={result}
          filters={{
            q: q || undefined,
            status,
          }}
        />
      </DataPanel>
    </>
  );
}
