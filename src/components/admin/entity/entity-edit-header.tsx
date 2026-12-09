import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { HeroGlow } from "@/components/admin/entity/entity-hero";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";

/** Topo das páginas de edição/criação — mesma identidade do detalhe, com volta explícita. */
export function EntityEditHeader({
  leading,
  title,
  subtitle,
  backHref,
  backLabel = "Voltar",
}: {
  leading: React.ReactNode;
  title: string;
  subtitle?: string;
  backHref: string;
  backLabel?: string;
}) {
  return (
    <section className="relative mx-auto mb-6 w-full max-w-4xl overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-panel">
      <HeroGlow />
      <div className="relative flex items-center gap-4 p-5 sm:p-6">
        {leading}
        <div className="min-w-0">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:text-primary focus-visible:outline-none"
          >
            <ArrowLeft size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
            {backLabel}
          </Link>
          <h1 className="mt-1 truncate text-[1.5rem] leading-tight font-semibold tracking-tight text-foreground md:text-[1.75rem]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 truncate text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
