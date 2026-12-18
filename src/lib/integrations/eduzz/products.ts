/**
 * Produtos Eduzz acompanhados pelo sistema.
 * Cada ID deve ter um curso correspondente em `courses.eduzz_product_id`.
 *
 * Aliases (`EDUZZ_PRODUCT_COURSE_ALIASES`) só entram quando a mesma oferta
 * Eduzz aponta para um curso já cadastrado com outro ID canônico.
 */
export const EDUZZ_TRACKED_PRODUCT_IDS = ["3104778", "3182050"] as const;

export type EduzzTrackedProductId = (typeof EDUZZ_TRACKED_PRODUCT_IDS)[number];

/**
 * Produto alternativo → ID canônico em `courses.eduzz_product_id`.
 * Vazio quando cada produto Eduzz é um curso próprio.
 */
export const EDUZZ_PRODUCT_COURSE_ALIASES: Readonly<Record<string, string>> = {};

export function isTrackedEduzzProduct(
  productId: string | null | undefined,
): productId is EduzzTrackedProductId {
  return (
    typeof productId === "string" &&
    (EDUZZ_TRACKED_PRODUCT_IDS as readonly string[]).includes(productId)
  );
}

/** Converte IDs do evento (inclui aliases) nos IDs gravados em `courses`. */
export function canonicalEduzzProductIds(productIds: string[]): string[] {
  return [
    ...new Set(
      productIds.map((id) => EDUZZ_PRODUCT_COURSE_ALIASES[id] ?? id).filter(Boolean),
    ),
  ];
}

/**
 * Amplia o mapa produto→curso com os aliases, para reconciliação e
 * assinaturas reconhecerem ofertas extras do mesmo curso.
 */
export function expandCourseByProduct(
  courseByProduct: Map<string, string>,
): Map<string, string> {
  const expanded = new Map(courseByProduct);
  for (const [alias, canonical] of Object.entries(EDUZZ_PRODUCT_COURSE_ALIASES)) {
    const courseId = expanded.get(canonical);
    if (courseId && !expanded.has(alias)) expanded.set(alias, courseId);
  }
  return expanded;
}
