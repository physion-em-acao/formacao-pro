import type { BrandIconVariant } from "./brand-icon";

/**
 * Ícones PNG do PWA servidos por `src/app/icons/[name]/route.tsx`.
 * `public/sw.js` referencia `/icons/icon-192` e `/icons/badge-96` diretamente:
 * ao renomear, atualize o service worker.
 */
export const PWA_ICONS = {
  "icon-192": { size: 192, variant: "any" },
  "icon-512": { size: 512, variant: "any" },
  "maskable-512": { size: 512, variant: "maskable" },
  "badge-96": { size: 96, variant: "badge" },
} as const satisfies Record<
  string,
  { size: number; variant: BrandIconVariant }
>;

export type PwaIconName = keyof typeof PWA_ICONS;

export const PWA_ICON_NAMES = Object.keys(PWA_ICONS) as PwaIconName[];

export function isPwaIconName(name: string): name is PwaIconName {
  return Object.hasOwn(PWA_ICONS, name);
}

export function pwaIconUrl(name: PwaIconName) {
  return `/icons/${name}`;
}
