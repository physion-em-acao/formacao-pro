import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { StudentForm } from "@/components/records/student-form";
import {
  StudentEnrollmentsPanel,
  StudentIdentityHeader,
  StudentLatestInvoiceStrip,
  StudentPaymentsPanel,
} from "@/components/records/student-profile-panels";
import { requirePermission } from "@/lib/auth/session";
import { getStudentProfile } from "@/lib/records/students/queries";

export default function EditStudentPage({
  params,
}: PageProps<"/admin/alunos/[id]">) {
  return (
    <AdminRoute>
      <EditStudentContent params={params} />
    </AdminRoute>
  );
}

async function EditStudentContent({
  params,
}: Pick<PageProps<"/admin/alunos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const profile = await getStudentProfile(id);

  if (!profile) {
    notFound();
  }

  const { student } = profile;

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader
        title={student.full_name}
        description="Perfil operacional do aluno — fatura, acesso e cadastro."
      />

      <StudentIdentityHeader profile={profile} />
      <StudentLatestInvoiceStrip profile={profile} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <StudentEnrollmentsPanel profile={profile} />
        <StudentPaymentsPanel profile={profile} />
      </div>

      <section className="mt-8 mb-10">
        <details className="group overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-panel">
          <summary className="cursor-pointer list-none px-5 py-4 transition-colors hover:bg-surface-elevated/40 marker:content-none sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-medium tracking-tight text-foreground">
                  Editar cadastro
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Atualize dados pessoais, endereço e preferências de contato.
                </p>
              </div>
              <span className="inline-flex h-9 shrink-0 items-center rounded-xl border border-border-subtle bg-surface-elevated/60 px-3 text-xs font-medium text-foreground">
                <span className="group-open:hidden">Abrir formulário</span>
                <span className="hidden group-open:inline">Recolher</span>
              </span>
            </div>
          </summary>
          <div className="border-t border-border-subtle bg-surface-elevated/20 px-5 py-6 sm:px-6 sm:py-7">
            <StudentForm student={student} embedded />
          </div>
        </details>
      </section>
    </div>
  );
}
