import { describe, expect, it } from "vitest";

import { can } from "./permissions";

describe("permissions", () => {
  it("permite operator apenas em records:view", () => {
    expect(can("operator", "records:view")).toBe(true);
    expect(can("operator", "sales:view")).toBe(false);
    expect(can("operator", "integrations:manage")).toBe(false);
    expect(can("operator", "settings:manage")).toBe(false);
    expect(can("operator", "users:manage")).toBe(false);
  });

  it("permite admin gerir integrações, usuários e ver vendas", () => {
    expect(can("admin", "integrations:manage")).toBe(true);
    expect(can("admin", "users:manage")).toBe(true);
    expect(can("admin", "sales:view")).toBe(true);
    expect(can("admin", "settings:manage")).toBe(true);
  });

  it("permite owner em todas as permissões", () => {
    expect(can("owner", "users:manage")).toBe(true);
    expect(can("owner", "campaigns:approve")).toBe(true);
    expect(can("owner", "sales:view")).toBe(true);
  });
});
