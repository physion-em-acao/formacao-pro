import { CalendarDays, type LucideIcon } from "lucide-react";

import { type ListEmptyAction, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { ListIconCell } from "@/components/admin/list-icon-cell";
import {
  describeDaysUntilLive,
  formatInTimezone,
  RELEASE_STATUS_TONE,
} from "@/components/releases/release-format";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { MonthlyReleaseListItem } from "@/lib/releases/queries";
import { RELEASE_STATUS_LABELS } from "@/lib/releases/schemas";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

function ReleaseStatusBadge({ release }: { release: MonthlyReleaseListItem }) {
  return (
    <Badge variant={RELEASE_STATUS_TONE[release.status]}>
      {RELEASE_STATUS_LABELS[release.status]}
    </Badge>
  );
}

function liveCountdown(release: MonthlyReleaseListItem): string | null {
  if (release.status === "canceled") return null;
  const label = describeDaysUntilLive(release.live_at);
  return label === "Realizada" ? "realizada" : `em ${label}`;
}

function LiveCell({ release }: { release: MonthlyReleaseListItem }) {
  const countdown = liveCountdown(release);
  return (
    <div className="leading-tight">
      <p className="text-sm tabular-nums text-foreground">
        {formatInTimezone(release.live_at, release.timezone)}
      </p>
      {countdown ? (
        <p className="text-xs text-muted-foreground">{countdown}</p>
      ) : null}
    </div>
  );
}

export function ReleasesMobileList({
  releases,
  empty,
}: {
  releases: MonthlyReleaseListItem[];
  empty: EmptyProps;
}) {
  if (releases.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {releases.map((release) => (
        <ListMobileCard
          key={release.id}
          title={release.title}
          subtitle={release.course?.name ?? "—"}
          href={`/admin/lancamentos/${release.id}`}
          meta={
            <>
              <ReleaseStatusBadge release={release} />
              <span className="text-xs tabular-nums text-muted-foreground">
                {formatInTimezone(release.live_at, release.timezone)}
              </span>
            </>
          }
        />
      ))}
    </ListMobileList>
  );
}

export function ReleasesTable({
  releases,
  empty,
}: {
  releases: MonthlyReleaseListItem[];
  empty: EmptyProps;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Lançamento</TableHead>
          <TableHead>Live</TableHead>
          <TableHead>Status</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {releases.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          releases.map((release) => (
            <TableRow key={release.id}>
              <TableCell>
                <ListIconCell
                  icon={CalendarDays}
                  title={release.title}
                  subtitle={release.course?.name ?? "—"}
                />
              </TableCell>
              <TableCell>
                <LiveCell release={release} />
              </TableCell>
              <TableCell>
                <ReleaseStatusBadge release={release} />
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={`/admin/lancamentos/${release.id}`} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
