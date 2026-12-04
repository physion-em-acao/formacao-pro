"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useId, useTransition } from "react";
import { useForm } from "react-hook-form";

import { PasswordField } from "@/components/auth/password-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth/actions";
import { loginSchema, type LoginInput } from "@/lib/auth/schemas";

interface LoginFormProps {
  next?: string;
  disabled?: boolean;
}

export function LoginForm({ next, disabled = false }: LoginFormProps) {
  const [pending, startTransition] = useTransition();
  const emailErrorId = useId();
  const rootErrorId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", next },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await signIn(values);
      if (result?.error) {
        setError("root", { message: result.error });
      }
    });
  });

  const { ref: passwordRef, ...passwordRegister } = register("password");

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-5"
      noValidate
      aria-describedby={errors.root ? rootErrorId : undefined}
    >
      {errors.root ? (
        <Alert variant="destructive" id={rootErrorId}>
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
          enterKeyHint="next"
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

      <PasswordField
        id="password"
        label="Senha"
        autoComplete="current-password"
        enterKeyHint="go"
        disabled={disabled}
        error={errors.password?.message}
        trailingSlot={
          <Link
            href="/login/recuperar"
            className="text-xs font-medium text-primary transition-colors hover:text-primary-hover"
          >
            Esqueci minha senha
          </Link>
        }
        ref={passwordRef}
        {...passwordRegister}
      />

      <Button
        type="submit"
        size="lg"
        className="mt-1 w-full"
        disabled={disabled || pending}
        aria-busy={pending}
      >
        {pending ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
