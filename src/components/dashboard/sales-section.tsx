import { Banknote, CalendarRange } from "lucide-react";

import { DashboardSection } from "@/components/admin/dashboard-section";
import { DataPanel } from "@/components/admin/data-panel";
import { MetricCard, type MetricIcon } from "@/components/admin/metric-card";
import { InstagramIcon, MetaIcon } from "@/components/brand/social-icons";
import { EnrollmentEvolutionChart } from "@/components/charts/enrollment-evolution-chart";
import { SalesOriginChart } from "@/components/charts/sales-origin-chart";
import {
  SalesCourseFilter,
  type SalesCourseFilterOption,
} from "@/components/dashboard/sales-course-filter";
import { RecentBuyersPanel } from "@/components/dashboard/recent-buyers-panel";
import type { EnrollmentEvolutionSeries } from "@/lib/records/enrollments/evolution-types";
import type { RecentBuyer } from "@/lib/records/enrollments/recent-buyers";
import {
  formatSaleBrl,
  type SalesChannelMonth,
  type SalesOriginPoint,
  type SalesTotals,
} from "@/lib/records/enrollments/sales-types";

const CHART_PANEL_CLASS =
  "overflow-hidden border-border-subtle/80 bg-gradient-to-b from-card to-bg-secondary/40";

interface SalesSectionProps {
  totals: SalesTotals;
  byOrigin: SalesOriginPoint[];
  evolution: EnrollmentEvolutionSeries;
  recentBuyers: RecentBuyer[];
  courses: SalesCourseFilterOption[];
  selectedCourseId: string;
}

function salesCountHint(count: number): string {
  return count === 1 ? "1 venda no mês" : `${count} vendas no mês`;
}

function ChannelMonthCard({
  label,
  channel,
  icon,
  tone,
}: {
  label: string;
  channel: SalesChannelMonth;
  icon: MetricIcon;
  tone: "info" | "warning";
}) {
  return (
    <MetricCard
      label={label}
      value={formatSaleBrl(channel.amountCents)}
      hint={salesCountHint(channel.count)}
      icon={icon}
      tone={tone}
    />
  );
}

/** Tudo sobre dinheiro: volume, tendência, origem e quem acabou de comprar. */
export function SalesSection({
  totals,
  byOrigin,
  evolution,
  recentBuyers,
  courses,
  selectedCourseId,
}: SalesSectionProps) {
  const selectedCourse = courses.find((course) => course.id === selectedCourseId);
  const scopeLabel = selectedCourse?.name ?? "Todos os cursos";

  return (
    <DashboardSection
      title="Vendas"
      description={`${scopeLabel} · receita, tendência e origem sincronizadas da Eduzz.`}
    >
      <div className="space-y-4">
        {courses.length > 1 ? (
          <SalesCourseFilter value={selectedCourseId} courses={courses} />
        ) : null}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <MetricCard
            label="Total de vendas"
            value={formatSaleBrl(totals.totalCents)}
            icon={Banknote}
            tone="default"
          />
          <MetricCard
            label="Vendas do mês"
            value={formatSaleBrl(totals.monthCents)}
            icon={CalendarRange}
            tone="success"
          />
          <ChannelMonthCard
            label="Instagram no mês"
            channel={totals.monthInstagram}
            icon={InstagramIcon}
            tone="info"
          />
          <ChannelMonthCard
            label="Meta no mês"
            channel={totals.monthMeta}
            icon={MetaIcon}
            tone="warning"
          />
        </div>

        <DataPanel className={CHART_PANEL_CLASS}>
          <EnrollmentEvolutionChart series={evolution} />
        </DataPanel>

        <div className="grid items-stretch gap-4 xl:grid-cols-2">
          <DataPanel className={`h-full ${CHART_PANEL_CLASS}`}>
            <SalesOriginChart data={byOrigin} />
          </DataPanel>
          <RecentBuyersPanel className="h-full" buyers={recentBuyers} />
        </div>
      </div>
    </DashboardSection>
  );
}
