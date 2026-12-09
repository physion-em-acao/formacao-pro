import { getInitials } from "@/lib/records/students/format";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-9 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
} as const;

export function InitialsAvatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-success-soft font-semibold tracking-tight text-success-foreground",
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
