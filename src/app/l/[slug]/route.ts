import type { NextRequest } from "next/server";

import { resolveShortLink } from "@/lib/short-links/resolve";

// 302 (não 301): navegadores não guardam o destino, então todo clique é
// contado e o destino pode ser trocado no painel.
export async function GET(_req: NextRequest, ctx: RouteContext<"/l/[slug]">) {
  const { slug } = await ctx.params;
  const destination = await resolveShortLink(slug);

  if (!destination) {
    return new Response("Link não encontrado.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(null, {
    status: 302,
    headers: { Location: destination, "Cache-Control": "no-store" },
  });
}
