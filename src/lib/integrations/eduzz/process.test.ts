import { describe, expect, it } from "vitest";

import {
  contractUpdatedCancellationFixture,
  invoicePaidFixture,
  invoiceRefundedFixture,
} from "./fixtures";
import { processEduzzWebhook } from "./process";

type Row = Record<string, unknown>;

type Db = {
  courses: Row[];
  students: Row[];
  enrollments: Row[];
  webhook_events: Row[];
  audit_logs: Row[];
};

function createMemorySupabase(seed?: Partial<Db>) {
  const db: Db = {
    courses: [...(seed?.courses ?? [])],
    students: [...(seed?.students ?? [])],
    enrollments: [...(seed?.enrollments ?? [])],
    webhook_events: [...(seed?.webhook_events ?? [])],
    audit_logs: [...(seed?.audit_logs ?? [])],
  };

  function matches(row: Row, filters: Array<{ type: string; key: string; value: unknown }>) {
    return filters.every((filter) => {
      if (filter.type === "eq") return row[filter.key] === filter.value;
      if (filter.type === "in") {
        return (filter.value as unknown[]).includes(row[filter.key]);
      }
      return true;
    });
  }

  function from(table: keyof Db) {
    const filters: Array<{ type: string; key: string; value: unknown }> = [];
    let pendingInsert: Row | null = null;
    let pendingUpdate: Row | null = null;

    const api: Record<string, unknown> = {
      select() {
        return api;
      },
      eq(key: string, value: unknown) {
        filters.push({ type: "eq", key, value });
        return api;
      },
      in(key: string, value: unknown[]) {
        filters.push({ type: "in", key, value });
        return api;
      },
      insert(payload: Row) {
        pendingInsert = { id: crypto.randomUUID(), ...payload };
        return api;
      },
      update(payload: Row) {
        pendingUpdate = payload;
        return api;
      },
      upsert(payload: Row) {
        pendingInsert = { id: crypto.randomUUID(), ...payload };
        return api;
      },
      async maybeSingle() {
        if (pendingInsert && table === "students") {
          // handled via insert().select().single in resolve path
        }
        const rows = db[table].filter((row) => matches(row, filters));
        return { data: rows[0] ?? null, error: null };
      },
      async single() {
        if (pendingInsert) {
          // upsert/insert + select + single
          if (table === "students" && pendingInsert.email) {
            const existing = db.students.find((row) => row.email === pendingInsert?.email);
            if (existing) {
              Object.assign(existing, pendingInsert, { id: existing.id });
              return { data: existing, error: null };
            }
          }
          if (table === "webhook_events" && pendingInsert.idempotency_key) {
            const existing = db.webhook_events.find(
              (row) => row.idempotency_key === pendingInsert?.idempotency_key,
            );
            if (existing) {
              return {
                data: null,
                error: { message: "duplicate", code: "23505" },
              };
            }
          }
          db[table].push(pendingInsert);
          const created = pendingInsert;
          pendingInsert = null;
          return { data: created, error: null };
        }

        const rows = db[table].filter((row) => matches(row, filters));
        if (!rows[0]) {
          return { data: null, error: { message: "not found", code: "PGRST116" } };
        }
        return { data: rows[0], error: null };
      },
      then(resolve: (value: { data: Row[]; error: null }) => void) {
        const rows = db[table].filter((row) => matches(row, filters));
        resolve({ data: rows, error: null });
      },
    };

    // update().eq() resolves as promise in our enrollments code:
    // await supabase.from(...).update(...).eq(...)
    const originalEq = api.eq as (key: string, value: unknown) => typeof api;
    api.eq = (key: string, value: unknown) => {
      filters.push({ type: "eq", key, value });
      if (pendingUpdate) {
        const rows = db[table].filter((row) => matches(row, filters));
        for (const row of rows) Object.assign(row, pendingUpdate);
        return Promise.resolve({ data: null, error: null });
      }
      return originalEq(key, value);
    };

    // insert without select (audit_logs)
    const originalInsert = api.insert as (payload: Row) => typeof api;
    api.insert = (payload: Row) => {
      const row = { id: crypto.randomUUID(), ...payload };
      // Se o caller não encadear select, ainda precisamos persistir no then/await
      pendingInsert = row;
      const chain = originalInsert(payload);
      // Promise-like para inserts diretos (audit)
      (chain as { then?: unknown }).then = (
        resolve: (value: { data: Row | null; error: null }) => void,
      ) => {
        if (pendingInsert) {
          db[table].push(pendingInsert);
          const created = pendingInsert;
          pendingInsert = null;
          resolve({ data: created, error: null });
        } else {
          resolve({ data: null, error: null });
        }
      };
      return chain;
    };

    return api;
  }

  return { from, __db: db };
}

