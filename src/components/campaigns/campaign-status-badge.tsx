import { Badge } from "@/components/ui/badge";
import type { CampaignStatus } from "@/lib/campaigns/queries";
import {
  CAMPAIGN_STATUS_BADGE_VARIANTS,
  CAMPAIGN_STATUS_LABELS,
} from "@/lib/campaigns/schemas";

export function CampaignStatusBadge({ status }: { status: CampaignStatus }) {
  return (
    <Badge variant={CAMPAIGN_STATUS_BADGE_VARIANTS[status]}>
      {CAMPAIGN_STATUS_LABELS[status]}
    </Badge>
  );
}
