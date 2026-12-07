import { Eye, ExternalLink } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

type ListDetailButtonProps = {
  href: string;
  className?: string;
  external?: boolean;
  label?: string;
};

/** CTA padrão das listagens: abre a página de detalhe/edição do registro. */
export function ListDetailButton({
  href,
  className,
  external = false,
  label = "Detalhe",
}: ListDetailButtonProps) {
  const Icon = external ? ExternalLink : Eye;

  return (
    <Button
      variant="secondary"
      size="sm"
      className={cn("gap-1.5", className)}
      render={
        <Link
          href={href}
          {...(external ? { target: "_blank", rel: "noreferrer" } : undefined)}
        />
      }
    >
      <Icon size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      {label}
    </Button>
  );
}
