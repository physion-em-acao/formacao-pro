import type { LucideIcon } from "lucide-react";
import { Mail, MessageCircle, Pencil, Phone } from "lucide-react";
import Link from "next/link";

import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { EnrollmentStatusBadge } from "@/components/records/enrollment-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import {
  formatCpf,
  formatPhone,
  formatStudentAddress,
  toTelHref,
  toWhatsAppHref,
} from "@/lib/records/students/format";
import type { Student } from "@/lib/records/students/queries";
import type { EnrollmentStatus } from "@/types/database";

function communicationBadge(student: Student) {
  if (student.email_bounced_at) {
    return <Badge variant="destructive">E-mail inválido</Badge>;
  }
  if (student.unsubscribed_at) {
    return <Badge variant="neutral">Descadastrado</Badge>;
  }
  if (student.email_opt_in) {
    return <Badge variant="info">Recebe e-mails</Badge>;
  }
  return <Badge variant="neutral">Sem e-mail marketing</Badge>;
}

function IconAction({
  href,
  icon: Icon,
  label,
  external = false,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={label}
      title={label}
      render={
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noreferrer" } : undefined)}
        />
      }
    >
      <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
    </Button>
  );
}

function Detail({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 truncate text-sm text-foreground">{children}</dd>
    </div>
  );
}

/** Cabeçalho do perfil: identidade, situação, ações de contato e dados-chave. */
export function ProfileHero({
  student,
  status,
}: {
  student: Student;
  status: EnrollmentStatus | null;
}) {
  const whatsappHref = toWhatsAppHref(student.phone);
  const telHref = toTelHref(student.phone);
  const address = formatStudentAddress(student);

  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-panel">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-success-soft/60 via-success-soft/15 to-transparent"
      />

      <div className="relative flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <InitialsAvatar
            name={student.full_name}
            size="lg"
            className="ring-4 ring-card"
          />
          <div className="min-w-0">
            <h1 className="truncate text-[1.5rem] leading-tight font-semibold tracking-tight text-foreground md:text-[1.75rem]">
              {student.full_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {status ? (
                <EnrollmentStatusBadge status={status} />
              ) : (
                <Badge variant="neutral">Sem matrícula</Badge>
              )}
              {communicationBadge(student)}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {whatsappHref ? (
            <Button
              variant="outline"
              render={<a href={whatsappHref} target="_blank" rel="noreferrer" />}
            >
              <MessageCircle size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
              WhatsApp
            </Button>
          ) : null}
          <IconAction href={`mailto:${student.email}`} icon={Mail} label="Enviar e-mail" />
          {telHref ? <IconAction href={telHref} icon={Phone} label="Ligar" /> : null}
          <Button
            variant="secondary"
            render={<Link href={`/admin/alunos/${student.id}/editar`} />}
          >
            <Pencil size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            Editar
          </Button>
        </div>
      </div>

      <dl className="relative grid gap-x-8 gap-y-4 border-t border-border-subtle/70 px-5 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_auto_auto_minmax(0,1.6fr)]">
        <Detail label="E-mail">
          <span title={student.email}>{student.email}</span>
        </Detail>
        <Detail label="Telefone">
          <span className="tabular-nums">{formatPhone(student.phone)}</span>
        </Detail>
        <Detail label="CPF">
          <span className="tabular-nums">{formatCpf(student.cpf)}</span>
        </Detail>
        <Detail label="Endereço">
          <span title={address ?? undefined}>{address ?? "Não informado"}</span>
        </Detail>
      </dl>
    </section>
  );
}
