import { beforeEach, describe, expect, it, vi } from "vitest";

const upsertEduzzSaleLedger = vi.fn();
const notifySale = vi.fn();

vi.mock("./sales-ledger", () => ({ upsertEduzzSaleLedger }));
vi.mock("@/lib/push/sale-notification", () => ({ notifySale }));

const { syncEduzzSale } = await import("./sale-sync");

const event = {
  saleId: "S9",
  invoiceId: null,
  transactionId: null,
  amountCents: 10000,
  currency: "BRL",
  buyerName: "Ana",
  originLabel: "Meta",
} as never;

const params = {
  supabase: {} as never,
  event,
  mapped: "active" as const,
  courseId: "c-1",
  studentId: "s-1",
  enrollmentId: "e-1",
};

describe("syncEduzzSale", () => {
  beforeEach(() => {
    upsertEduzzSaleLedger.mockReset();
    notifySale.mockReset();
  });

  it("notifica quando a venda passa a paga", async () => {
    upsertEduzzSaleLedger.mockResolvedValue({ becamePaid: true, isRenewal: true });
    await syncEduzzSale(params);

    expect(upsertEduzzSaleLedger.mock.calls[0][0].status).toBe("paid");
    expect(notifySale).toHaveBeenCalledWith(params.supabase, {
      eduzzSaleId: "S9",
      studentId: "s-1",
      courseId: "c-1",
      fallbackStudentName: "Ana",
      amountCents: 10000,
      currency: "BRL",
      originLabel: "Meta",
      isRenewal: true,
    });
  });

  it("não notifica duplicatas/reprocessamentos", async () => {
    upsertEduzzSaleLedger.mockResolvedValue({ becamePaid: false, isRenewal: false });
    await syncEduzzSale(params);
    expect(notifySale).not.toHaveBeenCalled();
  });

  it("ignora evento sem valor", async () => {
    await syncEduzzSale({ ...params, event: { ...(event as object), amountCents: null } as never });
    expect(upsertEduzzSaleLedger).not.toHaveBeenCalled();
  });
});
