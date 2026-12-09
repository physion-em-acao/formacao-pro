import { brandIconResponse } from "@/lib/pwa/brand-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Favicon Apple alinhado ao bolt dourado da Formação PRO. */
export default function AppleIcon() {
  return brandIconResponse(size.width, "any");
}
