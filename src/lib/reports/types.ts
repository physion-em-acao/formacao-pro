import type { Permission } from "@/lib/auth/permissions";

import type { ReportPeriod } from "./period";

export type ReportCategory = "recorrencia" | "alunos" | "matriculas" | "financeiro";

export type ReportColumnType = "text" | "date" | "money" | "number" | "decimal" | "percent";

export interface ReportColumn {
  key: string;
  label: string;
  type: ReportColumnType;
  /** Peso relativo da largura no PDF/Excel (padrão 1). */
  width?: number;
}

export type ReportCell = string | number | null;
export type ReportRow = Record<string, ReportCell>;

export interface ReportSummaryItem {
  label: string;
  value: number;
  type: Extract<ReportColumnType, "number" | "decimal" | "money" | "percent">;
}

/** Distribuição em faixas (ex.: alunos por recorrência), exibida em barras. */
export interface ReportBreakdown {
  title: string;
  items: Array<{ label: string; value: number }>;
}

export interface ReportData {
  rows: ReportRow[];
  summary: ReportSummaryItem[];
  breakdown?: ReportBreakdown;
  /** Linha de totais exibida ao fim da tabela/planilha. */
  totals?: ReportRow;
}

export interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  permission: Permission;
  /** Relatórios mensais mostram o seletor de mês; os demais são retrato do momento. */
  usesPeriod: boolean;
  columns: ReportColumn[];
  load: (period: ReportPeriod) => Promise<ReportData>;
}

/** Resultado pronto para renderizar (tela, PDF ou Excel). */
export interface ReportResult {
  definition: Omit<ReportDefinition, "load">;
  period: ReportPeriod;
  generatedAt: Date;
  data: ReportData;
}
