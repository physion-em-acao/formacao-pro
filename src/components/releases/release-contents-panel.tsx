import { ExternalLink, Library } from "lucide-react";

import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import { Badge } from "@/components/ui/badge";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { ReleaseContent } from "@/lib/releases/queries";
import { CONTENT_TYPE_LABELS } from "@/lib/releases/schemas";

export function ReleaseContentsPanel({ contents }: { contents: ReleaseContent[] }) {
  return (
    <DataPanel title="Conteúdos" description="Aulas e materiais vinculados a este lançamento.">
      {contents.length === 0 ? (
        <ListEmptyState
          compact
          icon={Library}
          title="Nenhum conteúdo vinculado"
          message="Cadastre aulas ou materiais e associe-os a este lançamento."
          action={{ href: "/admin/conteudos/novo", label: "Novo conteúdo" }}
        />
      ) : (
        <ul className="divide-y divide-border-subtle/70">
          {contents.map((content) => (
            <li key={content.id}>
              <a
                href={content.content_url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Abrir link: ${content.title}`}
                className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{content.title}</p>
                    <Badge variant="secondary">{CONTENT_TYPE_LABELS[content.content_type]}</Badge>
                  </div>
                  {content.description ? (
                    <p className="truncate text-xs text-muted-foreground">{content.description}</p>
                  ) : null}
                </div>
                <ExternalLink
                  aria-hidden
                  size={ICON_SIZE.sm}
                  strokeWidth={ICON_STROKE}
                  absoluteStrokeWidth
                  className="shrink-0 text-muted-foreground"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </DataPanel>
  );
}
