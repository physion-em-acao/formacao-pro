"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck, UserCheck, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { ToggleCard } from "@/components/admin/form/form-controls";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import type { AppRole } from "@/lib/auth/permissions";
import { updateUser } from "@/lib/users/actions";
import type { StaffUser } from "@/lib/users/queries";
import { updateUserSchema, type UpdateUserInput } from "@/lib/users/schemas";

import { UserPasswordReset } from "@/components/users/user-password-reset";
import { UserRoleChoice } from "@/components/users/user-role-choice";

interface UserEditFormProps {
  user: StaffUser;
  actorRole: AppRole;
  actorUserId: string;
  backHref: string;
}

export function UserEditForm({ user, actorRole, actorUserId, backHref }: UserEditFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isSelf = user.id === actorUserId;
  const form = useForm<UpdateUserInput>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      full_name: user.full_name ?? "",
      role: user.role ?? "operator",
      is_active: user.is_active ?? true,
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const [role, isActive] = useWatch({
    control: form.control,
    name: ["role", "is_active"],
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateUser(user.id, values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      router.push(`/admin/usuarios/${user.id}`);
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel="Salvar alterações"
      pending={pending}
      isDirty={isDirty}
      isEdit
      rootError={errors.root?.message}
    >
      <FormSection
        icon={UserRound}
        title="Dados do usuário"
        description="Identificação da pessoa no painel."
      >
        <Field id="email" label="E-mail" span={3}>
          <Input id="email" value={user.email} disabled readOnly />
        </Field>
        <Field id="full_name" label="Nome completo" error={errors.full_name?.message} span={3}>
          <Input id="full_name" {...register("full_name")} />
        </Field>
      </FormSection>

      <FormSection
        icon={ShieldCheck}
        title="Acesso"
        description="Perfil de permissões e status da conta."
      >
        <Field id="role" label="Perfil" error={errors.role?.message}>
          <UserRoleChoice
            actorRole={actorRole}
            value={role}
            onChange={(value) =>
              form.setValue("role", value as UpdateUserInput["role"], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
        </Field>
        {isSelf ? (
          <Field
            id="is_active"
            label="Status"
            hint="Você não pode desativar a si mesmo."
            span={3}
          >
            <Input id="is_active" value={isActive ? "Ativo" : "Inativo"} disabled readOnly />
          </Field>
        ) : (
          <ToggleCard
            icon={UserCheck}
            title="Usuário ativo"
            description="Desmarque para manter o usuário cadastrado, porém inativo."
            checked={isActive}
            onCheckedChange={(checked) =>
              form.setValue("is_active", checked, { shouldDirty: true })
            }
            span={6}
          />
        )}
      </FormSection>

      <UserPasswordReset userId={user.id} isActive={user.is_active} />
    </FormShell>
  );
}
