"use client";

import { KeyRound } from "lucide-react";
import { useState, useTransition } from "react";

import { FormSection } from "@/components/admin/form/form-section";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { sendPasswordReset } from "@/lib/users/actions";

interface UserPasswordResetProps {
  userId: string;
  isActive: boolean;
}

export function UserPasswordReset({ userId, isActive }: UserPasswordResetProps) {
  const [resetPending, startResetTransition] = useTransition();
  const [resetMessage, setResetMessage] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  const handleReset = () => {
    setResetMessage(null);
    startResetTransition(async () => {
      const result = await sendPasswordReset(userId);
      if (!result.ok) {
        setResetMessage({ tone: "error", text: result.error });
        return;
      }
      setResetMessage({
        tone: "ok",
        text: "Link de redefinição enviado por e-mail.",
      });
    });
  };

  return (
    <FormSection
      icon={KeyRound}
      title="Senha de acesso"
      description="Envia um e-mail com link para definir ou redefinir a senha."
    >
      <div className="col-span-6">
        <Button
          type="button"
          variant="secondary"
          disabled={resetPending || !isActive}
          onClick={handleReset}
        >
          {resetPending ? "Enviando..." : "Enviar link de redefinição"}
        </Button>
      </div>
      {resetMessage ? (
        <Alert
          className="col-span-6"
          variant={resetMessage.tone === "error" ? "destructive" : "default"}
        >
          <AlertDescription>{resetMessage.text}</AlertDescription>
        </Alert>
      ) : null}
    </FormSection>
  );
}
