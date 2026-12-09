import type { LucideIcon } from "lucide-react";

import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { type ListEmptyAction, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDatePtBr } from "@/lib/records/students/format";
import type { StaffUser } from "@/lib/users/queries";
import { ROLE_LABELS } from "@/lib/users/schemas";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

function userHref(user: StaffUser) {
  return `/admin/usuarios/${user.id}`;
}

function displayName(user: StaffUser) {
  return user.full_name?.trim() || user.email;
}

function RoleBadge({ user }: { user: StaffUser }) {
  return <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>;
}

function ActiveBadge({ user }: { user: StaffUser }) {
  return (
    <Badge variant={user.is_active ? "success" : "neutral"}>
      {user.is_active ? "Ativo" : "Inativo"}
    </Badge>
  );
}

export function UsersMobileList({
  users,
  empty,
}: {
  users: StaffUser[];
  empty: EmptyProps;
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
              <ActiveBadge user={user} />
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
  empty: EmptyProps;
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
                <ActiveBadge user={user} />
              </TableCell>
              <TableCell className="text-sm tabular-nums text-foreground">
                {formatDatePtBr(user.created_at)}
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
