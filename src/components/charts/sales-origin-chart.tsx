"use client";

import { MapPinned } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { ListEmptyState } from "@/components/admin/list-empty-state";
import { Badge } from "@/components/ui/badge";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import {
  formatSaleBrl,
  type SalesOriginPoint,
} from "@/lib/records/enrollments/sales-types";

const ORIGIN_COLORS = [
  "var(--success)",
  "var(--info)",
  "var(--accent-primary)",
  "var(--warning)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

interface SalesOriginChartProps {
  data: SalesOriginPoint[];
}

export function SalesOriginChart({ data }: SalesOriginChartProps) {
  const totalCount = data.reduce((sum, item) => sum + item.count, 0);
  const totalAmount = data.reduce((sum, item) => sum + item.amountCents, 0);
  const chartData = data.map((item, index) => ({
    ...item,
    name: item.origin,
    value: item.count,
    color: ORIGIN_COLORS[index % ORIGIN_COLORS.length],
  }));

  if (chartData.length === 0) {
    return (
      <ListEmptyState
        icon={MapPinned}
        title="Sem origem registrada"
        message="Ainda não há vendas pagas com atribuição de origem para exibir."
        action={{ href: "/admin/matriculas", label: "Ver matrículas" }}
      />
    );
  }

  return (
    <div className="@container space-y-4 p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-info-soft text-info-foreground">
          <MapPinned
            size={ICON_SIZE.md}
            strokeWidth={ICON_STROKE}
            absoluteStrokeWidth
          />
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">
            Origem das vendas
          </h3>
          <p className="text-sm text-muted-foreground">
            UTM e afiliados sincronizados da Eduzz · {totalCount} venda
            {totalCount === 1 ? "" : "s"} · {formatSaleBrl(totalAmount)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 @xl:grid-cols-[minmax(0,14rem)_1fr] @xl:items-center">
        <div className="relative mx-auto h-56 w-full max-w-xs">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="68%"
                outerRadius="88%"
                paddingAngle={3}
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "var(--surface-elevated)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 12,
                  color: "var(--text-primary)",
                  fontSize: 12,
                  boxShadow: "var(--shadow-tooltip)",
                }}
                formatter={(value, _name, item) => {
                  const payload = item?.payload as SalesOriginPoint | undefined;
                  const amount = payload
                    ? formatSaleBrl(payload.amountCents)
                    : "";
                  return [`${value} · ${amount}`, "Vendas"];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
              Origens
            </p>
            <p className="text-2xl font-semibold text-foreground">
              {chartData.length}
            </p>
          </div>
        </div>

        <ul className="space-y-2">
          {chartData.map((item) => {
            const share =
              totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;
            return (
              <li
                key={item.origin}
                className="flex items-center justify-between gap-3 rounded-xl bg-surface/60 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: item.color }}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.origin}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatSaleBrl(item.amountCents)} · {share}%
                    </p>
                  </div>
                </div>
                <Badge variant="secondary">{item.count}</Badge>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
