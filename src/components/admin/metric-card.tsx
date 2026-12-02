import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  className?: string;
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  className,
}: MetricCardProps) {
  return (
    <Card size="sm" className={cn("min-h-[7.5rem]", className)}>
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <CardDescription className="text-xs tracking-wide uppercase">
            {label}
          </CardDescription>
          {Icon ? (
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Icon
                size={ICON_SIZE.md}
                strokeWidth={ICON_STROKE}
                absoluteStrokeWidth
              />
            </span>
          ) : null}
        </div>
        <div className="flex items-end justify-between gap-2">
          <CardTitle className="text-[1.75rem] leading-none font-semibold tracking-tight md:text-[2rem]">
            {value}
          </CardTitle>
          {trend ? (
            <Badge
              variant={
                trend.direction === "up"
                  ? "success"
                  : trend.direction === "down"
                    ? "destructive"
                    : "neutral"
              }
              className="gap-1"
            >
              {trend.direction === "up" ? (
                <TrendingUp size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} />
              ) : trend.direction === "down" ? (
                <TrendingDown size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} />
              ) : null}
              {trend.value}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
    </Card>
  );
}
