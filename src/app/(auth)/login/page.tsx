import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { FormacaoProLogo } from "@/components/brand/formacao-pro-logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { signOut } from "@/lib/auth/actions";
import { getSupabasePublicConfig } from "@/lib/env/public";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-primary px-4">
      <Card className="w-full max-w-sm shadow-none">
        <CardHeader className="gap-3">
          <FormacaoProLogo href={null} />
          <CardTitle className="text-xl text-foreground">
            Acesso administrativo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<LoginForm disabled />}>
            <LoginContent searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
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
      <div className="flex flex-col gap-4">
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
    <div className="flex flex-col gap-4">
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
