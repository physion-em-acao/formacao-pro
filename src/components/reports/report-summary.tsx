import { formatReportCell } from "@/lib/reports/format";
import type { ReportSummaryItem } from "@/lib/reports/types";
import { cn } from "@/lib/utils";

const DESKTOP_COLS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};

/**
 * Um único painel de indicadores. Mobile: 2 colunas e, com quantidade ímpar,
 * o primeiro ocupa a linha toda (sem célula órfã). Desktop: uma coluna por indicador.
 */
export function ReportSummary({ summary }: { summary: ReportSummaryItem[] }) {
  if (summary.length === 0) return null;
  const heroSpans = summary.length % 2 === 1;

  return (
    <section
      aria-label="Resumo"
      className={cn(
        "mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border-subtle bg-border-subtle shadow-panel md:mb-6",
        DESKTOP_COLS[Math.min(summary.length, 5)],
      )}
    >
      {summary.map((item, index) => {
        const isHero = index === 0;
        return (
          <div
            key={item.label}
            className={cn(
              "bg-card px-4 py-3.5 md:px-5 md:py-4",
              isHero && heroSpans && "col-span-2 md:col-span-1",
            )}
          >
            <p className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
              {item.label}
            </p>
            <p
              className={cn(
                "mt-1.5 leading-none font-semibold tracking-tight tabular-nums",
                isHero ? "text-[1.75rem] text-primary" : "text-xl text-foreground md:text-[1.75rem]",
              )}
            >
              {formatReportCell(item.value, item.type)}
            </p>
          </div>
        );
      })}
    </section>
  );
}
