import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { Student } from "@/lib/records/students/queries";

/** Topo da edição — mesma identidade visual do perfil, com volta explícita. */
export function EditHeader({ student }: { student: Student }) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-panel">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-success-soft/60 via-success-soft/15 to-transparent"
      />
      <div className="relative flex items-center gap-4 p-5 sm:p-6">
        <InitialsAvatar name={student.full_name} size="lg" className="ring-4 ring-card" />
        <div className="min-w-0">
          <Link
            href={`/admin/alunos/${student.id}`}
            className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
          >
            <ArrowLeft size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            Voltar ao perfil
          </Link>
          <h1 className="mt-1 truncate text-[1.5rem] leading-tight font-semibold tracking-tight text-foreground md:text-[1.75rem]">
            Editar cadastro
          </h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {student.full_name} · {student.email}
          </p>
        </div>
      </div>
    </section>
  );
}
