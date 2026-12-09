import { Bell } from "lucide-react";
import { redirect } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { buildListEmpty, ListEmptyState } from "@/components/admin/list-empty-state";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import {
  MarkAllReadButton,
  NotificationHistoryList,
} from "@/components/notifications/notification-history";
import {
  DEFAULT_PAGE_SIZE,
  parseOptionalString,
  parsePage,
  parsePageSize,
} from "@/lib/admin/list-params";
import { requireAdmin } from "@/lib/auth/session";
import {
  getNotificationFeed,
  listNotificationsPaged,
  type NotificationReadFilter,
} from "@/lib/notifications/queries";
import {
  NOTIFICATION_KIND_LABELS,
  NOTIFICATIONS_PAGE_HREF,
  type NotificationKind,
} from "@/lib/notifications/types";
import { canReceiveSalePush } from "@/lib/push/roles";

const KINDS = Object.keys(NOTIFICATION_KIND_LABELS) as NotificationKind[];
const READ_FILTERS: Record<NotificationReadFilter, string> = {
  unread: "Não lidas",
  read: "Lidas",
};

export default function NotificationsPage({
  searchParams,
}: PageProps<"/admin/notificacoes">) {
  return (
    <AdminRoute>
      <NotificationsContent searchParams={searchParams} />
    </AdminRoute>
  );
}

function pickOption<T extends string>(value: string | undefined, options: readonly T[]) {
  return options.includes(value as T) ? (value as T) : undefined;
}

async function NotificationsContent({
  searchParams,
}: Pick<PageProps<"/admin/notificacoes">, "searchParams">) {
  const session = await requireAdmin();
  if (!canReceiveSalePush(session.role)) redirect("/admin/sem-permissao");

  const params = await searchParams;
  const kind = pickOption(parseOptionalString(params.tipo), KINDS);
  const read = pickOption(
    parseOptionalString(params.status),
    Object.keys(READ_FILTERS) as NotificationReadFilter[],
  );
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const [result, feed] = await Promise.all([
    listNotificationsPaged({ kind, read, page, pageSize }),
    getNotificationFeed(),
  ]);
  const hasActiveFilters = Boolean(kind || read || pageSize !== DEFAULT_PAGE_SIZE);
  const empty = buildListEmpty({
    filtered: hasActiveFilters,
    clearHref: NOTIFICATIONS_PAGE_HREF,
    icon: Bell,
    filteredTitle: "Nenhuma notificação encontrada",
    emptyTitle: "Nenhuma notificação ainda",
    emptyMessage: "Novas vendas e renovações pagas na Eduzz aparecerão aqui.",
    emptyAction: { href: "/admin/configuracoes", label: "Ativar avisos no celular" },
  });

  return (
    <>
      <PageHeader
        title="Notificações"
        description="Histórico de vendas e renovações avisadas pelo painel."
        actions={<MarkAllReadButton disabled={feed.unreadCount === 0} />}
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action={NOTIFICATIONS_PAGE_HREF}
            clearHref={NOTIFICATIONS_PAGE_HREF}
            selects={[
              {
                name: "tipo",
                label: "Tipo",
                defaultValue: kind,
                emptyLabel: "Todos os tipos",
                options: KINDS.map((value) => ({
                  value,
                  label: NOTIFICATION_KIND_LABELS[value],
                })),
              },
              {
                name: "status",
                label: "Status",
                defaultValue: read,
                emptyLabel: "Todas",
                options: Object.entries(READ_FILTERS).map(([value, label]) => ({
                  value,
                  label,
                })),
              },
            ]}
            pageSize={pageSize}
            hasActiveFilters={hasActiveFilters}
          />
        }
      >
        {result.items.length === 0 ? (
          <ListEmptyState {...empty} />
        ) : (
          <NotificationHistoryList items={result.items} />
        )}

        <ListPagination
          pathname={NOTIFICATIONS_PAGE_HREF}
          result={result}
          filters={{ tipo: kind, status: read }}
        />
      </DataPanel>
    </>
  );
}
