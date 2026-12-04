import { AUTH_BRAND } from "@/components/auth/auth-brand";
import { AuthShell } from "@/components/auth/auth-shell";
import { PasswordResetRequestForm } from "@/components/auth/password-reset-request-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getSupabasePublicConfig } from "@/lib/env/public";

export default function PasswordRecoverPage() {
  const supabaseReady = getSupabasePublicConfig() !== null;

  return (
    <AuthShell
      title="Recuperar senha"
      description="Informe o e-mail da sua conta. Se ele existir, você receberá um link para criar uma nova senha."
      brandHeadline={AUTH_BRAND.headline}
      brandSupport={AUTH_BRAND.support}
    >
      <div className="flex flex-col gap-5">
        {supabaseReady ? null : (
          <Alert>
            <AlertTitle>Supabase não configurado</AlertTitle>
            <AlertDescription>
              Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no
              arquivo .env.local.
            </AlertDescription>
          </Alert>
        )}
        <PasswordResetRequestForm disabled={!supabaseReady} />
      </div>
    </AuthShell>
  );
}
