import { Megaphone } from "lucide-react";

import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import {
  formatInTimezone,
  isCommunicationOverdue,
} from "@/components/releases/release-format";
import { Badge } from "@/components/ui/badge";
import type { ReleaseCommunication } from "@/lib/releases/queries";
import {
  COMMUNICATION_STATUS_LABELS,
  COMMUNICATION_TYPE_LABELS,
} from "@/lib/releases/schemas";
import { cn } from "@/lib/utils";

type CommunicationTone = "success" | "warning" | "info" | "destructive" | "neutral";

const STATUS_TONE: Record<ReleaseCommunication["status"], CommunicationTone> = {
  planned: "neutral",
  draft_created: "info",
  awaiting_approval: "warning",
  sent: "success",
  canceled: "neutral",
  error: "destructive",
  needs_admin_decision: "warning",
};

const DOT_TONE: Record<CommunicationTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-info",
  destructive: "bg-destructive",
  neutral: "bg-muted-foreground/40",
};

function CommunicationItem({
  item,
  timezone,
  isLast,
}: {
  item: ReleaseCommunication;
  timezone: string;
  isLast: boolean;
}) {
  const overdue = isCommunicationOverdue(item);
  const tone = overdue ? "destructive" : (STATUS_TONE[item.status] ?? "neutral");

  return (
    <li className="relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-4 pb-6 last:pb-0">
      {!isLast ? (
        <span
          aria-hidden
          className="absolute top-5 bottom-0 left-[0.4375rem] w-px bg-border-subtle"
        />
      ) : null}
      <span
        aria-hidden
        className={cn("relative mt-1.5 size-3.5 rounded-full ring-4 ring-card", DOT_TONE[tone])}
      />

      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold tracking-tight text-foreground">
              {COMMUNICATION_TYPE_LABELS[item.communication_type]}
            </p>
            <Badge variant={STATUS_TONE[item.status] ?? "neutral"}>
              {COMMUNICATION_STATUS_LABELS[item.status]}
            </Badge>
            {overdue ? <Badge variant="destructive">Atrasada</Badge> : null}
          </div>
          {item.scheduled_at ? (
            <p className={cn("text-sm tabular-nums", overdue ? "text-destructive" : "text-foreground")}>
              <span className="text-muted-foreground">Agendada para </span>
              {formatInTimezone(item.scheduled_at, timezone)}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Sem data agendada</p>
          )}
        </div>
        {item.sent_at ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            Enviada em {formatInTimezone(item.sent_at, timezone)}
          </p>
        ) : null}
        {item.error_message ? (
          <p className="text-xs text-destructive">{item.error_message}</p>
        ) : null}
      </div>
    </li>
  );
}

export function ReleaseCommunicationsPanel({
  communications,
  timezone,
}: {
  communications: ReleaseCommunication[];
  timezone: string;
}) {
  return (
    <DataPanel title="Comunicações" description="Calendário de envios, do primeiro ao último.">
      {communications.length === 0 ? (
        <ListEmptyState
          compact
          icon={Megaphone}
          title="Nenhuma comunicação planejada"
          message="Defina as regras de antecedência para gerar o calendário deste lançamento."
          action={{ href: "/admin/configuracoes", label: "Ver regras de comunicação" }}
        />
      ) : (
        <ol className="px-4 py-5 sm:px-5">
          {communications.map((item, index) => (
            <CommunicationItem
              key={item.id}
              item={item}
              timezone={timezone}
              isLast={index === communications.length - 1}
            />
          ))}
        </ol>
      )}
    </DataPanel>
  );
}
