import {
  AlertTriangle,
  BadgeDollarSign,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  CircleSlash,
  Clock,
  Gem,
  Hourglass,
  Layers,
  RefreshCcw,
  Repeat,
  Share2,
  Timer,
  TrendingDown,
  UserCheck,
  UserX,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { ReportCategory, ReportDefinition } from "@/lib/reports/types";

const REPORT_ICONS: Record<string, LucideIcon> = {
  "alunos-recorrentes": Repeat,
  "taxa-renovacao": RefreshCcw,
  "churn-mensal": TrendingDown,
  "coortes-entrada": Layers,
  "proximos-vencimentos": CalendarDays,
  inadimplencia: AlertTriangle,
  "ltv-assinantes": Gem,
  "tempo-medio-permanencia": Timer,
  "alunos-ativos": UserCheck,
  "alunos-em-atraso": Clock,
  "alunos-pendentes": Hourglass,
  "alunos-cancelados": UserX,
  "novas-matriculas": CalendarPlus,
  "acessos-a-vencer": CalendarClock,
  cancelamentos: CircleSlash,
  "alunos-por-curso": BookOpen,
  "historico-financeiro": BadgeDollarSign,
  "vendas-por-origem": Share2,
};

type HubReport = Pick<
  ReportDefinition,
  "id" | "title" | "description" | "category" | "permission" | "usesPeriod"
>;

function ReportCard({ report }: { report: HubReport }) {
  const Icon = REPORT_ICONS[report.id] ?? BookOpen;

  return (
    <Link
      href={`/admin/relatorios/${report.id}`}
      className="block h-full rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <Card size="sm" className="h-full transition-colors hover:border-primary/40 hover:bg-card/80">
        <CardHeader className="gap-3">
          <div className="flex items-start justify-between gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            </span>
            <div className="flex flex-wrap justify-end gap-1.5">
              {report.permission === "sales:view" ? (
                <Badge variant="warning">Admin</Badge>
              ) : null}
              <Badge variant="neutral">{report.usesPeriod ? "Mensal" : "Situação atual"}</Badge>
            </div>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-base">{report.title}</CardTitle>
            <CardDescription>{report.description}</CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}

function reportMeta(report: HubReport): string {
  const scope = report.usesPeriod ? "Mensal" : "Situação atual";
  return report.permission === "sales:view" ? `${scope} · Só admin` : scope;
}

/** Mobile: linha compacta dentro de um painel agrupado por categoria. */
function ReportRow({ report }: { report: HubReport }) {
  const Icon = REPORT_ICONS[report.id] ?? BookOpen;

  return (
    <Link
      href={`/admin/relatorios/${report.id}`}
      className="flex min-h-16 items-center gap-3 bg-card px-4 py-3 transition-colors outline-none active:bg-surface-hover/60 focus-visible:bg-surface-hover/60"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.9375rem] font-medium text-foreground">
          {report.title}
        </span>
        <span className="block truncate text-xs text-muted-foreground">{report.description}</span>
        <span className="mt-0.5 block text-[0.6875rem] text-primary/90">{reportMeta(report)}</span>
      </span>
      <ChevronRight
        size={ICON_SIZE.sm}
        strokeWidth={ICON_STROKE}
        absoluteStrokeWidth
        className="shrink-0 text-muted-foreground"
      />
    </Link>
  );
}

export function ReportsHub({
  groups,
}: {
  groups: Array<{ category: ReportCategory; label: string; reports: HubReport[] }>;
}) {
  return (
    <div className="space-y-6 md:space-y-8">
      {groups.map((group) => (
        <section key={group.category} className="space-y-2.5 md:space-y-3">
          <h2 className="px-1 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase md:px-0">
            {group.label}
          </h2>
          <div className="flex flex-col divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle shadow-panel md:hidden">
            {group.reports.map((report) => (
              <ReportRow key={report.id} report={report} />
            ))}
          </div>
          <div className="hidden grid-cols-2 gap-3 md:grid xl:grid-cols-3">
            {group.reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
