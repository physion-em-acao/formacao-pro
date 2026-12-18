import { describe, expect, it } from "vitest";

import { resolvePaidSalesChannel } from "./sales-types";

describe("resolvePaidSalesChannel", () => {
  it("reconhece Instagram pelo utm_source ou pelo rótulo", () => {
    expect(resolvePaidSalesChannel("instagram", "instagram · organic")).toBe("instagram");
    expect(resolvePaidSalesChannel("IG", null)).toBe("instagram");
    expect(resolvePaidSalesChannel(null, "Instagram · Stories")).toBe("instagram");
  });

  it("reconhece Meta/Facebook pelo utm_source ou pelo rótulo", () => {
    expect(resolvePaidSalesChannel("meta", "meta · paid")).toBe("meta");
    expect(resolvePaidSalesChannel("facebook", null)).toBe("meta");
    expect(resolvePaidSalesChannel("fb", null)).toBe("meta");
    expect(resolvePaidSalesChannel(null, "Meta Ads")).toBe("meta");
  });

  it("ignora outras origens", () => {
    expect(resolvePaidSalesChannel(null, "Direto")).toBeNull();
    expect(resolvePaidSalesChannel("google", "google · cpc")).toBeNull();
    expect(resolvePaidSalesChannel(null, "Afiliado · Parceiro")).toBeNull();
  });
});
