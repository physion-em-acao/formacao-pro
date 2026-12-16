import type { ReportCell, ReportColumnType } from "./types";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const integer = new Intl.NumberFormat("pt-BR");
const decimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});
// Datas da Eduzz são exibidas em UTC no restante do painel.
const date = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });
const dateTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  dateStyle: "short",
  timeStyle: "short",
});

/** Valor exibido na tela e no PDF. Moeda em centavos; percentual entre 0 e 1. */
export function formatReportCell(value: ReportCell, type: ReportColumnType): string {
  if (value == null || value === "") return "—";

  switch (type) {
    case "money":
      return money.format(Number(value) / 100);
    case "number":
      return integer.format(Number(value));
    case "decimal":
      return decimal.format(Number(value));
    case "percent":
      return percent.format(Number(value));
    case "date": {
      const parsed = new Date(String(value));
      return Number.isNaN(parsed.getTime()) ? String(value) : date.format(parsed);
    }
    default:
      return String(value);
  }
}

export function formatGeneratedAt(value: Date): string {
  return dateTime.format(value);
}

/** Nome do arquivo exportado, ex.: formacao-pro-alunos-ativos-2026-12.pdf */
export function reportFileName(reportId: string, periodKey: string | null, ext: string): string {
  return ["formacao-pro", reportId, periodKey].filter(Boolean).join("-") + `.${ext}`;
}
