import { Suspense } from "react";

import { BrandLoaderOverlay } from "@/components/brand/brand-loader";

/**
 * Envolve o conteúdo autenticado do painel.
 * Com Cache Components, cookies()/sessão precisam ficar atrás de <Suspense>
 * para a navegação não bloquear e o shell estático poder ser exibido.
 * O fallback é o mesmo overlay do NavigationLoading, para haver um único loader.
 */
export function AdminRoute({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<BrandLoaderOverlay />}>{children}</Suspense>;
}
