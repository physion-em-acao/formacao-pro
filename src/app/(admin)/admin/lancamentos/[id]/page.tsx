import { Library, Megaphone } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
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
  CONTENT_TYPE_LABELS,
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
          <div className="md:hidden">
            {communications.length === 0 ? (
              <ListMobileEmpty
                icon={Megaphone}
                title="Nenhuma comunicação planejada"
                message="Defina as regras de antecedência para gerar o calendário deste lançamento."
                action={{
                  href: "/admin/configuracoes",
                  label: "Ver regras de comunicação",
                }}
              />
            ) : (
              <ListMobileList>
                {communications.map((item) => (
                  <article
                    key={item.id}
                    className="space-y-1.5 rounded-2xl border border-border-subtle/70 bg-surface-elevated/50 px-3.5 py-3.5"
                  >
                    <h4 className="text-[0.9375rem] font-medium tracking-tight text-foreground">
                      {COMMUNICATION_TYPE_LABELS[item.communication_type]}
                    </h4>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">
                        {COMMUNICATION_STATUS_LABELS[item.status]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.scheduled_at
                          ? new Date(item.scheduled_at).toLocaleString("pt-BR")
                          : "Sem data"}
                      </span>
                    </div>
                  </article>
                ))}
              </ListMobileList>
            )}
          </div>

          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Agendada para</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {communications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <ListEmptyState
                        icon={Megaphone}
                        title="Nenhuma comunicação planejada"
                        message="Defina as regras de antecedência para gerar o calendário deste lançamento."
                        action={{
                          href: "/admin/configuracoes",
                          label: "Ver regras de comunicação",
                        }}
                        compact
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  communications.map((item) => (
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
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </DataPanel>
      </section>

      <section className="mb-8">
        <h3 className="mb-3 font-medium">Conteúdos associados</h3>
        {contents.length === 0 ? (
          <ListEmptyState
            icon={Library}
            title="Nenhum conteúdo vinculado"
            message="Cadastre aulas ou materiais e associe-os a este lançamento."
            action={{ href: "/admin/conteudos/novo", label: "Novo conteúdo" }}
          />
        ) : (
          <>
            <div className="md:hidden">
              <DataPanel>
                <ListMobileList>
                  {contents.map((content) => (
                    <ListMobileCard
                      key={content.id}
                      title={content.title}
                      subtitle={CONTENT_TYPE_LABELS[content.content_type]}
                      href={content.content_url}
                      actionLabel="Abrir link"
                      external
                    />
                  ))}
                </ListMobileList>
              </DataPanel>
            </div>
            <ul className="hidden space-y-2 text-sm md:block">
              {contents.map((content) => (
                <li key={content.id}>
                  {content.title}{" "}
                  <span className="text-muted-foreground">
                    ({CONTENT_TYPE_LABELS[content.content_type]})
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <ReleaseForm
        release={release}
        courses={courses.map((c) => ({ id: c.id, name: c.name }))}
      />
    </>
  );
}
