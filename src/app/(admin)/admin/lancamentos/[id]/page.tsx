import {
  CalendarClock,
  CalendarDays,
  ExternalLink,
  Library,
  Megaphone,
  Pencil,
  Send,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { EntityHero, EntityIcon } from "@/components/admin/entity/entity-hero";
import { StatCard, StatGrid } from "@/components/admin/entity/stat-card";
import { ReleaseCommunicationsPanel } from "@/components/releases/release-communications-panel";
import { ReleaseContentsPanel } from "@/components/releases/release-contents-panel";
import {
  describeDaysUntilLive,
  formatInTimezone,
  formatTimezoneLabel,
  RELEASE_STATUS_TONE,
} from "@/components/releases/release-format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import {
  getMonthlyRelease,
  listReleaseCommunications,
  listReleaseContents,
  type MonthlyReleaseListItem,
} from "@/lib/releases/queries";
import { RELEASE_STATUS_LABELS } from "@/lib/releases/schemas";

export default function ReleaseDetailPage({
  params,
}: PageProps<"/admin/lancamentos/[id]">) {
  return (
    <AdminRoute>
      <ReleaseDetailContent params={params} />
    </AdminRoute>
  );
}

function TextPanel({ title, text }: { title: string; text: string | null }) {
  if (!text?.trim()) return null;
  return (
    <DataPanel title={title}>
      <p className="px-4 py-4 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
        {text}
      </p>
    </DataPanel>
  );
}

function ReleaseActions({ release }: { release: MonthlyReleaseListItem }) {
  const links = [
    { href: release.live_url, label: "Abrir transmissão" },
    { href: release.recording_url, label: "Ver gravação" },
  ].filter((link): link is { href: string; label: string } => Boolean(link.href?.trim()));

  return (
    <>
      {links.map((link) => (
        <Button
          key={link.label}
          variant="outline"
          render={<a href={link.href} target="_blank" rel="noreferrer" />}
        >
          <ExternalLink size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
          {link.label}
        </Button>
      ))}
      <Button
        variant="secondary"
        render={<Link href={`/admin/lancamentos/${release.id}/editar`} />}
      >
        <Pencil size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        Editar
      </Button>
    </>
  );
}

async function ReleaseDetailContent({
  params,
}: Pick<PageProps<"/admin/lancamentos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const [release, communications, contents] = await Promise.all([
    getMonthlyRelease(id),
    listReleaseCommunications(id),
    listReleaseContents(id),
  ]);

  if (!release) notFound();

  const sent = communications.filter((item) => item.status === "sent").length;
  const canceled = communications.filter((item) => item.status === "canceled").length;
  const daysUntilLive = describeDaysUntilLive(release.live_at);
  const courseName = release.course?.name ?? "—";

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <EntityHero
        leading={<EntityIcon icon={CalendarDays} />}
        eyebrow={release.course?.name}
        title={release.title}
        badges={
          <Badge variant={RELEASE_STATUS_TONE[release.status]}>
            {RELEASE_STATUS_LABELS[release.status]}
          </Badge>
        }
        actions={<ReleaseActions release={release} />}
        details={[
          { label: "Data da live", value: formatInTimezone(release.live_at, release.timezone) },
          { label: "Fuso", value: formatTimezoneLabel(release.timezone), title: release.timezone },
          { label: "Professor", value: release.professor || "—" },
          { label: "Curso", value: courseName, title: courseName },
        ]}
      />

      <StatGrid label="Situação do lançamento">
        <StatCard
          icon={Megaphone}
          tone="info"
          label="Comunicações planejadas"
          value={communications.length}
          hint={canceled > 0 ? `${canceled} canceladas` : undefined}
        />
        <StatCard icon={Send} tone="success" label="Comunicações enviadas" value={sent} />
        <StatCard icon={Library} label="Conteúdos vinculados" value={contents.length} />
        <StatCard icon={CalendarClock} tone="warning" label="Dias até a live" value={daysUntilLive} />
      </StatGrid>

      <div className="space-y-6">
        <TextPanel title="Descrição" text={release.description} />
        <TextPanel title="Conteúdo programático" text={release.syllabus} />
        <ReleaseCommunicationsPanel communications={communications} timezone={release.timezone} />
        <ReleaseContentsPanel contents={contents} />
      </div>
    </div>
  );
}
