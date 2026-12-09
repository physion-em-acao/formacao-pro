import { Radio, Send } from "lucide-react";

import { DashboardSection } from "@/components/admin/dashboard-section";
import { MetricCard } from "@/components/admin/metric-card";

interface OperationsSectionProps {
  upcomingLives: number;
  sentCampaigns: number;
}

/** Panorama informativo do que está programado ou já saiu. */
export function OperationsSection({
  upcomingLives,
  sentCampaigns,
}: OperationsSectionProps) {
  return (
    <DashboardSection
      title="Operação"
      description="Agenda de lives e comunicação já enviada."
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <MetricCard
          label="Próximas lives"
          value={upcomingLives}
          icon={Radio}
          tone="default"
          href="/admin/lancamentos"
        />
        <MetricCard
          label="Campanhas enviadas"
          value={sentCampaigns}
          icon={Send}
          tone="success"
          href="/admin/campanhas"
        />
      </div>
    </DashboardSection>
  );
}
