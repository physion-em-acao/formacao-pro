import Link from "next/link";
import { Suspense } from "react";

import { AUTH_BRAND } from "@/components/auth/auth-brand";
import { AuthShell } from "@/components/auth/auth-shell";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default function UpdatePasswordPage() {
  return (
    <AuthShell
      title="Definir senha"
      description="Escolha uma senha com pelo menos 8 caracteres para acessar o painel."
      brandHeadline={AUTH_BRAND.headline}
      brandSupport={AUTH_BRAND.support}
    >
      <Suspense fallback={<UpdatePasswordForm />}>
        <UpdatePasswordContent />
      </Suspense>
    </AuthShell>
  );
}

async function UpdatePasswordContent() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const hasSession = Boolean(data?.claims);

  if (hasSession) {
    return <UpdatePasswordForm />;
  }

  return (
    <div className="flex flex-col gap-5">
      <Alert variant="destructive">
        <AlertTitle>Link inválido ou expirado</AlertTitle>
        <AlertDescription>
          Solicite um novo link de convite ou redefinição de senha e abra-o
          neste navegador.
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
