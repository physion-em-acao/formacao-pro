import "server-only";

import {
  Document,
  Page,
  Path,
  renderToBuffer,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";

import { formatGeneratedAt, formatReportCell } from "../format";
import type { ReportColumn, ReportResult, ReportRow } from "../types";

import { EXPORT_BOLT_PATH, EXPORT_BRAND_NAME, EXPORT_COLORS as C } from "./brand";

const NUMERIC = new Set<ReportColumn["type"]>(["money", "number", "decimal", "percent"]);

const styles = StyleSheet.create({
  page: {
    paddingTop: 92,
    paddingBottom: 44,
    paddingHorizontal: 28,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.text,
    backgroundColor: C.surface,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 68,
    backgroundColor: C.ink,
    borderBottomWidth: 2,
    borderBottomColor: C.gold,
    paddingHorizontal: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  mark: {
    width: 26,
    height: 26,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: C.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: { color: "#FFFFFF", fontSize: 12, fontFamily: "Helvetica-Bold" },
  brandTag: { color: C.gold, fontSize: 7, letterSpacing: 1.2, marginTop: 2 },
  headerRight: { alignItems: "flex-end" },
  title: { color: "#FFFFFF", fontSize: 13, fontFamily: "Helvetica-Bold" },
  subtitle: { color: "#B5B5BA", fontSize: 8, marginTop: 3 },
  description: { color: C.textSecondary, fontSize: 8.5, marginBottom: 12 },
  summary: { flexDirection: "row", gap: 8, marginBottom: 14 },
  card: {
    flexGrow: 1,
    flexBasis: 0,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 3,
    borderLeftColor: C.gold,
    borderRadius: 4,
    backgroundColor: C.surfaceElevated,
    paddingVertical: 7,
    paddingHorizontal: 9,
  },
  cardLabel: { color: C.textTertiary, fontSize: 6.5, letterSpacing: 0.8, textTransform: "uppercase" },
  cardValue: { fontSize: 12, fontFamily: "Helvetica-Bold", marginTop: 4 },
  breakdown: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 4,
    padding: 9,
    marginBottom: 14,
  },
  breakdownRow: { flexDirection: "row", alignItems: "center", marginTop: 5 },
  breakdownLabel: { width: 90 },
  breakdownTrack: { flexGrow: 1, height: 5, borderRadius: 3, backgroundColor: C.surfaceElevated },
  breakdownBar: { height: 5, borderRadius: 3, backgroundColor: C.gold },
  breakdownValue: { width: 60, textAlign: "right", color: C.textSecondary },
  tableHead: {
    flexDirection: "row",
    backgroundColor: C.ink,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  headCell: {
    color: C.gold,
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    paddingVertical: 6,
    paddingHorizontal: 5,
  },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: C.border },
  rowAlt: { backgroundColor: C.surfaceElevated },
  totalRow: {
    flexDirection: "row",
    borderTopWidth: 1.5,
    borderTopColor: C.gold,
    backgroundColor: C.goldSoft,
  },
  cell: { paddingVertical: 4.5, paddingHorizontal: 5 },
  bold: { fontFamily: "Helvetica-Bold" },
  empty: { color: C.textTertiary, textAlign: "center", paddingVertical: 24 },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 28,
    right: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    color: C.textTertiary,
    fontSize: 7,
    borderTopWidth: 0.5,
    borderTopColor: C.border,
    paddingTop: 6,
  },
});

function columnWidths(columns: ReportColumn[]): string[] {
  const total = columns.reduce((sum, column) => sum + (column.width ?? 1), 0);
  return columns.map((column) => `${((column.width ?? 1) / total) * 100}%`);
}

function TableRow({
  row,
  columns,
  widths,
  variant,
}: {
  row: ReportRow;
  columns: ReportColumn[];
  widths: string[];
  variant: "normal" | "alt" | "total";
}) {
  const rowStyle =
    variant === "total" ? styles.totalRow : variant === "alt" ? [styles.row, styles.rowAlt] : styles.row;

  return (
    <View style={rowStyle} wrap={false}>
      {columns.map((column, index) => {
        const value = row[column.key] ?? null;
        const text = variant === "total" && value == null ? "" : formatReportCell(value, column.type);
        return (
          <Text
            key={column.key}
            style={[
              styles.cell,
              { width: widths[index], textAlign: NUMERIC.has(column.type) ? "right" : "left" },
              ...(variant === "total" || index === 0 ? [styles.bold] : []),
            ]}
          >
            {text}
          </Text>
        );
      })}
    </View>
  );
}

function BreakdownSection({ breakdown }: { breakdown: NonNullable<ReportResult["data"]["breakdown"]> }) {
  const total = breakdown.items.reduce((sum, item) => sum + item.value, 0);
  const max = Math.max(1, ...breakdown.items.map((item) => item.value));

  return (
    <View style={styles.breakdown} wrap={false}>
      <Text style={styles.cardLabel}>{breakdown.title}</Text>
      {breakdown.items.map((item) => (
        <View key={item.label} style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>{item.label}</Text>
          <View style={styles.breakdownTrack}>
            <View style={[styles.breakdownBar, { width: `${(item.value / max) * 100}%` }]} />
          </View>
          <Text style={styles.breakdownValue}>
            {item.value}
            {total ? ` · ${Math.round((item.value / total) * 100)}%` : ""}
          </Text>
        </View>
      ))}
    </View>
  );
}

function ReportPdf({ result }: { result: ReportResult }) {
  const { definition, data, period, generatedAt } = result;
  const widths = columnWidths(definition.columns);
  const landscape = definition.columns.length > 5;
  const subtitle = definition.usesPeriod ? period.label : "Situação atual";

  return (
    <Document title={`${EXPORT_BRAND_NAME} — ${definition.title}`} author={EXPORT_BRAND_NAME}>
      <Page size="A4" orientation={landscape ? "landscape" : "portrait"} style={styles.page}>
        <View style={styles.header} fixed>
          <View style={styles.brand}>
            <View style={styles.mark}>
              <Svg viewBox="0 0 24 24" width={16} height={16}>
                <Path d={EXPORT_BOLT_PATH} fill={C.gold} />
              </Svg>
            </View>
            <View>
              <Text style={styles.brandName}>{EXPORT_BRAND_NAME}</Text>
              <Text style={styles.brandTag}>RELATÓRIO</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.title}>{definition.title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>

        <Text style={styles.description}>{definition.description}</Text>

        {data.summary.length > 0 ? (
          <View style={styles.summary}>
            {data.summary.map((item) => (
              <View key={item.label} style={styles.card}>
                <Text style={styles.cardLabel}>{item.label}</Text>
                <Text style={styles.cardValue}>{formatReportCell(item.value, item.type)}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.breakdown ? <BreakdownSection breakdown={data.breakdown} /> : null}

        <View style={styles.tableHead} fixed>
          {definition.columns.map((column, index) => (
            <Text
              key={column.key}
              style={[
                styles.headCell,
                { width: widths[index], textAlign: NUMERIC.has(column.type) ? "right" : "left" },
              ]}
            >
              {column.label}
            </Text>
          ))}
        </View>

        {data.rows.length === 0 ? (
          <Text style={styles.empty}>Nenhum registro encontrado para este relatório.</Text>
        ) : (
          data.rows.map((row, index) => (
            <TableRow
              key={index}
              row={row}
              columns={definition.columns}
              widths={widths}
              variant={index % 2 ? "alt" : "normal"}
            />
          ))
        )}
        {data.totals ? (
          <TableRow row={data.totals} columns={definition.columns} widths={widths} variant="total" />
        ) : null}

        <View style={styles.footer} fixed>
          <Text>
            {EXPORT_BRAND_NAME} · Gerado em {formatGeneratedAt(generatedAt)}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export function renderReportPdf(result: ReportResult): Promise<Buffer> {
  return renderToBuffer(<ReportPdf result={result} />);
}
