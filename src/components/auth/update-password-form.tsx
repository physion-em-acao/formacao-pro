"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { PasswordField } from "@/components/auth/password-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { updatePassword } from "@/lib/auth/actions";
import {
  updatePasswordSchema,
  type UpdatePasswordInput,
} from "@/lib/auth/schemas";

export function UpdatePasswordForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UpdatePasswordInput>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await updatePassword(values);
      if (result?.error) {
        setError("root", { message: result.error });
        return;
      }
      router.push("/admin");
      router.refresh();
    });
  });

  const { ref: passwordRef, ...passwordRegister } = register("password");
  const { ref: confirmRef, ...confirmRegister } = register("confirmPassword");

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {errors.root ? (
        <Alert variant="destructive">
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      ) : null}

      <PasswordField
        id="password"
        label="Nova senha"
        autoComplete="new-password"
        enterKeyHint="next"
        hint="Mínimo de 8 caracteres."
        error={errors.password?.message}
        ref={passwordRef}
        {...passwordRegister}
      />

      <PasswordField
        id="confirmPassword"
        label="Confirmar senha"
        autoComplete="new-password"
        enterKeyHint="go"
        error={errors.confirmPassword?.message}
        ref={confirmRef}
        {...confirmRegister}
      />

      <Button
        type="submit"
        size="lg"
        className="mt-1 w-full"
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? "Salvando..." : "Salvar senha"}
      </Button>
    </form>
  );
}
