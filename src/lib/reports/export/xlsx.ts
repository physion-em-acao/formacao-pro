import "server-only";

import ExcelJS from "exceljs";

import { formatGeneratedAt, formatReportCell } from "../format";
import type { ReportCell, ReportColumn, ReportResult, ReportRow } from "../types";

import { EXPORT_BRAND_NAME, EXPORT_COLORS } from "./brand";

const argb = (hex: string) => `FF${hex.replace("#", "").toUpperCase()}`;
const INK = argb(EXPORT_COLORS.ink);
const GOLD = argb(EXPORT_COLORS.gold);
const GOLD_SOFT = argb(EXPORT_COLORS.goldSoft);
const ZEBRA = argb(EXPORT_COLORS.surfaceElevated);
const BORDER = argb(EXPORT_COLORS.border);
const MUTED = argb(EXPORT_COLORS.textSecondary);

const NUM_FMT: Partial<Record<ReportColumn["type"], string>> = {
  money: '"R$" #,##0.00',
  number: "#,##0",
  decimal: "#,##0.0",
  percent: "0.0%",
  date: "dd/mm/yyyy",
};

const solid = (color: string): ExcelJS.Fill => ({
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: color },
});

/** Converte para o tipo nativo do Excel (número/data), mantendo a célula filtrável. */
function toExcelValue(value: ReportCell, type: ReportColumn["type"]): ExcelJS.CellValue {
  if (value == null || value === "") return null;
  if (type === "money") return Number(value) / 100;
  if (type === "number" || type === "decimal" || type === "percent") return Number(value);
  if (type === "date") {
    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? String(value) : parsed;
  }
  return String(value);
}

function writeBrandHeader(sheet: ExcelJS.Worksheet, result: ReportResult, lastCol: number) {
  const { definition, period, generatedAt } = result;
  const subtitle = definition.usesPeriod ? period.label : "Situação atual";

  sheet.mergeCells(1, 1, 1, lastCol);
  const title = sheet.getCell(1, 1);
  title.value = `${EXPORT_BRAND_NAME} — ${definition.title}`;
  title.font = { bold: true, size: 15, color: { argb: GOLD } };
  title.fill = solid(INK);
  title.alignment = { vertical: "middle" };
  sheet.getRow(1).height = 30;

  sheet.mergeCells(2, 1, 2, lastCol);
  const meta = sheet.getCell(2, 1);
  meta.value = `${subtitle} · ${definition.description} · Gerado em ${formatGeneratedAt(generatedAt)}`;
  meta.font = { size: 9, color: { argb: "FFB5B5BA" } };
  meta.fill = solid(INK);
  meta.border = { bottom: { style: "medium", color: { argb: GOLD } } };
  sheet.getRow(2).height = 18;
}

function writeSummary(sheet: ExcelJS.Worksheet, result: ReportResult, startRow: number): number {
  let rowIndex = startRow;
  for (const item of result.data.summary) {
    const row = sheet.getRow(rowIndex++);
    row.getCell(1).value = item.label;
    row.getCell(1).font = { size: 9, color: { argb: MUTED } };
    row.getCell(2).value = formatReportCell(item.value, item.type);
    row.getCell(2).font = { bold: true };
  }

  const breakdown = result.data.breakdown;
  if (!breakdown) return rowIndex;

  rowIndex += 1;
  const title = sheet.getRow(rowIndex++).getCell(1);
  title.value = breakdown.title;
  title.font = { bold: true, color: { argb: GOLD } };
  for (const item of breakdown.items) {
    const row = sheet.getRow(rowIndex++);
    row.getCell(1).value = item.label;
    row.getCell(1).font = { size: 9, color: { argb: MUTED } };
    row.getCell(2).value = item.value;
    row.getCell(2).font = { bold: true };
  }
  return rowIndex;
}

function styleDataRow(row: ExcelJS.Row, columns: ReportColumn[], fill?: string) {
  columns.forEach((column, index) => {
    const cell = row.getCell(index + 1);
    if (NUM_FMT[column.type]) cell.numFmt = NUM_FMT[column.type]!;
    cell.border = { bottom: { style: "thin", color: { argb: BORDER } } };
    if (fill) cell.fill = solid(fill);
    if (column.type !== "text") cell.alignment = { horizontal: "right" };
  });
}

function writeRow(sheet: ExcelJS.Worksheet, columns: ReportColumn[], data: ReportRow): ExcelJS.Row {
  return sheet.addRow(columns.map((column) => toExcelValue(data[column.key] ?? null, column.type)));
}

export async function renderReportXlsx(result: ReportResult): Promise<Buffer> {
  const { definition, data } = result;
  const columns = definition.columns;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = EXPORT_BRAND_NAME;
  workbook.created = result.generatedAt;

  const sheet = workbook.addWorksheet(definition.title.slice(0, 31), {
    properties: { tabColor: { argb: GOLD } },
  });
  sheet.columns = columns.map((column) => ({ width: Math.round((column.width ?? 1) * 14) }));

  writeBrandHeader(sheet, result, columns.length);
  const headerRowIndex = writeSummary(sheet, result, 4) + 1;

  const header = sheet.getRow(headerRowIndex);
  columns.forEach((column, index) => {
    const cell = header.getCell(index + 1);
    cell.value = column.label;
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = solid(INK);
    cell.border = { bottom: { style: "medium", color: { argb: GOLD } } };
    cell.alignment = { vertical: "middle", horizontal: column.type === "text" ? "left" : "right" };
  });
  header.height = 22;

  data.rows.forEach((row, index) => {
    styleDataRow(writeRow(sheet, columns, row), columns, index % 2 ? ZEBRA : undefined);
  });

  if (data.totals) {
    const totals = writeRow(sheet, columns, data.totals);
    styleDataRow(totals, columns, GOLD_SOFT);
    totals.font = { bold: true };
    totals.eachCell((cell) => {
      cell.border = { top: { style: "medium", color: { argb: GOLD } } };
    });
  }

  const lastDataRow = headerRowIndex + data.rows.length;
  sheet.autoFilter = {
    from: { row: headerRowIndex, column: 1 },
    to: { row: Math.max(lastDataRow, headerRowIndex), column: columns.length },
  };
  sheet.views = [{ state: "frozen", ySplit: headerRowIndex }];

  return Buffer.from(await workbook.xlsx.writeBuffer());
}
