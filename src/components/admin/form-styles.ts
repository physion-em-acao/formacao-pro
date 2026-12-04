/** Superfície base de formulários/painéis de edição. */
export const formSurfaceBaseClassName =
  "rounded-2xl border border-border-subtle bg-card p-5 shadow-form lg:p-6";

/** Superfície padrão de formulários admin (largura útil + grid). */
export const formSurfaceClassName = `mx-auto grid w-full max-w-3xl gap-4 ${formSurfaceBaseClassName} sm:grid-cols-2 lg:gap-5`;

/** Superfície empilhada (sem grid de 2 colunas). */
export const formSurfaceStackedClassName = `mx-auto flex w-full max-w-3xl flex-col gap-4 ${formSurfaceBaseClassName}`;

/** Select nativo alinhado aos inputs do DS (legado; preferir AdminSelectField). */
export const nativeSelectClassName =
  "h-10 w-full rounded-2xl border border-input bg-surface px-3 text-sm text-foreground transition-colors duration-200 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35";

export const formFullWidthClassName = "sm:col-span-2";
export const formActionsClassName =
  "flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3";
