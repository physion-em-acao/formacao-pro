import { Banknote, CalendarRange } from "lucide-react";

import { DashboardSection } from "@/components/admin/dashboard-section";
import { DataPanel } from "@/components/admin/data-panel";
import { MetricCard } from "@/components/admin/metric-card";
import { EnrollmentEvolutionChart } from "@/components/charts/enrollment-evolution-chart";
import { SalesOriginChart } from "@/components/charts/sales-origin-chart";
import { RecentBuyersPanel } from "@/components/dashboard/recent-buyers-panel";
import type { EnrollmentEvolutionSeries } from "@/lib/records/enrollments/evolution-types";
import type { RecentBuyer } from "@/lib/records/enrollments/recent-buyers";
import {
  formatSaleBrl,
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
}

/** Tudo sobre dinheiro: volume, tendência, origem e quem acabou de comprar. */
export function SalesSection({
  totals,
  byOrigin,
  evolution,
  recentBuyers,
}: SalesSectionProps) {
  return (
    <DashboardSection
      title="Vendas"
      description="Receita, tendência e origem sincronizadas da Eduzz."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <MetricCard
            label="Total de vendas"
            value={formatSaleBrl(totals.totalCents)}
            icon={Banknote}
            tone="default"
            emphasis
          />
          <MetricCard
            label="Vendas do mês"
            value={formatSaleBrl(totals.monthCents)}
            icon={CalendarRange}
            tone="success"
            emphasis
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
