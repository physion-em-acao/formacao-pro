import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getNavItem } from "@/config/navigation";
import { requirePermission } from "@/lib/auth/session";

import { AdminRoute } from "./admin-route";
import { PageHeader } from "./page-header";

interface ModulePageProps {
  href: string;
}

/** Página de módulo ainda não implementado, com checagem de permissão real. */
export function ModulePage({ href }: ModulePageProps) {
  return (
    <AdminRoute>
      <ModulePageContent href={href} />
    </AdminRoute>
  );
}

async function ModulePageContent({ href }: ModulePageProps) {
  const item = getNavItem(href);
  await requirePermission(item.permission);

  return (
    <>
      <PageHeader title={item.label} description={item.description} />
      <Card>
        <CardHeader>
          <Badge variant="secondary">Etapa {item.stage}</Badge>
          <CardTitle className="mt-2">Módulo em preparação</CardTitle>
          <CardDescription>
            Esta área será liberada na Etapa {item.stage} do plano de
            implementação.
          </CardDescription>
        </CardHeader>
      </Card>
    </>
  );
}
