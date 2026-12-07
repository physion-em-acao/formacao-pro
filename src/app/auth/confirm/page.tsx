import Link from "next/link";
import { Suspense } from "react";

import { AUTH_BRAND } from "@/components/auth/auth-brand";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AUTH_PASSWORD_PATH, safeAuthNext } from "@/lib/auth/schemas";

type ConfirmSearchParams = {
  token_hash?: string;
  type?: string;
  next?: string;
  confirmation_url?: string;
};

/**
 * Página intermediária anti-prefetch: scanners de e-mail não devem
 * consumir o token automaticamente. O usuário confirma com um botão.
 */
export default function AuthConfirmPage({
  searchParams,
}: {
  searchParams: Promise<ConfirmSearchParams>;
}) {
  return (
    <AuthShell
      title="Confirmar acesso"
      description="Confirme abaixo para continuar com segurança."
      brandHeadline={AUTH_BRAND.headline}
      brandSupport={AUTH_BRAND.support}
    >
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Carregando convite…</p>
        }
      >
        <AuthConfirmContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function AuthConfirmContent({
  searchParams,
}: {
  searchParams: Promise<ConfirmSearchParams>;
}) {
  const params = await searchParams;
  const tokenHash = typeof params.token_hash === "string" ? params.token_hash : "";
  const type = typeof params.type === "string" ? params.type : "";
  const next = safeAuthNext(params.next ?? AUTH_PASSWORD_PATH);
  const confirmationUrl =
    typeof params.confirmation_url === "string" ? params.confirmation_url : "";

  const hasTokenFlow = Boolean(tokenHash && type);
  const hasLegacyFlow = Boolean(confirmationUrl);
  const isInvite = type === "invite";

  if (!hasTokenFlow && !hasLegacyFlow) {
    return (
      <div className="flex flex-col gap-5">
        <Alert variant="destructive">
          <AlertTitle>Link incompleto</AlertTitle>
          <AlertDescription>
            Este link não contém os dados do convite. Solicite um novo convite
            ou use “Esqueci minha senha”.
          </AlertDescription>
        </Alert>
        <Button
          variant="outline"
          className="w-full"
          render={<Link href="/login" />}
        >
          Voltar ao login
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Alert>
        <AlertTitle>{isInvite ? "Aceitar convite" : "Quase lá"}</AlertTitle>
        <AlertDescription>
          Clique no botão abaixo para validar o link. Isso evita que filtros de
          e-mail consumam o convite automaticamente.
        </AlertDescription>
      </Alert>

      {hasTokenFlow ? (
        <form action="/auth/callback" method="get" className="w-full">
          <input type="hidden" name="token_hash" value={tokenHash} />
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="next" value={next} />
          <Button type="submit" className="w-full">
            {isInvite ? "Aceitar convite e definir senha" : "Continuar"}
          </Button>
        </form>
      ) : (
        <Button className="w-full" render={<a href={confirmationUrl} />}>
          Continuar
        </Button>
      )}
    </div>
  );
}
