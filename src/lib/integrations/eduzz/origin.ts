export type EduzzUtm = {
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
  content?: string | null;
  term?: string | null;
};

export type EduzzAffiliate = {
  id?: string | null;
  name?: string | null;
  email?: string | null;
};

export type SaleOriginAttribution = {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  affiliateId: string | null;
  affiliateName: string | null;
  originLabel: string;
};

function clean(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Rótulo estável para agrupar no dashboard. */
export function buildSaleOriginLabel(input: {
  utmSource?: string | null;
  utmMedium?: string | null;
  affiliateName?: string | null;
  tracker?: string | null;
}): string {
  const affiliateName = clean(input.affiliateName);
  if (affiliateName) return `Afiliado · ${affiliateName}`;

  const source = clean(input.utmSource);
  const medium = clean(input.utmMedium);
  if (source && medium) return `${source} · ${medium}`;
  if (source) return source;

  const tracker = clean(input.tracker);
  if (tracker) return `Tracker · ${tracker}`;
  return "Direto";
}

export function resolveSaleOriginAttribution(input: {
  utm?: EduzzUtm | null;
  affiliate?: EduzzAffiliate | null;
  tracker?: string | null;
  tracker2?: string | null;
  tracker3?: string | null;
}): SaleOriginAttribution {
  const utmSource = clean(input.utm?.source);
  const utmMedium = clean(input.utm?.medium);
  const utmCampaign = clean(input.utm?.campaign);
  const affiliateId = clean(input.affiliate?.id ?? undefined);
  const affiliateName = clean(input.affiliate?.name);
  const tracker =
    clean(input.tracker) ?? clean(input.tracker2) ?? clean(input.tracker3);

  return {
    utmSource,
    utmMedium,
    utmCampaign,
    affiliateId,
    affiliateName,
    originLabel: buildSaleOriginLabel({
      utmSource,
      utmMedium,
      affiliateName,
      tracker,
    }),
  };
}

export function readUtm(value: unknown): EduzzUtm | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  return {
    source: typeof row.source === "string" ? row.source : null,
    medium: typeof row.medium === "string" ? row.medium : null,
    campaign: typeof row.campaign === "string" ? row.campaign : null,
    content: typeof row.content === "string" ? row.content : null,
    term: typeof row.term === "string" ? row.term : null,
  };
}

export function readAffiliate(value: unknown): EduzzAffiliate | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  return {
    id:
      row.id == null
        ? null
        : typeof row.id === "string" || typeof row.id === "number"
          ? String(row.id)
          : null,
    name: typeof row.name === "string" ? row.name : null,
    email: typeof row.email === "string" ? row.email : null,
  };
}
