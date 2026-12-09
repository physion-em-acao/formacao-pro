import { brandIconResponse } from "@/lib/pwa/brand-icon";
import { isPwaIconName, PWA_ICON_NAMES, PWA_ICONS } from "@/lib/pwa/icons";

export function generateStaticParams() {
  return PWA_ICON_NAMES.map((name) => ({ name }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/icons/[name]">,
) {
  const { name } = await params;
  if (!isPwaIconName(name)) {
    return new Response("Not found", { status: 404 });
  }

  const { size, variant } = PWA_ICONS[name];
  return brandIconResponse(size, variant, {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