describe("processEduzzWebhook", () => {
  it("pagamento aprovado cria aluno novo e matrícula", async () => {
    const supabase = createMemorySupabase({
      courses: [{ id: "course-1", eduzz_product_id: "P567", nutror_course_hash: null }],
    });

    const result = await processEduzzWebhook(
      supabase as never,
      invoicePaidFixture as never,
    );

    expect(result.status).toBe("processed");
    expect(supabase.__db.students).toHaveLength(1);
    expect(supabase.__db.students[0].email).toBe("alice.johnson@example.com");
    expect(supabase.__db.enrollments).toHaveLength(1);
    expect(supabase.__db.enrollments[0].status).toBe("active");
  });

  it("aluno já existente não duplica", async () => {
    const supabase = createMemorySupabase({
      courses: [{ id: "course-1", eduzz_product_id: "P567" }],
      students: [
        {
          id: "student-1",
          email: "alice.johnson@example.com",
          full_name: "Alice",
          eduzz_buyer_id: null,
          status: "active",
        },
      ],
    });

    await processEduzzWebhook(supabase as never, invoicePaidFixture as never);
    expect(supabase.__db.students).toHaveLength(1);
    expect(supabase.__db.students[0].eduzz_buyer_id).toBe("66677677767");
  });

  it("reembolso cancela matrícula", async () => {
    const supabase = createMemorySupabase({
      courses: [{ id: "course-1", eduzz_product_id: "P567" }],
      students: [
        {
          id: "student-1",
          email: "alice.johnson@example.com",
          eduzz_buyer_id: "66677677767",
        },
      ],
      enrollments: [
        {
          id: "enr-1",
          student_id: "student-1",
          course_id: "course-1",
          status: "active",
        },
      ],
    });

    const result = await processEduzzWebhook(
      supabase as never,
      invoiceRefundedFixture as never,
    );
    expect(result.status).toBe("processed");
    expect(supabase.__db.enrollments[0].status).toBe("cancelled");
  });

  it("cancelamento de contrato cancela matrícula", async () => {
    const supabase = createMemorySupabase({
      courses: [{ id: "course-1", eduzz_product_id: "P567" }],
    });

    const result = await processEduzzWebhook(
      supabase as never,
      contractUpdatedCancellationFixture as never,
    );
    expect(result.status).toBe("processed");
    expect(supabase.__db.enrollments[0].status).toBe("cancelled");
  });

  it("evento duplicado não processa duas vezes", async () => {
    const supabase = createMemorySupabase({
      courses: [{ id: "course-1", eduzz_product_id: "P567" }],
    });

    await processEduzzWebhook(supabase as never, invoicePaidFixture as never);
    const second = await processEduzzWebhook(
      supabase as never,
      invoicePaidFixture as never,
    );
    expect(second.status).toBe("duplicate");
    expect(supabase.__db.enrollments).toHaveLength(1);
  });

  it("produto não cadastrado retorna erro", async () => {
    const supabase = createMemorySupabase({ courses: [] });
    const result = await processEduzzWebhook(
      supabase as never,
      invoicePaidFixture as never,
    );
    expect(result.status).toBe("error");
    expect(result.detail).toMatch(/não cadastrado/i);
  });

  it("matrículas múltiplas para produtos distintos", async () => {
    const multi = {
      ...invoicePaidFixture,
      id: "evt_multi_products",
      data: {
        ...invoicePaidFixture.data,
        items: [
          { productId: "P567", name: "Curso A", isBump: false },
          { productId: "P789", name: "Curso B", isBump: true },
        ],
      },
    };

    const supabase = createMemorySupabase({
      courses: [
        { id: "course-1", eduzz_product_id: "P567" },
        { id: "course-2", eduzz_product_id: "P789" },
      ],
    });

    const result = await processEduzzWebhook(supabase as never, multi as never);
    expect(result.status).toBe("processed");
    expect(supabase.__db.enrollments).toHaveLength(2);
  });

  it("evento inválido lança na validação Zod", async () => {
    const supabase = createMemorySupabase({ courses: [] });
    await expect(
      processEduzzWebhook(supabase as never, { invalid: true } as never),
    ).rejects.toThrow();
  });
});
