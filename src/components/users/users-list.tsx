import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { type ListEmptyConfig, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { ActiveBadge } from "@/components/admin/active-badge";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateSaoPaulo } from "@/lib/records/students/format";
import type { StaffUser } from "@/lib/users/queries";
import { ROLE_LABELS } from "@/lib/users/schemas";

function userHref(user: StaffUser) {
  return `/admin/usuarios/${user.id}`;
}

function displayName(user: StaffUser) {
  return user.full_name?.trim() || user.email;
}

function RoleBadge({ user }: { user: StaffUser }) {
  return <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>;
}

export function UsersMobileList({
  users,
  empty,
}: {
  users: StaffUser[];
  empty: ListEmptyConfig;
}) {
  if (users.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {users.map((user) => (
        <ListMobileCard
          key={user.id}
          title={displayName(user)}
          subtitle={user.email}
          href={userHref(user)}
          meta={
            <>
              <RoleBadge user={user} />
              <ActiveBadge active={user.is_active} />
            </>
          }
        />
      ))}
    </ListMobileList>
  );
}

export function UsersTable({
  users,
  empty,
}: {
  users: StaffUser[];
  empty: ListEmptyConfig;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Usuário</TableHead>
          <TableHead>Perfil</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Criado em</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <InitialsAvatar name={displayName(user)} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {displayName(user)}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <RoleBadge user={user} />
              </TableCell>
              <TableCell>
                <ActiveBadge active={user.is_active} />
              </TableCell>
              <TableCell className="text-sm tabular-nums text-foreground">
                {formatDateSaoPaulo(user.created_at)}
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={userHref(user)} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
