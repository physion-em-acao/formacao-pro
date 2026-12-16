import type { ReportBreakdown as Breakdown } from "@/lib/reports/types";

const percent = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 });

/** Distribuição em barras horizontais; a maior faixa ocupa a largura toda. */
export function ReportBreakdown({ breakdown }: { breakdown?: Breakdown }) {
  if (!breakdown) return null;
  const total = breakdown.items.reduce((sum, item) => sum + item.value, 0);
  const max = Math.max(1, ...breakdown.items.map((item) => item.value));

  return (
    <section className="mb-5 rounded-2xl border border-border-subtle bg-card p-4 shadow-panel md:mb-6 md:p-5">
      <h2 className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
        {breakdown.title}
      </h2>
      <ul className="mt-3 space-y-2.5">
        {breakdown.items.map((item) => (
          <li key={item.label} className="grid grid-cols-[7.75rem_1fr_auto] items-center gap-3 text-sm md:grid-cols-[9rem_1fr_6rem]">
            <span className="truncate text-foreground">{item.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-hover">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </span>
            <span className="text-right text-muted-foreground tabular-nums">
              <span className="font-medium text-foreground">{item.value}</span>
              {total ? ` · ${percent.format(item.value / total)}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
