import { describe, expect, it } from "vitest";

import { mapContractToStatus, mapInvoiceEventToStatus, revokesAccess } from "./events";
import { mapSubscriptionStatus } from "./reconcile-subscriptions";

describe("status em atraso (overdue)", () => {
  it.each(["late", "defaulter", "suspended"])(
    "contrato %s vira overdue",
    (contractStatus) => {
      expect(
        mapContractToStatus({
          eventName: "myeduzz.contract_updated",
          contractStatus,
          reason: null,
        }),
      ).toBe("overdue");
    },
  );

  it("suspensão por motivo vira overdue", () => {
    expect(
      mapContractToStatus({
        eventName: "myeduzz.contract_updated",
        contractStatus: null,
        reason: "suspension",
      }),
    ).toBe("overdue");
  });

  it.each(["late", "overdue", "defaulter", "suspended"])(
    "assinatura %s vira overdue",
    (status) => {
      expect(mapSubscriptionStatus(status)).toBe("overdue");
    },
  );

  it("fatura vencida continua expired", () => {
    expect(mapInvoiceEventToStatus("myeduzz.invoice_expired")).toBe("expired");
  });

  it("overdue e expired removem o acesso", () => {
    expect(revokesAccess("overdue")).toBe(true);
    expect(revokesAccess("expired")).toBe(true);
    expect(revokesAccess("active")).toBe(false);
    expect(revokesAccess("pending")).toBe(false);
  });
});
