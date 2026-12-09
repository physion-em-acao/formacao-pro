import type { LucideIcon } from "lucide-react";
import { Mail, MessageCircle, Pencil, Phone } from "lucide-react";
import Link from "next/link";

import { EntityHero } from "@/components/admin/entity/entity-hero";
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
}: {
  href: string;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={label}
      title={label}
      render={<a href={href} />}
    >
      <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
    </Button>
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
    <EntityHero
      leading={<InitialsAvatar name={student.full_name} size="lg" className="ring-4 ring-card" />}
      title={student.full_name}
      badges={
        <>
          {status ? (
            <EnrollmentStatusBadge status={status} />
          ) : (
            <Badge variant="neutral">Sem matrícula</Badge>
          )}
          {communicationBadge(student)}
        </>
      }
      actions={
        <>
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
        </>
      }
      details={[
        { label: "E-mail", value: student.email, title: student.email },
        {
          label: "Telefone",
          value: <span className="tabular-nums">{formatPhone(student.phone)}</span>,
        },
        { label: "CPF", value: <span className="tabular-nums">{formatCpf(student.cpf)}</span> },
        {
          label: "Endereço",
          value: address ?? "Não informado",
          title: address ?? undefined,
        },
      ]}
    />
  );
}
