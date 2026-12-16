import { FileBarChart } from "lucide-react";

import { ListEmptyState } from "@/components/admin/list-empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatReportCell } from "@/lib/reports/format";
import type { ReportColumn, ReportData, ReportRow } from "@/lib/reports/types";
import { cn } from "@/lib/utils";

import { ReportMobileList } from "./report-mobile-list";
import { ReportStatusBadge } from "./report-status-badge";

const NUMERIC = new Set<ReportColumn["type"]>(["money", "number", "decimal", "percent"]);

function cellClass(column: ReportColumn) {
  return NUMERIC.has(column.type) ? "text-right tabular-nums" : undefined;
}

function CellContent({ column, value, isTotal }: { column: ReportColumn; value: ReportRow[string]; isTotal: boolean }) {
  if (isTotal && value == null) return null;
  if (column.key === "status" && typeof value === "string") return <ReportStatusBadge label={value} />;
  return <>{formatReportCell(value ?? null, column.type)}</>;
}

function ReportTableRow({
  row,
  columns,
  isTotal = false,
}: {
  row: ReportRow;
  columns: ReportColumn[];
  isTotal?: boolean;
}) {
  return (
    <TableRow className={cn(isTotal && "border-t-2 border-border-gold/40 bg-primary-soft/30 font-semibold")}>
      {columns.map((column, index) => (
        <TableCell
          key={column.key}
          className={cn(cellClass(column), index === 0 && "font-medium text-foreground")}
        >
          <CellContent column={column} value={row[column.key]} isTotal={isTotal} />
        </TableCell>
      ))}
    </TableRow>
  );
}

function ReportDesktopTable({ columns, data }: { columns: ReportColumn[]; data: ReportData }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-panel md:block">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key} className={cellClass(column)}>
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((row, index) => (
            <ReportTableRow key={index} row={row} columns={columns} />
          ))}
          {data.totals ? <ReportTableRow row={data.totals} columns={columns} isTotal /> : null}
        </TableBody>
      </Table>
    </div>
  );
}

/** Tabela no desktop; cartões no mobile. */
export function ReportTable({ columns, data }: { columns: ReportColumn[]; data: ReportData }) {
  if (data.rows.length === 0) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-card p-4 shadow-panel">
        <ListEmptyState
          icon={FileBarChart}
          title="Nada por aqui"
          message="Nenhum registro encontrado para este relatório."
          compact
        />
      </div>
    );
  }

  return (
    <>
      <ReportMobileList columns={columns} data={data} />
      <ReportDesktopTable columns={columns} data={data} />
    </>
  );
}
