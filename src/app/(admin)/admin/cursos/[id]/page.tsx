import {
  AlertTriangle,
  BookOpen,
  CircleSlash,
  Pencil,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { EntityHero, EntityIcon } from "@/components/admin/entity/entity-hero";
import { StatCard, StatGrid } from "@/components/admin/entity/stat-card";
import { CourseEnrollmentsPanel } from "@/components/records/course-enrollments-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { getCourse } from "@/lib/records/courses/queries";
import {
  countEnrollmentsByStatus,
  listEnrollmentsPaged,
} from "@/lib/records/enrollments/queries";
import { formatDatePtBr } from "@/lib/records/students/format";

export default function CourseDetailPage({
  params,
}: PageProps<"/admin/cursos/[id]">) {
  return (
    <AdminRoute>
      <CourseDetailContent params={params} />
    </AdminRoute>
  );
}

async function CourseDetailContent({
  params,
}: Pick<PageProps<"/admin/cursos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const [course, counts, recent] = await Promise.all([
    getCourse(id),
    countEnrollmentsByStatus(id),
    listEnrollmentsPaged({ courseId: id, pageSize: 8 }),
  ]);

  if (!course) {
    notFound();
  }

  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <EntityHero
        leading={<EntityIcon icon={BookOpen} />}
        title={course.name}
        badges={
          <Badge variant={course.is_active ? "success" : "neutral"}>
            {course.is_active ? "Ativo" : "Inativo"}
          </Badge>
        }
        actions={
          <Button variant="secondary" render={<Link href={`/admin/cursos/${course.id}/editar`} />}>
            <Pencil size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            Editar
          </Button>
        }
        details={[
          { label: "Slug", value: course.slug, title: course.slug },
          { label: "Produto Eduzz", value: course.eduzz_product_id || "—" },
          {
            label: "Curso Nutror",
            value: course.nutror_course_hash || "—",
            title: course.nutror_course_hash ?? undefined,
          },
          { label: "Criado em", value: formatDatePtBr(course.created_at) },
        ]}
      />

      <StatGrid label="Situação do curso">
        <StatCard
          icon={Users}
          tone="success"
          label="Matrículas ativas"
          value={counts.active}
          hint={`${total} no total`}
        />
        <StatCard icon={AlertTriangle} tone="warning" label="Em atraso" value={counts.expired} />
        <StatCard icon={CircleSlash} tone="danger" label="Canceladas" value={counts.cancelled} />
        <StatCard icon={Users} tone="info" label="Pendentes" value={counts.pending} />
      </StatGrid>

      <div className="space-y-6">
        {course.description ? (
          <DataPanel title="Descrição">
            <p className="px-4 py-4 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
              {course.description}
            </p>
          </DataPanel>
        ) : null}
        <CourseEnrollmentsPanel courseId={course.id} enrollments={recent.items} total={total} />
      </div>
    </div>
  );
}
