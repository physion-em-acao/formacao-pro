import { StatusShortcuts } from "@/components/admin/status-shortcuts";
import type {
  CampaignStatus,
  CampaignStatusCounts,
} from "@/lib/campaigns/queries";
import {
  CAMPAIGN_STATUS_BADGE_VARIANTS,
  CAMPAIGN_STATUS_LABELS,
} from "@/lib/campaigns/schemas";

const DOT_BY_VARIANT = {
  neutral: "bg-muted-foreground/60",
  info: "bg-info",
  warning: "bg-warning",
  success: "bg-success",
  destructive: "bg-destructive",
} as const;

const STATUSES = Object.keys(CAMPAIGN_STATUS_LABELS) as CampaignStatus[];

/** Atalhos por status na lista de campanhas. */
export function CampaignStatusShortcuts({
  counts,
  active,
  keep,
}: {
  counts: CampaignStatusCounts;
  active?: CampaignStatus;
  keep: Record<string, string | undefined>;
}) {
  return (
    <StatusShortcuts
      pathname="/admin/campanhas"
      active={active}
      keep={keep}
      items={[
        { value: null, label: "Todas", dot: "bg-muted-foreground/60" },
        ...STATUSES.map((status) => ({
          value: status,
          label: CAMPAIGN_STATUS_LABELS[status],
          dot: DOT_BY_VARIANT[CAMPAIGN_STATUS_BADGE_VARIANTS[status]],
          count: counts[status],
        })),
      ]}
    />
  );
}
