import { Suspense } from "react";

import { EntityLoading } from "@/components/admin/entity/entity-loading";

/**
 * Envolve o conteúdo autenticado do painel.
 * Com Cache Components, cookies()/sessão precisam ficar atrás de <Suspense>
 * para a navegação não bloquear e o shell estático poder ser exibido.
 */
export function AdminRoute({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<EntityLoading />}>{children}</Suspense>;
}
