import { FileSpreadsheet, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";

interface ReportExportButtonsProps {
  reportId: string;
  periodKey: string | null;
}

function exportHref(reportId: string, format: "pdf" | "xlsx", periodKey: string | null) {
  const params = new URLSearchParams({ formato: format });
  if (periodKey) params.set("mes", periodKey);
  return `/admin/relatorios/${reportId}/exportar?${params}`;
}

export function ReportExportButtons({ reportId, periodKey }: ReportExportButtonsProps) {
  return (
    <>
      <Button
        variant="secondary"
        className="gap-2"
        render={<a href={exportHref(reportId, "pdf", periodKey)} download />}
      >
        <FileText size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        Exportar PDF
      </Button>
      <Button
        className="gap-2"
        render={<a href={exportHref(reportId, "xlsx", periodKey)} download />}
      >
        <FileSpreadsheet size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        Exportar Excel
      </Button>
    </>
  );
}
