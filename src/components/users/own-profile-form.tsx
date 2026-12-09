"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { Field } from "@/components/admin/form/form-section";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { formatDateSaoPaulo, formatDateTimePtBr } from "@/lib/records/students/format";
import type { StaffUser } from "@/lib/users/queries";
import { updateOwnProfile } from "@/lib/users/profile-actions";
import {
  updateOwnProfileSchema,
  type UpdateOwnProfileInput,
} from "@/lib/users/schemas";

const MANAGED_BY_ADMIN = "Alterado apenas por um proprietário ou administrador.";

interface OwnProfileFormProps {
  profile: StaffUser;
  lastSignInAt: string | null;
}

export function OwnProfileForm({ profile, lastSignInAt }: OwnProfileFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const form = useForm<UpdateOwnProfileInput>({
    resolver: zodResolver(updateOwnProfileSchema),
    defaultValues: { full_name: profile.full_name ?? "" },
  });
  const { errors, isDirty } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    setSaved(false);
    startTransition(async () => {
      const result = await updateOwnProfile(values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      form.reset(values);
      setSaved(true);
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-6 gap-x-4 gap-y-5 p-4 lg:p-5">
      <Field id="full_name" label="Nome completo" error={errors.full_name?.message} span={3}>
        <Input autoComplete="name" {...form.register("full_name")} />
      </Field>
      <Field id="email" label="E-mail" hint={MANAGED_BY_ADMIN} span={3}>
        <Input value={profile.email} disabled readOnly />
      </Field>
      <Field id="role" label="Perfil" hint={MANAGED_BY_ADMIN} span={3}>
        <Input value={ROLE_LABELS[profile.role]} disabled readOnly />
      </Field>
      <Field id="status" label="Status" span={3}>
        <Input value={profile.is_active ? "Ativo" : "Inativo"} disabled readOnly />
      </Field>
      <Field id="created_at" label="Membro desde" span={3}>
        <Input value={formatDateSaoPaulo(profile.created_at)} disabled readOnly />
      </Field>
      <Field
        id="last_sign_in_at"
        label="Último acesso"
        hint="Data e hora do último login (horário de Brasília)."
        span={3}
      >
        <Input value={formatDateTimePtBr(lastSignInAt)} disabled readOnly />
      </Field>

      {errors.root?.message || saved ? (
        <Alert
          className="col-span-6"
          variant={errors.root?.message ? "destructive" : "default"}
        >
          <AlertDescription>
            {errors.root?.message ?? "Dados atualizados."}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="col-span-6 flex flex-col-reverse gap-2 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" className="gap-2" render={<Link href="/conta/senha" />}>
          <KeyRound size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
          Alterar senha
        </Button>
        <Button type="submit" disabled={pending || !isDirty}>
          {pending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}
