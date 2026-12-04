"use client";

import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ListEmptyState } from "@/components/admin/list-empty-state";

export interface CourseEnrollmentPoint {
  course_id: string;
  course_name: string;
  total: number;
}

interface EnrollmentsByCourseChartProps {
  data: CourseEnrollmentPoint[];
}

export function EnrollmentsByCourseChart({
  data,
}: EnrollmentsByCourseChartProps) {
  if (data.length === 0) {
    return (
      <ListEmptyState
        icon={BarChart3}
        title="Sem distribuição por curso"
        message="Cadastre cursos e matrículas para ver a distribuição."
        action={{ href: "/admin/cursos/novo", label: "Novo curso" }}
      />
    );
  }

  const chartData = data.map((item) => ({
    name:
      item.course_name.length > 18
        ? `${item.course_name.slice(0, 18)}…`
        : item.course_name,
    fullName: item.course_name,
    total: item.total,
  }));

  const max = Math.max(...chartData.map((item) => item.total));

  return (
    <div className="h-full min-h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid
            stroke="var(--border-subtle)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "var(--surface-hover)", opacity: 0.55 }}
            contentStyle={{
              background: "var(--surface-elevated)",
              border: "1px solid var(--border-default)",
              borderRadius: 12,
              color: "var(--text-primary)",
              fontSize: 12,
              boxShadow: "var(--shadow-tooltip)",
            }}
            labelFormatter={(_, payload) =>
              (payload?.[0]?.payload as { fullName?: string } | undefined)
                ?.fullName ?? ""
            }
            formatter={(value) => [`${value}`, "Matrículas"]}
          />
          <Bar dataKey="total" radius={[10, 10, 4, 4]} maxBarSize={48}>
            {chartData.map((entry) => (
              <Cell
                key={entry.fullName}
                fill={
                  entry.total === max
                    ? "var(--accent-primary)"
                    : "var(--chart-bar-muted)"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
