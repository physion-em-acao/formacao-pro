"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useId, useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/auth/actions";
import {
  passwordResetRequestSchema,
  type PasswordResetRequestInput,
} from "@/lib/auth/schemas";

interface PasswordResetRequestFormProps {
  disabled?: boolean;
}

export function PasswordResetRequestForm({
  disabled = false,
}: PasswordResetRequestFormProps) {
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);
  const emailErrorId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PasswordResetRequestInput>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await requestPasswordReset(values);
      if (result?.error) {
        setError("root", { message: result.error });
        return;
      }
      setSent(true);
    });
  });

  if (sent) {
    return (
      <div className="flex flex-col gap-5">
        <Alert>
          <AlertDescription>
            Se existir uma conta com este e-mail, enviamos um link para
            redefinir a senha. Verifique também a caixa de spam.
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
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {errors.root ? (
        <Alert variant="destructive">
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? emailErrorId : undefined}
          disabled={disabled}
          {...register("email")}
        />
        {errors.email ? (
          <p id={emailErrorId} className="text-xs text-destructive" role="alert">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-1 w-full"
        disabled={disabled || pending}
        aria-busy={pending}
      >
        {pending ? "Enviando..." : "Enviar link"}
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="w-full"
        render={<Link href="/login" />}
      >
        Voltar ao login
      </Button>
    </form>
  );
}
