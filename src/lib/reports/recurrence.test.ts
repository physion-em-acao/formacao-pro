import { describe, expect, it } from "vitest";

import { monthlyChurn, overallRenewalRate, renewalSteps } from "./recurrence";

describe("renewalSteps", () => {
  const subs = [
    { paidCount: 3, status: "active" as const },
    { paidCount: 2, status: "cancelled" as const },
    { paidCount: 1, status: "active" as const },
    { paidCount: 1, status: "overdue" as const },
  ];

  it("separa quem renovou, quem não renovou e quem ainda aguarda o vencimento", () => {
    const [first, second, third] = renewalSteps(subs);
    expect(first).toEqual({ step: 1, reached: 4, waiting: 1, renewed: 2, lost: 1, rate: 2 / 3 });
    expect(second).toEqual({ step: 2, reached: 2, waiting: 0, renewed: 1, lost: 1, rate: 0.5 });
    expect(third).toEqual({ step: 3, reached: 1, waiting: 1, renewed: 0, lost: 0, rate: null });
  });

  it("taxa geral soma todas as etapas", () => {
    expect(overallRenewalRate(renewalSteps(subs))).toBe(3 / 5);
    expect(overallRenewalRate([])).toBeNull();
  });
});

describe("monthlyChurn", () => {
  const start = "2026-11-01T03:00:00.000Z";
  const end = "2026-12-01T03:00:00.000Z";
  const subs = [
    { start: "2026-09-01T00:00:00Z", end: null },
    { start: "2026-09-01T00:00:00Z", end: "2026-11-15T00:00:00Z" },
    { start: "2026-10-01T00:00:00Z", end: "2026-12-05T00:00:00Z" },
    { start: "2026-11-10T00:00:00Z", end: null },
  ];

  it("calcula saídas sobre a base do início do mês", () => {
    expect(monthlyChurn(subs, start, end, Date.parse("2026-12-16T00:00:00Z"))).toEqual({
      atStart: 3,
      joined: 1,
      left: 1,
      atEnd: 3,
      rate: 1 / 3,
    });
  });
});
