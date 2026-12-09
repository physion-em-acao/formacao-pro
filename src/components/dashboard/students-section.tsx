import Link from "next/link";
import { AlertTriangle, CircleSlash, Clock3, Users } from "lucide-react";

import { DashboardSection } from "@/components/admin/dashboard-section";
import { DataPanel } from "@/components/admin/data-panel";
import { MetricCard } from "@/components/admin/metric-card";
import {
  type CourseEnrollmentPoint,
  EnrollmentsByCourseChart,
} from "@/components/charts/enrollments-by-course-chart";
import { Button } from "@/components/ui/button";
import type { EnrollmentStatusCounts } from "@/lib/records/enrollments/queries";

interface StudentsSectionProps {
  students: EnrollmentStatusCounts;
  enrollments: EnrollmentStatusCounts;
  byCourse: CourseEnrollmentPoint[];
}

function plural(count: number, singular: string, pluralForm: string) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** Saúde da base: alunos por status e onde estão matriculados. */
export function StudentsSection({
  students,
  enrollments,
  byCourse,
}: StudentsSectionProps) {
  return (
    <DashboardSection
      title="Base de alunos"
      description={`${plural(enrollments.active, "matrícula ativa", "matrículas ativas")} em ${plural(students.active, "aluno", "alunos")}.`}
      action={
        <Button variant="ghost" render={<Link href="/admin/alunos" />}>
          Ver alunos
        </Button>
      }
    >
      <div className="grid items-stretch gap-4 xl:grid-cols-[1fr_1.35fr]">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <MetricCard
            label="Ativos"
            value={students.active}
            icon={Users}
            tone="success"
            href="/admin/alunos?matricula=active"
          />
          <MetricCard
            label="Em atraso"
            value={students.expired}
            icon={AlertTriangle}
            tone="warning"
            href="/admin/alunos?matricula=expired"
          />
          <MetricCard
            label="Cancelados"
            value={students.cancelled}
            icon={CircleSlash}
            tone="danger"
            href="/admin/alunos?matricula=cancelled"
          />
          <MetricCard
            label="Pendentes"
            value={students.pending}
            icon={Clock3}
            tone="info"
            href="/admin/alunos?matricula=pending"
          />
        </div>

        <DataPanel
          className="h-full"
          title="Matrículas ativas por curso"
          description="Distribuição atual entre as formações."
        >
          <div className="min-h-[16rem] flex-1 p-4 pt-2">
            <EnrollmentsByCourseChart data={byCourse} />
          </div>
        </DataPanel>
      </div>
    </DashboardSection>
  );
}
