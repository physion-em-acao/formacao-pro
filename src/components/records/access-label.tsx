import type { AccessInfo, AccessTone } from "@/lib/records/students/access";
import { cn } from "@/lib/utils";

const TONE_TEXT: Record<AccessTone, string> = {
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  danger: "text-destructive",
  neutral: "text-muted-foreground",
};

/** Texto relativo do acesso ("faltam 12 dias", "vencido há 3 dias") colorido pelo risco. */
export function AccessLabel({
  access,
  className,
}: {
  access: AccessInfo;
  className?: string;
}) {
  return (
    <span className={cn("font-medium", TONE_TEXT[access.tone], className)}>
      {access.label}
    </span>
  );
}
