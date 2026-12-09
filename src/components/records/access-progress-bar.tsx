import type { AccessTone } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";
import { cn } from "@/lib/utils";

const BAR_TONE: Record<AccessTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  neutral: "bg-muted-foreground/40",
};

/** Barra do período de acesso consumido, com datas de início e fim abaixo. */
export function AccessProgressBar({
  progress,
  tone,
  startIso,
  endIso,
  size = "sm",
}: {
  progress: number;
  tone: AccessTone;
  startIso: string;
  endIso: string | null;
  size?: "sm" | "md";
}) {
  return (
    <div className="space-y-2">
      <div
        role="progressbar"
        aria-label="Período de acesso consumido"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          "overflow-hidden rounded-full bg-muted/70",
          size === "md" ? "h-2.5" : "h-1.5",
        )}
      >
        <div
          className={cn("h-full rounded-full", BAR_TONE[tone])}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
        <span>{formatDatePtBr(startIso)}</span>
        <span>{formatDatePtBr(endIso)}</span>
      </div>
    </div>
  );
}
