import { Pencil, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityHero } from "@/components/admin/entity/entity-hero";
import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { AccessPeriodPanel } from "@/components/records/enrollment-detail/access-period-panel";
import { EnrollmentStats } from "@/components/records/enrollment-detail/enrollment-stats";
import { EnrollmentStatusBadge } from "@/components/records/enrollment-status-badge";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { getEnrollment } from "@/lib/records/enrollments/queries";
import { getEnrollmentTimeline } from "@/lib/records/enrollments/timeline";
import { getAccessInfo } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";

export default function EnrollmentDetailPage({
  params,
}: PageProps<"/admin/matriculas/[id]">) {
  return (
    <AdminRoute>
      <EnrollmentDetailContent params={params} />
    </AdminRoute>
  );
}

async function EnrollmentDetailContent({
  params,
}: Pick<PageProps<"/admin/matriculas/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const enrollment = await getEnrollment(id);

  if (!enrollment) {
    notFound();
  }

  const studentName = enrollment.student?.full_name ?? "Aluno";
  const access = getAccessInfo([{ ...enrollment, status: "active" }]);
  const timeline = getEnrollmentTimeline(enrollment.enrolled_at, enrollment.expires_at);
  const barTone = enrollment.status === "active" ? access.tone : "neutral";

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <EntityHero
        leading={<InitialsAvatar name={studentName} size="lg" className="ring-4 ring-card" />}
        eyebrow={enrollment.course?.name ?? "Curso"}
        title={studentName}
        badges={<EnrollmentStatusBadge status={enrollment.status} />}
        actions={
          <>
            <Button
              variant="secondary"
              render={<Link href={`/admin/alunos/${enrollment.student_id}`} />}
            >
              <UserRound size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
              Ver aluno
            </Button>
            <Button
              variant="secondary"
              render={<Link href={`/admin/matriculas/${enrollment.id}/editar`} />}
            >
              <Pencil size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
              Editar
            </Button>
          </>
        }
        details={[
          {
            label: "E-mail do aluno",
            value: enrollment.student?.email ?? "—",
            title: enrollment.student?.email,
          },
          {
            label: "Curso",
            value: (
              <Link
                href={`/admin/cursos/${enrollment.course_id}`}
                className="text-primary hover:underline"
              >
                {enrollment.course?.name ?? "Ver curso"}
              </Link>
            ),
            title: enrollment.course?.name,
          },
          { label: "Matriculado em", value: formatDatePtBr(enrollment.enrolled_at) },
          {
            label: "Transação Eduzz",
            value: enrollment.eduzz_transaction_id || "—",
            title: enrollment.eduzz_transaction_id ?? undefined,
          },
        ]}
      />

      <EnrollmentStats
        status={enrollment.status}
        enrolledAt={enrollment.enrolled_at}
        expiresAt={enrollment.expires_at}
        access={access}
        timeline={timeline}
      />

      <AccessPeriodPanel
        enrolledAt={enrollment.enrolled_at}
        expiresAt={enrollment.expires_at}
        tone={barTone}
        progress={timeline.progress}
      />
    </div>
  );
}
