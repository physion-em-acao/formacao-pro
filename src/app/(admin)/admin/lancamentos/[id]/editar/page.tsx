import { CalendarDays } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { ReleaseForm } from "@/components/releases/release-form";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";
import { getMonthlyRelease } from "@/lib/releases/queries";

export default function EditReleasePage({
  params,
}: PageProps<"/admin/lancamentos/[id]/editar">) {
  return (
    <AdminRoute>
      <EditReleaseContent params={params} />
    </AdminRoute>
  );
}

async function EditReleaseContent({
  params,
}: Pick<PageProps<"/admin/lancamentos/[id]/editar">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const [release, courses] = await Promise.all([getMonthlyRelease(id), listCourses()]);

  if (!release) notFound();

  const backHref = `/admin/lancamentos/${release.id}`;

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={CalendarDays} />}
        title="Editar lançamento"
        subtitle={release.title}
        backHref={backHref}
        backLabel="Voltar ao lançamento"
      />
      <ReleaseForm
        release={release}
        courses={courses.map((c) => ({ id: c.id, name: c.name }))}
        backHref={backHref}
      />
    </div>
  );
}
