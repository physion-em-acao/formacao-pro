import type { MetadataRoute } from "next";

import { BRAND_COLORS } from "@/components/brand/brand-bolt";
import { pwaIconUrl } from "@/lib/pwa/icons";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",
    name: "Formação PRO",
    short_name: "Formação PRO",
    description:
      "Painel administrativo da Formação PRO: alunos, cursos, matrículas, lives e campanhas na palma da mão.",
    lang: "pt-BR",
    dir: "ltr",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: BRAND_COLORS.ink,
    theme_color: BRAND_COLORS.ink,
    categories: ["education", "productivity", "business"],
    icons: [
      {
        src: pwaIconUrl("icon-192"),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: pwaIconUrl("icon-512"),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: pwaIconUrl("maskable-512"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Alunos",
        short_name: "Alunos",
        url: "/admin/alunos",
        icons: [{ src: pwaIconUrl("icon-192"), sizes: "192x192" }],
      },
      {
        name: "Matrículas",
        short_name: "Matrículas",
        url: "/admin/matriculas",
        icons: [{ src: pwaIconUrl("icon-192"), sizes: "192x192" }],
      },
      {
        name: "Novo aluno",
        short_name: "Novo aluno",
        url: "/admin/alunos/novo",
        icons: [{ src: pwaIconUrl("icon-192"), sizes: "192x192" }],
      },
    ],
  };
}
