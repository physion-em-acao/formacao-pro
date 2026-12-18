import { EDUZZ_TRACKED_PRODUCT_IDS } from "@/lib/integrations/eduzz/products";

export type SalesChannelMonth = {
  count: number;
  amountCents: number;
};

export type SalesTotals = {
  totalCents: number;
  monthCents: number;
  currency: string;
  /** Vendas pagas do mês atribuídas ao Instagram. */
  monthInstagram: SalesChannelMonth;
  /** Vendas pagas do mês atribuídas ao Meta/Facebook. */
  monthMeta: SalesChannelMonth;
};

export type SalesOriginPoint = {
  origin: string;
  count: number;
  amountCents: number;
};

const EMPTY_CHANNEL: SalesChannelMonth = { count: 0, amountCents: 0 };

export const EMPTY_SALES_TOTALS: SalesTotals = {
  totalCents: 0,
  monthCents: 0,
  currency: "BRL",
  monthInstagram: { ...EMPTY_CHANNEL },
  monthMeta: { ...EMPTY_CHANNEL },
};

/** Identifica Instagram/Meta a partir do UTM ou do rótulo de origem. */
export function resolvePaidSalesChannel(
  utmSource: string | null | undefined,
  originLabel: string | null | undefined,
): "instagram" | "meta" | null {
  const source = (utmSource ?? "").trim().toLowerCase();
  const label = (originLabel ?? "").trim().toLowerCase();
  const haystack = `${source} ${label}`;

  if (
    source === "instagram" ||
    source === "ig" ||
    haystack.includes("instagram")
  ) {
    return "instagram";
  }

  if (
    source === "meta" ||
    source === "facebook" ||
    source === "fb" ||
    source === "fbads" ||
    haystack.includes("meta") ||
    haystack.includes("facebook")
  ) {
    return "meta";
  }

  return null;
}

/** Início comercial das vendas reportadas no dashboard. */
export const SALES_REPORTING_START = "2026-09-10";

/** Produtos Eduzz incluídos nos totais de vendas do dashboard. */
export const SALES_PRODUCT_IDS = EDUZZ_TRACKED_PRODUCT_IDS;

/** @deprecated Prefira `SALES_PRODUCT_IDS`; mantido para scripts legados. */
export const SALES_PRODUCT_ID = SALES_PRODUCT_IDS[0];

export function formatSaleBrl(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}
