import { describe, expect, it } from "vitest";

import {
  buildSaleOriginLabel,
  resolveSaleOriginAttribution,
} from "./origin";

describe("sale origin attribution", () => {
  it("prioriza afiliado", () => {
    const origin = resolveSaleOriginAttribution({
      affiliate: { id: "1", name: "Parceiro X" },
      utm: { source: "instagram", medium: "organic" },
    });
    expect(origin.originLabel).toBe("Afiliado · Parceiro X");
  });

  it("usa source e medium do UTM", () => {
    expect(
      buildSaleOriginLabel({
        utmSource: "instagram",
        utmMedium: "organic",
      }),
    ).toBe("instagram · organic");
  });

  it("usa tracker quando não há UTM", () => {
    expect(
      resolveSaleOriginAttribution({ tracker: "stories_bio" }).originLabel,
    ).toBe("Tracker · stories_bio");
  });

  it("cai em Direto sem atribuição", () => {
    expect(resolveSaleOriginAttribution({}).originLabel).toBe("Direto");
  });
});
