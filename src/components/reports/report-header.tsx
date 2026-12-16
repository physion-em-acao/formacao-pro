import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import Link from "next/link";

import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";

interface ReportHeaderProps {
  title: string;
  description: string;
  /** Ex.: "Novembro de 2026" ou "Situação atual". */
  scope: string;
  generatedAt: string;
  actions: React.ReactNode;
  controls?: React.ReactNode;
}

function MetaChip({ icon: Icon, children }: { icon: typeof Clock; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-elevated/60 px-2.5 py-1 text-xs text-muted-foreground">
      <Icon size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      {children}
    </span>
  );
}

export function ReportHeader({
  title,
  description,
  scope,
  generatedAt,
  actions,
  controls,
}: ReportHeaderProps) {
  return (
    <header className="mb-5 space-y-4 md:mb-6">
      <Link
        href="/admin/relatorios"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        Relatórios
      </Link>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-2">
          <h1 className="text-[1.5rem] leading-tight font-semibold tracking-tight text-foreground md:text-[1.75rem]">
            {title}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
          <div className="flex flex-wrap gap-2 pt-0.5">
            {controls ? null : <MetaChip icon={CalendarDays}>{scope}</MetaChip>}
            <MetaChip icon={Clock}>Gerado em {generatedAt}</MetaChip>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0 [&_[data-slot=button]]:h-10">
          {actions}
        </div>
      </div>

      {controls}
    </header>
  );
}
