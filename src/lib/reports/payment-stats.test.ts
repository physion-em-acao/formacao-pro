import { describe, expect, it } from "vitest";

import { daysUntil, estimateNextDue, summarizePayments } from "./payment-stats";

const NOW = Date.parse("2026-12-16T12:00:00Z");

const paid = (paidAt: string, dueAt: string, amount = 4990) => ({
  status: "paid",
  paid_at: paidAt,
  due_at: dueAt,
  amount_cents: amount,
});

describe("summarizePayments", () => {
  const rows = [
    paid("2026-09-10T12:00:00Z", "2026-09-10T00:00:00Z"),
    paid("2026-10-15T12:00:00Z", "2026-10-10T00:00:00Z"),
    paid("2026-11-09T12:00:00Z", "2026-11-10T00:00:00Z"),
    { status: "cancelled", paid_at: "2026-08-01T00:00:00Z", due_at: "2026-08-01T00:00:00Z" },
    { status: "pending", paid_at: "2026-12-05T00:00:00Z", due_at: "2026-12-20T00:00:00Z" },
  ];

  it("conta só faturas pagas (a Eduzz preenche paid_at também nas abertas)", () => {
    const stats = summarizePayments(rows, NOW);
    expect(stats.paidCount).toBe(3);
    expect(stats.paidCents).toBe(14970);
    expect(stats.lastPaidAt).toBe("2026-11-09T12:00:00.000Z");
    expect(stats.nextDueAt).toBe("2026-12-20T00:00:00.000Z");
    expect(stats.avgIntervalDays).toBeCloseTo(30, 0);
  });

  it("registra atraso acima de 1 dia de tolerância", () => {
    expect(summarizePayments(rows, NOW).lateDays).toEqual([6]);
  });

  it("vencimento sem pagamento conta como falta, salvo se houve pagamento depois", () => {
    const missed = { status: "cancelled", paid_at: null, due_at: "2026-12-10T00:00:00Z" };
    expect(summarizePayments([...rows.slice(0, 3), missed], NOW).missedDueAt).toBe(
      "2026-12-10T00:00:00.000Z",
    );
    const replaced = { status: "pending", paid_at: null, due_at: "2026-10-01T00:00:00Z" };
    expect(summarizePayments([...rows.slice(0, 3), replaced], NOW).missedDueAt).toBeNull();
    expect(summarizePayments(rows, NOW).missedDueAt).toBeNull();
  });
});

describe("estimateNextDue", () => {
  it("sem fatura em aberto, prevê pelo ciclo observado", () => {
    const stats = summarizePayments(
      [paid("2026-10-10T12:00:00Z", "2026-10-10T00:00:00Z"), paid("2026-11-09T12:00:00Z", "2026-11-09T00:00:00Z")],
      NOW,
    );
    expect(estimateNextDue(stats, "active")?.slice(0, 10)).toBe("2026-12-09");
  });

  it("com um pagamento só, assume ciclo mensal; encerrada não tem vencimento", () => {
    const stats = summarizePayments([paid("2026-09-10T12:00:00Z", "2026-09-10T00:00:00Z")], NOW);
    expect(estimateNextDue(stats, "overdue")?.slice(0, 10)).toBe("2026-10-10");
    expect(estimateNextDue(stats, "cancelled")).toBeNull();
  });

  it("conta dias até o vencimento (negativo quando passou)", () => {
    expect(daysUntil("2026-12-23T12:00:00Z", NOW)).toBe(7);
    expect(daysUntil("2026-12-14T12:00:00Z", NOW)).toBe(-2);
  });
});
