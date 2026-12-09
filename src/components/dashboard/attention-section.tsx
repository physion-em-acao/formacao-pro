import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle2, Clock3, Send, Video } from "lucide-react";
import Link from "next/link";

import { DashboardSection } from "@/components/admin/dashboard-section";
import { DataPanel } from "@/components/admin/data-panel";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

type AttentionTone = "warning" | "info";

type AttentionItem = {
  label: string;
  hint: string;
  value: number;
  href: string;
  tone: AttentionTone;
  icon: LucideIcon;
};

const TONE_ICON: Record<AttentionTone, string> = {
  warning: "bg-warning-soft text-warning-foreground",
  info: "bg-info-soft text-info-foreground",
};

export type AttentionCounts = {
  expiredStudents: number;
  pendingStudents: number;
  pendingRecordings: number;
  awaitingCampaigns: number;
};

function buildItems(counts: AttentionCounts): AttentionItem[] {
  return [
    {
      label: "Alunos em atraso",
      hint: "Cobrar renovação",
      value: counts.expiredStudents,
      href: "/admin/alunos?matricula=expired",
      tone: "warning",
      icon: AlertTriangle,
    },
    {
      label: "Matrículas pendentes",
      hint: "Confirmar pagamento",
      value: counts.pendingStudents,
      href: "/admin/alunos?matricula=pending",
      tone: "info",
      icon: Clock3,
    },
    {
      label: "Gravações pendentes",
      hint: "Publicar gravação",
      value: counts.pendingRecordings,
      href: "/admin/lancamentos",
      tone: "warning",
      icon: Video,
    },
    {
      label: "Campanhas aguardando",
      hint: "Revisar e enviar",
      value: counts.awaitingCampaigns,
      href: "/admin/campanhas",
      tone: "warning",
      icon: Send,
    },
  ];
}

function AttentionTile({ item }: { item: AttentionItem }) {
  const idle = item.value === 0;
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn(
        "group flex items-center gap-3 bg-card p-4 transition-colors hover:bg-surface-elevated focus-visible:bg-surface-elevated focus-visible:outline-none",
        idle && "opacity-60 hover:opacity-100",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl",
          idle ? "bg-muted/60 text-muted-foreground" : TONE_ICON[item.tone],
        )}
      >
        <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      </span>
      <div className="min-w-0">
        <p className="flex items-baseline gap-2">
          <span className="text-xl font-semibold tabular-nums tracking-tight text-foreground">
            {item.value}
          </span>
          <span className="truncate text-sm text-foreground">{item.label}</span>
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {idle ? "Nada pendente" : item.hint}
        </p>
      </div>
    </Link>
  );
}

/** Faixa de ação imediata: só o que pede intervenção hoje. */
export function AttentionSection({ counts }: { counts: AttentionCounts }) {
  const items = buildItems(counts);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <DashboardSection
      title="Atenção hoje"
      description={
        total > 0
          ? `${total} ${total === 1 ? "item pede" : "itens pedem"} ação.`
          : "Tudo em dia por aqui."
      }
    >
      <DataPanel className="overflow-hidden">
        {total === 0 ? (
          <div className="flex items-center gap-3 p-4 text-sm text-muted-foreground">
            <CheckCircle2
              aria-hidden
              size={ICON_SIZE.md}
              strokeWidth={ICON_STROKE}
              className="text-success-foreground"
            />
            Nenhuma pendência de alunos, gravações ou campanhas.
          </div>
        ) : (
          <div className="grid gap-px bg-border-subtle/70 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => (
              <AttentionTile key={item.label} item={item} />
            ))}
          </div>
        )}
      </DataPanel>
    </DashboardSection>
  );
}
