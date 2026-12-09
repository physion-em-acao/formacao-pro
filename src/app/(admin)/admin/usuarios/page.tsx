import { Shield } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { UsersMobileList, UsersTable } from "@/components/users/users-list";
import { Button } from "@/components/ui/button";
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
  const empty = {
    title: hasActiveFilters
      ? "Nenhum usuário encontrado"
      : "Nenhum usuário ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Convide o primeiro usuário para acessar o painel administrativo.",
    icon: Shield,
    action: hasActiveFilters
      ? { href: "/admin/usuarios", label: "Limpar filtros" }
      : { href: "/admin/usuarios/novo", label: "Novo usuário" },
  };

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
          <UsersMobileList users={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <UsersTable users={result.items} empty={empty} />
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
