import { ChevronRight, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import { Badge } from "@/components/ui/badge";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { RecentBuyer } from "@/lib/records/enrollments/recent-buyers";
import { formatMoneyCents } from "@/lib/records/students/format";
import { cn } from "@/lib/utils";
import type { EnrollmentStatus } from "@/types/database";

const ATTENTION_STATUS: Partial<
  Record<EnrollmentStatus, { label: string; variant: "warning" | "destructive" | "info" }>
> = {
  expired: { label: "Em atraso", variant: "warning" },
  cancelled: { label: "Cancelada", variant: "destructive" },
  pending: { label: "Pendente", variant: "info" },
};

const relativeFormatter = new Intl.RelativeTimeFormat("pt-BR", {
  numeric: "auto",
});

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

function formatRelative(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now();
  const minutes = Math.round(diffMs / 60_000);
  if (Math.abs(minutes) < 60) return relativeFormatter.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeFormatter.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return relativeFormatter.format(days, "day");
  return new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
}

function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

function PurchaseKindBadge({ paidCount }: { paidCount: number }) {
  if (paidCount <= 1) {
    return <Badge variant="success">Nova adesão</Badge>;
  }
  return <Badge variant="secondary">Renovação · {paidCount}ª</Badge>;
}

function BuyerRow({ buyer }: { buyer: RecentBuyer }) {
  const attention = buyer.enrollmentStatus
    ? ATTENTION_STATUS[buyer.enrollmentStatus]
    : undefined;
  const context = [buyer.courseName, buyer.originLabel]
    .filter(Boolean)
    .join(" · ");

  return (
    <li>
      <Link
        href={`/admin/alunos/${buyer.studentId}`}
        className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-elevated/50 focus-visible:bg-surface-elevated/60 focus-visible:outline-none sm:gap-4"
      >
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-sm font-semibold tracking-tight text-success-foreground"
        >
          {initials(buyer.fullName)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate text-sm font-medium text-foreground">
              {buyer.fullName}
            </p>
            <PurchaseKindBadge paidCount={buyer.paidCount} />
            {attention ? (
              <Badge variant={attention.variant}>{attention.label}</Badge>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {context || buyer.email}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold tabular-nums tracking-tight text-foreground">
            {formatMoneyCents(buyer.amountCents, buyer.currency)}
          </p>
          <p
            className="mt-0.5 text-xs text-muted-foreground"
            title={formatFullDate(buyer.paidAt)}
          >
            {formatRelative(buyer.paidAt)}
          </p>
        </div>

        <ChevronRight
          aria-hidden
          size={ICON_SIZE.sm}
          strokeWidth={ICON_STROKE}
          absoluteStrokeWidth
          className="hidden shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block"
        />
      </Link>
    </li>
  );
}

function PanelHeader() {
  return (
    <div className="flex items-start justify-between gap-3 p-4 pb-2">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <ShoppingBag
            size={ICON_SIZE.md}
            strokeWidth={ICON_STROKE}
            absoluteStrokeWidth
          />
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">
            Últimas compras
          </h3>
          <p className="text-sm text-muted-foreground">
            Alunos mais recentes com pagamento confirmado
          </p>
        </div>
      </div>
      <Link
        href="/admin/alunos"
        className="shrink-0 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
      >
        Ver alunos
      </Link>
    </div>
  );
}

/** Últimos alunos que concluíram pagamento — leitura rápida do que acabou de entrar. */
export function RecentBuyersPanel({
  buyers,
  className,
}: {
  buyers: RecentBuyer[];
  className?: string;
}) {
  return (
    <DataPanel className={cn("overflow-hidden", className)}>
      <PanelHeader />
      {buyers.length === 0 ? (
        <ListEmptyState
          compact
          icon={ShoppingBag}
          title="Nenhuma compra recente"
          message="As vendas pagas da Eduzz aparecem aqui assim que sincronizadas."
        />
      ) : (
        <ul className="divide-y divide-border-subtle/70">
          {buyers.map((buyer) => (
            <BuyerRow key={buyer.saleId} buyer={buyer} />
          ))}
        </ul>
      )}
    </DataPanel>
  );
}
