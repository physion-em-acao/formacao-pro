import { describe, expect, it } from "vitest";

import { formatReportCell, reportFileName } from "./format";
import { listReportMonths, parseReportPeriod } from "./period";

const NOW = new Date("2026-12-16T15:00:00Z");

describe("parseReportPeriod", () => {
  it("usa limites do mês no fuso de São Paulo", () => {
    const period = parseReportPeriod("2026-11", NOW);
    expect(period.key).toBe("2026-11");
    expect(period.label).toBe("Novembro de 2026");
    expect(period.startIso).toBe("2026-11-01T03:00:00.000Z");
    expect(period.endIso).toBe("2026-12-01T03:00:00.000Z");
  });

  it("vira o ano corretamente em dezembro", () => {
    expect(parseReportPeriod("2026-12", NOW).endIso).toBe("2027-01-01T03:00:00.000Z");
  });

  it.each([undefined, "", "2026-13", "abc", "2027-01"])(
    "valor inválido ou futuro (%s) cai no mês atual",
    (value) => {
      expect(parseReportPeriod(value, NOW).key).toBe("2026-12");
    },
  );

  it("considera o mês atual em São Paulo, não em UTC", () => {
    expect(parseReportPeriod(undefined, new Date("2027-01-01T02:00:00Z")).key).toBe("2026-12");
  });
});

describe("listReportMonths", () => {
  it("lista do mês atual até o início comercial", () => {
    expect(listReportMonths(NOW).map((month) => month.key)).toEqual([
      "2026-12",
      "2026-11",
      "2026-10",
      "2026-09",
    ]);
  });
});

describe("formatReportCell", () => {
  it("formata moeda em centavos, data, número e percentual", () => {
    expect(formatReportCell(123456, "money")).toBe("R$\u00a01.234,56");
    expect(formatReportCell("2026-12-05T00:00:00Z", "date")).toBe("05/12/2026");
    expect(formatReportCell(1500, "number")).toBe("1.500");
    expect(formatReportCell(0.255, "percent")).toBe("25,5%");
    expect(formatReportCell(null, "text")).toBe("—");
  });

  it("gera nome de arquivo com e sem mês", () => {
    expect(reportFileName("historico-financeiro", "2026-12", "pdf")).toBe(
      "formacao-pro-historico-financeiro-2026-12.pdf",
    );
    expect(reportFileName("alunos-ativos", null, "xlsx")).toBe("formacao-pro-alunos-ativos.xlsx");
  });
});
