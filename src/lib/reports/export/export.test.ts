import { describe, expect, it } from "vitest";

import { parseReportPeriod } from "../period";
import type { ReportResult } from "../types";

import { renderReportPdf } from "./pdf";
import { renderReportXlsx } from "./xlsx";

const result: ReportResult = {
  definition: {
    id: "historico-financeiro",
    title: "Histórico financeiro",
    description: "Vendas do mês.",
    category: "financeiro",
    permission: "sales:view",
    usesPeriod: true,
    columns: [
      { key: "data", label: "Data", type: "date" },
      { key: "aluno", label: "Aluno", type: "text", width: 2 },
      { key: "valor", label: "Valor", type: "money" },
    ],
  },
  period: parseReportPeriod("2026-11", new Date("2026-12-16T15:00:00Z")),
  generatedAt: new Date("2026-12-16T15:00:00Z"),
  data: {
    rows: [
      { data: "2026-11-03T12:00:00Z", aluno: "Maria Conceição", valor: 49700 },
      { data: "2026-11-10T12:00:00Z", aluno: "João Ávila", valor: 99700 },
    ],
    summary: [{ label: "Recebido", value: 149400, type: "money" }],
    breakdown: { title: "Por faixa", items: [{ label: "1ª", value: 2 }] },
    totals: { data: "Total recebido", valor: 149400 },
  },
};

describe("exportação de relatórios", () => {
  it("gera um PDF válido", async () => {
    const pdf = await renderReportPdf(result);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  }, 20_000);

  it("gera um .xlsx válido com valores nativos", async () => {
    const xlsx = await renderReportXlsx(result);
    expect(xlsx.subarray(0, 2).toString()).toBe("PK");

    const ExcelJS = (await import("exceljs")).default;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(xlsx as unknown as ArrayBuffer);
    const sheet = workbook.worksheets[0];
    const values = sheet.getColumn(3).values.filter((value) => typeof value === "number");
    expect(sheet.getColumn(1).values).toContain("Por faixa");
    expect(values).toEqual([497, 997, 1494]);
  });
});
