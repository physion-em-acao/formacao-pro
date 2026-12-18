import { describe, expect, it } from "vitest";

import {
  canonicalEduzzProductIds,
  expandCourseByProduct,
  isTrackedEduzzProduct,
} from "./products";

describe("eduzz products", () => {
  it("reconhece os produtos acompanhados", () => {
    expect(isTrackedEduzzProduct("3104778")).toBe(true);
    expect(isTrackedEduzzProduct("3182050")).toBe(true);
    expect(isTrackedEduzzProduct("999")).toBe(false);
    expect(isTrackedEduzzProduct(null)).toBe(false);
  });

  it("mantém cada produto como ID próprio (cursos distintos)", () => {
    expect(canonicalEduzzProductIds(["3182050"])).toEqual(["3182050"]);
    expect(canonicalEduzzProductIds(["3104778", "3182050"]).sort()).toEqual([
      "3104778",
      "3182050",
    ]);
    expect(canonicalEduzzProductIds(["999"])).toEqual(["999"]);
  });

  it("expande o mapa de cursos sem inventar aliases vazios", () => {
    const map = expandCourseByProduct(
      new Map([
        ["3104778", "course-1"],
        ["3182050", "course-2"],
      ]),
    );
    expect(map.get("3104778")).toBe("course-1");
    expect(map.get("3182050")).toBe("course-2");
    expect(map.size).toBe(2);
  });
});
