export type SalesTotals = {
  totalCents: number;
  monthCents: number;
  currency: string;
};

export type SalesOriginPoint = {
  origin: string;
  count: number;
  amountCents: number;
};

/** Início comercial Formação Pro (vendas do produto a partir desta data). */
export const SALES_REPORTING_START = "2026-09-10";

/** Produto Eduzz da Formação Pro. */
export const SALES_PRODUCT_ID = "3104778";

export function formatSaleBrl(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}
