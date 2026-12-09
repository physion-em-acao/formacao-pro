import { DataPanel } from "@/components/admin/data-panel";
import { AccessProgressBar } from "@/components/records/access-progress-bar";
import type { AccessTone } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";

export function AccessPeriodPanel({
  enrolledAt,
  expiresAt,
  tone,
  progress,
}: {
  enrolledAt: string;
  expiresAt: string | null;
  tone: AccessTone;
  progress: number | null;
}) {
  return (
    <DataPanel title="Período de acesso" description="Quanto do período de acesso já foi consumido.">
      <div className="space-y-3 px-4 py-4">
        {progress !== null ? (
          <>
            <p className="text-sm text-foreground tabular-nums">
              <span className="font-semibold">{progress}%</span>{" "}
              <span className="text-muted-foreground">do período consumido</span>
            </p>
            <AccessProgressBar
              progress={progress}
              tone={tone}
              startIso={enrolledAt}
              endIso={expiresAt}
              size="md"
            />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Desde {formatDatePtBr(enrolledAt)} · sem data de expiração
          </p>
        )}
        <dl className="grid gap-4 border-t border-border-subtle/70 pt-3 sm:grid-cols-2">
          <div>
            <dt className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">Início</dt>
            <dd className="mt-1 text-sm text-foreground tabular-nums">{formatDatePtBr(enrolledAt)}</dd>
          </div>
          <div>
            <dt className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">Fim</dt>
            <dd className="mt-1 text-sm text-foreground tabular-nums">
              {expiresAt ? formatDatePtBr(expiresAt) : "Sem expiração"}
            </dd>
          </div>
        </dl>
      </div>
    </DataPanel>
  );
}
