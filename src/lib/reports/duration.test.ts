import { describe, expect, it } from "vitest";

import {
  average,
  countBuckets,
  median,
  monthsBetween,
  permanenceBucket,
  permanenceEnd,
  recurrenceBucket,
  subscriptionEnd,
} from "./duration";

const NOW = Date.parse("2026-12-16T12:00:00Z");

describe("permanência", () => {
  it("calcula meses com uma casa decimal", () => {
    expect(monthsBetween("2026-09-10T00:00:00Z", "2026-12-10T00:00:00Z")).toBe(3);
    expect(monthsBetween("2026-12-10T00:00:00Z", "2026-09-10T00:00:00Z")).toBe(0);
  });

  it("usa a data de saída de quem cancelou e null para quem segue", () => {
    const base = { cancelled_at: null, expires_at: null, updated_at: "2026-11-01T00:00:00Z" };
    expect(permanenceEnd({ ...base, status: "cancelled", cancelled_at: "2026-10-05T00:00:00Z" }, NOW)).toBe(
      "2026-10-05T00:00:00Z",
    );
    expect(permanenceEnd({ ...base, status: "active" }, NOW)).toBeNull();
    expect(permanenceEnd({ ...base, status: "overdue" }, NOW)).toBeNull();
  });

  it("assinatura encerrada sai no primeiro vencimento não pago, se anterior ao cancelamento", () => {
    const row = {
      status: "cancelled" as const,
      cancelled_at: "2026-12-03T00:00:00Z",
      expires_at: null,
      updated_at: "2026-12-03T00:00:00Z",
    };
    expect(subscriptionEnd(row, "2026-10-15T00:00:00Z", NOW)).toBe("2026-10-15T00:00:00Z");
    expect(subscriptionEnd(row, null, NOW)).toBe("2026-12-03T00:00:00Z");
    expect(subscriptionEnd({ ...row, status: "active" }, "2026-10-15T00:00:00Z", NOW)).toBeNull();
  });

  it("agrupa em faixas mantendo a ordem, inclusive vazias", () => {
    expect(permanenceBucket(0.5)).toBe("Menos de 1 mês");
    expect(permanenceBucket(3)).toBe("3 a 6 meses");
    expect(recurrenceBucket(0)).toBe("Sem pagamento");
    expect(recurrenceBucket(9)).toBe("6ª ou mais");
    expect(countBuckets(["1ª", "1ª", "3ª"], "recurrence").slice(0, 4)).toEqual([
      { label: "Sem pagamento", value: 0 },
      { label: "1ª", value: 2 },
      { label: "2ª", value: 0 },
      { label: "3ª", value: 1 },
    ]);
  });

  it("média e mediana com uma casa decimal", () => {
    expect(average([1, 2, 4])).toBe(2.3);
    expect(median([5, 1, 3, 10])).toBe(4);
    expect(average([])).toBe(0);
  });
});
