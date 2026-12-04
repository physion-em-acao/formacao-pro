import { Shield } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListEmptyState } from "@/components/admin/list-empty-state";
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
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import { listUsersPaged } from "@/lib/users/queries";

const APP_ROLES = Object.keys(ROLE_LABELS) as AppRole[];

export default function UsersPage({
  searchParams,
}: PageProps<"/admin/usuarios">) {
  return (
    <AdminRoute>
      <UsersContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function UsersContent({
  searchParams,
}: Pick<PageProps<"/admin/usuarios">, "searchParams">) {
  await requirePermission("users:manage");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const roleRaw = parseOptionalString(params.perfil);
  const role = APP_ROLES.includes(roleRaw as AppRole)
    ? (roleRaw as AppRole)
    : undefined;
  const activeRaw = parseOptionalString(params.ativo);
  const isActive =
    activeRaw === "true" ? true : activeRaw === "false" ? false : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const result = await listUsersPaged({ q, role, isActive, page, pageSize });
  const hasActiveFilters = Boolean(
    q || role || activeRaw || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyTitle = hasActiveFilters
    ? "Nenhum usuário encontrado"
    : "Nenhum usuário ainda";
  const emptyMessage = hasActiveFilters
    ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
    : "Convide o primeiro usuário para acessar o painel administrativo.";
  const emptyAction = hasActiveFilters
    ? { href: "/admin/usuarios", label: "Limpar filtros" }
    : { href: "/admin/usuarios/novo", label: "Novo usuário" };
  const emptyIcon = Shield;

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Convide e gerencie quem acessa o painel administrativo."
        actions={
          <Button render={<Link href="/admin/usuarios/novo" />}>
            Convidar usuário
          </Button>
        }
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/usuarios"
            clearHref="/admin/usuarios"
            search={{
              defaultValue: q,
              placeholder: "Nome ou e-mail",
            }}
            selects={[
              {
                name: "perfil",
                label: "Perfil",
                defaultValue: role,
                emptyLabel: "Todos os perfis",
                options: APP_ROLES.map((value) => ({
                  value,
                  label: ROLE_LABELS[value],
                })),
              },
              {
                name: "ativo",
                label: "Status",
                defaultValue: activeRaw,
                emptyLabel: "Todos os status",
                options: [
                  { value: "true", label: "Ativo" },
                  { value: "false", label: "Inativo" },
                ],
              },
            ]}
            pageSize={pageSize}
            hasActiveFilters={hasActiveFilters}
          />
        }
      >
        <div className="md:hidden">
          {result.items.length === 0 ? (
            <ListMobileEmpty
              title={emptyTitle}
              message={emptyMessage}
              icon={emptyIcon}
              action={emptyAction}
            />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((user) => (
                <ListMobileCard
                  key={user.id}
                  title={user.full_name ?? user.email}
                  subtitle={user.email}
                  href={`/admin/usuarios/${user.id}`}
                  meta={
                    <>
                      <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                      <Badge variant={user.is_active ? "success" : "neutral"}>
                        {user.is_active ? "Ativo" : "Inativo"}
                      </Badge>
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
                <TableHead>Perfil</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <ListEmptyState
                      title={emptyTitle}
                      message={emptyMessage}
                      icon={emptyIcon}
                      action={emptyAction}
                      compact
                    />
                  </TableCell>
                </TableRow>
              ) : (
                result.items.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      {user.full_name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.is_active ? "success" : "neutral"}>
                        {user.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={<Link href={`/admin/usuarios/${user.id}`} />}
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
          pathname="/admin/usuarios"
          result={result}
          filters={{
            q: q || undefined,
            perfil: role,
            ativo: activeRaw,
          }}
        />
      </DataPanel>
    </>
  );
}
