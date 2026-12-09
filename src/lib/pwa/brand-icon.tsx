import { ImageResponse } from "next/og";

import { BRAND_BOLT_PATH, BRAND_COLORS } from "@/components/brand/brand-bolt";

/**
 * - `any`: cartão escuro arredondado com borda dourada (favicon/apple/manifest).
 * - `maskable`: fundo sangrado e raio dentro da zona segura (80% central).
 * - `badge`: raio branco em fundo transparente (Android usa só o alfa).
 */
export type BrandIconVariant = "any" | "maskable" | "badge";

const BOLT_SCALE: Record<BrandIconVariant, number> = {
  any: 0.58,
  maskable: 0.44,
  badge: 0.86,
};

function BrandIcon({ size, variant }: { size: number; variant: BrandIconVariant }) {
  const bolt = Math.round(size * BOLT_SCALE[variant]);
  const isCard = variant === "any";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...(variant === "badge" ? {} : { background: BRAND_COLORS.ink }),
        ...(isCard
          ? {
              borderRadius: Math.round(size * 0.22),
              border: `${Math.max(1, Math.round(size * 0.022))}px solid ${BRAND_COLORS.goldBorder}`,
            }
          : {}),
      }}
    >
      <svg width={bolt} height={bolt} viewBox="0 0 24 24" fill="none">
        <path
          d={BRAND_BOLT_PATH}
          fill={variant === "badge" ? "#FFFFFF" : BRAND_COLORS.gold}
        />
      </svg>
    </div>
  );
}

export function brandIconResponse(
  size: number,
  variant: BrandIconVariant,
  init?: ResponseInit,
) {
  return new ImageResponse(<BrandIcon size={size} variant={variant} />, {
    width: size,
    height: size,
    ...init,
  });
}
