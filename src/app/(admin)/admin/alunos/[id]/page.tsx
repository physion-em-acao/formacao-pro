import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EnrollmentsPanel } from "@/components/records/student-profile/enrollments-panel";
import { PaymentsPanel } from "@/components/records/student-profile/payments-panel";
import { ProfileHero } from "@/components/records/student-profile/profile-hero";
import { SituationStrip } from "@/components/records/student-profile/situation-strip";
import { requirePermission } from "@/lib/auth/session";
import { getStudentProfile } from "@/lib/records/students/queries";
import { getStudentSituation } from "@/lib/records/students/situation";

export default function StudentDetailPage({
  params,
}: PageProps<"/admin/alunos/[id]">) {
  return (
    <AdminRoute>
      <StudentDetailContent params={params} />
    </AdminRoute>
  );
}

async function StudentDetailContent({
  params,
}: Pick<PageProps<"/admin/alunos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const profile = await getStudentProfile(id);

  if (!profile) {
    notFound();
  }

  const { student } = profile;
  const situation = getStudentSituation(profile);

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <ProfileHero student={student} status={situation.status} />

      <SituationStrip
        situation={situation}
        paymentsAvailable={profile.paymentsAvailable}
        enrollmentCount={profile.enrollments.length}
      />

      <div className="space-y-6">
        <EnrollmentsPanel enrollments={profile.enrollments} />
        <PaymentsPanel
          payments={profile.payments}
          available={profile.paymentsAvailable}
        />
      </div>
    </div>
  );
}
