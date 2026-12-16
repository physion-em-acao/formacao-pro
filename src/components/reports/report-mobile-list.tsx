import { toTelHref } from "@/lib/records/students/format";
import { formatReportCell } from "@/lib/reports/format";
import type { ReportColumn, ReportData, ReportRow } from "@/lib/reports/types";
import { cn } from "@/lib/utils";

import { ReportStatusBadge } from "./report-status-badge";

/** Colunas com papel fixo no cartão: título (1ª), subtítulo (e-mail) e badge (status). */
const SUBTITLE_KEY = "email";
const BADGE_KEY = "status";
const PHONE_KEY = "telefone";

function splitColumns(columns: ReportColumn[]) {
  const [title, ...rest] = columns;
  return {
    title,
    subtitle: rest.find((column) => column.key === SUBTITLE_KEY),
    badge: rest.find((column) => column.key === BADGE_KEY),
    details: rest.filter((column) => column.key !== SUBTITLE_KEY && column.key !== BADGE_KEY),
  };
}

const LINK_CLASS = "underline-offset-2 hover:text-primary hover:underline";

function DetailValue({ column, value }: { column: ReportColumn; value: ReportRow[string] }) {
  const text = formatReportCell(value ?? null, column.type);
  const tel = column.key === PHONE_KEY && typeof value === "string" ? toTelHref(value) : null;
  return tel ? <a href={tel} className={LINK_CLASS}>{text}</a> : <>{text}</>;
}

function DetailGrid({ row, columns }: { row: ReportRow; columns: ReportColumn[] }) {
  if (columns.length === 0) return null;

  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-border-subtle/60 pt-3">
      {columns.map((column) => (
        <div key={column.key} className="min-w-0">
          <dt className="text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
            {column.label}
          </dt>
          <dd className="mt-0.5 truncate text-sm text-foreground tabular-nums">
            <DetailValue column={column} value={row[column.key]} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ReportCard({
  row,
  columns,
  isTotal = false,
}: {
  row: ReportRow;
  columns: ReturnType<typeof splitColumns>;
  isTotal?: boolean;
}) {
  const status = columns.badge ? row[columns.badge.key] : null;
  const subtitle = columns.subtitle ? row[columns.subtitle.key] : null;

  return (
    <article
      className={cn(
        "rounded-2xl border px-4 py-3.5 [contain-intrinsic-size:auto_9rem] [content-visibility:auto]",
        isTotal
          ? "border-border-gold/45 bg-primary-soft/40"
          : "border-border-subtle/70 bg-surface-elevated/50",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[0.9375rem] font-medium tracking-tight text-foreground">
            {formatReportCell(row[columns.title.key] ?? null, columns.title.type)}
          </h3>
          {subtitle ? (
            <a
              href={`mailto:${subtitle}`}
              className={cn("block truncate text-sm text-muted-foreground", LINK_CLASS)}
            >
              {String(subtitle)}
            </a>
          ) : null}
        </div>
        {typeof status === "string" ? <ReportStatusBadge label={status} /> : null}
      </div>
      <DetailGrid row={row} columns={columns.details.filter((column) => !isTotal || row[column.key] != null)} />
    </article>
  );
}

export function ReportMobileList({ columns, data }: { columns: ReportColumn[]; data: ReportData }) {
  const roles = splitColumns(columns);

  return (
    <section className="space-y-2.5 md:hidden">
      <p className="px-1 text-xs text-muted-foreground">
        {data.rows.length} {data.rows.length === 1 ? "registro" : "registros"}
      </p>
      {data.rows.map((row, index) => (
        <ReportCard key={index} row={row} columns={roles} />
      ))}
      {data.totals ? <ReportCard row={data.totals} columns={roles} isTotal /> : null}
    </section>
  );
}
