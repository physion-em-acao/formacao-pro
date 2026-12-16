import { BRAND_BOLT_PATH, BRAND_COLORS } from "@/components/brand/brand-bolt";

/** Paleta clara do Design System (globals.css) usada nos arquivos exportados. */
export const EXPORT_COLORS = {
  ink: BRAND_COLORS.ink,
  gold: BRAND_COLORS.gold,
  goldSoft: "#F3EAD2",
  text: "#161618",
  textSecondary: "#5C5C63",
  textTertiary: "#7A7A82",
  surface: "#FFFFFF",
  surfaceElevated: "#F8F6F1",
  border: "#E4DFD4",
} as const;

export const EXPORT_BOLT_PATH = BRAND_BOLT_PATH;
export const EXPORT_BRAND_NAME = "Formação Pro";
