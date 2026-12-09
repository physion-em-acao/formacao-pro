import { describe, expect, it } from "vitest";

import { upsertEduzzSaleLedger } from "./sales-ledger";

type Row = Record<string, unknown>;
type Filter = { op: "eq" | "neq"; key: string; value: unknown };

function createSalesSupabase(seed: Row[] = []) {
  const rows: Row[] = seed.map((row) => ({ ...row }));

  function from() {
    const filters: Filter[] = [];
    const matching = () =>
      rows.filter((row) =>
        filters.every((f) => (f.op === "eq" ? row[f.key] === f.value : row[f.key] !== f.value)),
      );

    const api = {
      select: () => api,
      eq(key: string, value: unknown) {
        filters.push({ op: "eq", key, value });
        return api;
      },
      neq(key: string, value: unknown) {
        filters.push({ op: "neq", key, value });
        return api;
      },
      async limit(count: number) {
        return { data: matching().slice(0, count), error: null };
      },
      async maybeSingle() {
        return { data: matching()[0] ?? null, error: null };
      },
      async upsert(payload: Row) {
        const existing = rows.find((row) => row.eduzz_sale_id === payload.eduzz_sale_id);
        if (existing) Object.assign(existing, payload);
        else rows.push({ ...payload });
        return { error: null };
      },
    };
    return api;
  }

  return { from, rows };
}

const base = {
  eduzzSaleId: "sale-2",
  courseId: "course-1",
  studentId: "student-1",
  enrollmentId: "enr-1",
  amountCents: 19700,
};

describe("upsertEduzzSaleLedger — detecção de venda paga", () => {
  it("venda inédita paga é NOVA VENDA", async () => {
    const supabase = createSalesSupabase();
    const outcome = await upsertEduzzSaleLedger({ supabase: supabase as never, ...base, status: "paid" });
    expect(outcome).toEqual({ becamePaid: true, isRenewal: false });
    expect(supabase.rows[0].status).toBe("paid");
  });

  it("venda pendente que passa a paga notifica", async () => {
    const supabase = createSalesSupabase([{ eduzz_sale_id: "sale-2", status: "pending" }]);
    const outcome = await upsertEduzzSaleLedger({ supabase: supabase as never, ...base, status: "paid" });
    expect(outcome.becamePaid).toBe(true);
  });

  it("reprocessamento de venda já paga não notifica", async () => {
    const supabase = createSalesSupabase([{ eduzz_sale_id: "sale-2", status: "paid" }]);
    const outcome = await upsertEduzzSaleLedger({ supabase: supabase as never, ...base, status: "paid" });
    expect(outcome).toEqual({ becamePaid: false, isRenewal: false });
  });

  it("status diferente de paid não notifica", async () => {
    const supabase = createSalesSupabase();
    const outcome = await upsertEduzzSaleLedger({ supabase: supabase as never, ...base, status: "cancelled" });
    expect(outcome.becamePaid).toBe(false);
  });

  it("outra venda paga do mesmo aluno e curso é RENOVAÇÃO", async () => {
    const supabase = createSalesSupabase([
      { eduzz_sale_id: "sale-1", status: "paid", student_id: "student-1", course_id: "course-1" },
    ]);
    const outcome = await upsertEduzzSaleLedger({ supabase: supabase as never, ...base, status: "paid" });
    expect(outcome).toEqual({ becamePaid: true, isRenewal: true });
  });

  it("venda paga de outro curso não conta como renovação", async () => {
    const supabase = createSalesSupabase([
      { eduzz_sale_id: "sale-1", status: "paid", student_id: "student-1", course_id: "course-9" },
      { eduzz_sale_id: "sale-3", status: "cancelled", student_id: "student-1", course_id: "course-1" },
    ]);
    const outcome = await upsertEduzzSaleLedger({ supabase: supabase as never, ...base, status: "paid" });
    expect(outcome).toEqual({ becamePaid: true, isRenewal: false });
  });
});
