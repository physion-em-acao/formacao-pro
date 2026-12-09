import { type LucideIcon, Send } from "lucide-react";

import { type ListEmptyAction, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { CampaignStatusBadge } from "@/components/campaigns/campaign-status-badge";
import { ListIconCell } from "@/components/admin/list-icon-cell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Campaign } from "@/lib/campaigns/queries";
import { formatDatePtBr } from "@/lib/records/students/format";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

function campaignHref(campaign: Campaign) {
  return `/admin/campanhas/${campaign.id}`;
}

function DatesCell({ campaign }: { campaign: Campaign }) {
  return (
    <div className="leading-tight">
      <p className="text-sm tabular-nums text-foreground">
        {formatDatePtBr(campaign.created_at)}
      </p>
      {campaign.sent_at ? (
        <p className="text-xs tabular-nums text-muted-foreground">
          Enviada em {formatDatePtBr(campaign.sent_at)}
        </p>
      ) : null}
    </div>
  );
}

export function CampaignsMobileList({
  campaigns,
  empty,
}: {
  campaigns: Campaign[];
  empty: EmptyProps;
}) {
  if (campaigns.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {campaigns.map((campaign) => (
        <ListMobileCard
          key={campaign.id}
          title={campaign.name}
          subtitle={campaign.subject}
          href={campaignHref(campaign)}
          meta={
            <>
              <CampaignStatusBadge status={campaign.status} />
              <span className="text-xs tabular-nums text-muted-foreground">
                Criada em {formatDatePtBr(campaign.created_at)}
              </span>
            </>
          }
        />
      ))}
    </ListMobileList>
  );
}

export function CampaignsTable({
  campaigns,
  empty,
}: {
  campaigns: Campaign[];
  empty: EmptyProps;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Campanha</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Mailchimp ID</TableHead>
          <TableHead>Criada em</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {campaigns.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          campaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              <TableCell>
                <ListIconCell
                  icon={Send}
                  title={campaign.name}
                  subtitle={campaign.subject}
                />
              </TableCell>
              <TableCell>
                <CampaignStatusBadge status={campaign.status} />
              </TableCell>
              <TableCell className="text-sm text-muted-foreground tabular-nums">
                {campaign.mailchimp_campaign_id ?? "—"}
              </TableCell>
              <TableCell>
                <DatesCell campaign={campaign} />
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={campaignHref(campaign)} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
