import { Suspense } from "react";

import { AUTH_BRAND } from "@/components/auth/auth-brand";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { getSupabasePublicConfig } from "@/lib/env/public";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell
      title="Entrar no painel"
      description="Acesse com o e-mail convidado pela equipe Physio em Ação."
      brandHeadline={AUTH_BRAND.headline}
      brandSupport={AUTH_BRAND.support}
    >
      <Suspense fallback={<LoginForm disabled />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function LoginContent({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const supabaseReady = getSupabasePublicConfig() !== null;

  if (params.erro === "sem-acesso") {
    return (
      <div className="flex flex-col gap-5">
        <Alert variant="destructive">
          <AlertTitle>Acesso não liberado</AlertTitle>
          <AlertDescription>
            Sua conta não possui perfil administrativo ativo. Solicite acesso ao
            proprietário da conta.
          </AlertDescription>
        </Alert>
        <form action={signOut}>
          <Button type="submit" variant="outline" className="w-full">
            Sair e entrar com outra conta
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {params.erro === "link-invalido" ? (
        <Alert variant="destructive">
          <AlertTitle>Link inválido ou expirado</AlertTitle>
          <AlertDescription>
            Solicite um novo convite ou use “Esqueci minha senha” para receber
            outro link.
          </AlertDescription>
        </Alert>
      ) : null}
      {supabaseReady ? null : (
        <Alert>
          <AlertTitle>Supabase não configurado</AlertTitle>
          <AlertDescription>
            Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no
            arquivo .env.local para habilitar o login.
          </AlertDescription>
        </Alert>
      )}
      <LoginForm next={next} disabled={!supabaseReady} />
    </div>
  );
}
