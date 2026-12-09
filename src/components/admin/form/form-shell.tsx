"use client";

import Link from "next/link";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FormShellProps {
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  children: React.ReactNode;
  backHref: string;
  /** Rótulo do botão principal (ex.: "Salvar alterações", "Criar curso"). */
  submitLabel: string;
  pending: boolean;
  isDirty: boolean;
  /** Em edição, salvar só habilita com alterações. */
  isEdit: boolean;
  rootError?: string;
  /** Texto do rodapé quando ainda não há alterações em um cadastro novo. */
  createHint?: string;
  /** Ações extras à esquerda do Cancelar (ex.: "Salvar rascunho"). */
  extraActions?: React.ReactNode;
  submitDisabled?: boolean;
  className?: string;
}

/** Contêiner padrão de formulários admin: seções em cartões + barra de ações flutuante. */
export function FormShell({
  onSubmit,
  children,
  backHref,
  submitLabel,
  pending,
  isDirty,
  isEdit,
  rootError,
  createHint = "Preencha os dados",
  extraActions,
  submitDisabled = false,
  className,
}: FormShellProps) {
  const status = isDirty
    ? "Alterações não salvas"
    : isEdit
      ? "Nenhuma alteração"
      : createHint;

  return (
    <form onSubmit={onSubmit} noValidate className={cn("mx-auto w-full max-w-4xl", className)}>
      <div className="space-y-5">
        {rootError ? (
          <Alert variant="destructive">
            <AlertDescription>{rootError}</AlertDescription>
          </Alert>
        ) : null}
        {children}
      </div>

      <footer
        className={cn(
          "sticky bottom-4 z-10 mt-6 flex flex-col gap-3 rounded-2xl border bg-card/95 px-5 py-3.5 shadow-panel backdrop-blur-md transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-6",
          isDirty ? "border-warning/40" : "border-border-subtle",
        )}
      >
        <p className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
          <span
            aria-hidden
            className={cn("size-2 rounded-full", isDirty ? "bg-warning" : "bg-muted-foreground/40")}
          />
          {status}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button variant="ghost" className="h-11 sm:h-10" render={<Link href={backHref} />}>
            Cancelar
          </Button>
          {extraActions}
          <Button
            type="submit"
            className="h-11 sm:h-10"
            disabled={pending || submitDisabled || (isEdit && !isDirty)}
          >
            {pending ? "Salvando…" : submitLabel}
          </Button>
        </div>
      </footer>
    </form>
  );
}
