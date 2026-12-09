import { StatusShortcuts } from "@/components/admin/status-shortcuts";
import { RELEASE_STATUS_TONE } from "@/components/releases/release-format";
import type {
  MonthlyReleaseStatus,
  ReleaseStatusCounts,
} from "@/lib/releases/queries";
import { RELEASE_STATUS_LABELS } from "@/lib/releases/schemas";

const TONE_DOT: Record<(typeof RELEASE_STATUS_TONE)[MonthlyReleaseStatus], string> = {
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-info",
  neutral: "bg-muted-foreground/60",
};

const STATUSES = Object.keys(RELEASE_STATUS_LABELS) as MonthlyReleaseStatus[];

/** Atalhos por status na lista de lançamentos. */
export function ReleaseStatusShortcuts({
  counts,
  active,
  keep,
}: {
  counts: ReleaseStatusCounts;
  active?: MonthlyReleaseStatus;
  keep: Record<string, string | undefined>;
}) {
  return (
    <StatusShortcuts
      pathname="/admin/lancamentos"
      active={active}
      keep={keep}
      items={[
        { value: null, label: "Todos", dot: "bg-muted-foreground/60" },
        ...STATUSES.map((status) => ({
          value: status,
          label: RELEASE_STATUS_LABELS[status],
          dot: TONE_DOT[RELEASE_STATUS_TONE[status]],
          count: counts[status],
        })),
      ]}
    />
  );
}
