"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Field, FormSection } from "@/components/admin/form/form-section";
import { FormShell } from "@/components/admin/form/form-shell";
import { Input } from "@/components/ui/input";
import type { AppRole } from "@/lib/auth/permissions";
import { inviteUser } from "@/lib/users/actions";
import { inviteUserSchema, type InviteUserInput } from "@/lib/users/schemas";

import { UserRoleChoice } from "@/components/users/user-role-choice";

interface UserInviteFormProps {
  actorRole: AppRole;
  backHref: string;
}

export function UserInviteForm({ actorRole, backHref }: UserInviteFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      full_name: "",
      email: "",
      role: "operator",
    },
  });
  const { errors, isDirty } = form.formState;
  const { register } = form;
  const role = useWatch({ control: form.control, name: "role" });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await inviteUser(values);
      if (!result.ok) {
        form.setError("root", { message: result.error });
        return;
      }
      router.push("/admin/usuarios");
      router.refresh();
    });
  });

  return (
    <FormShell
      onSubmit={onSubmit}
      backHref={backHref}
      submitLabel="Enviar convite"
      pending={pending}
      isDirty={isDirty}
      isEdit={false}
      rootError={errors.root?.message}
      createHint="Preencha os dados do usuário"
    >
      <FormSection
        icon={UserRound}
        title="Dados do usuário"
        description="Identificação da pessoa que receberá o convite."
      >
        <Field id="full_name" label="Nome completo" error={errors.full_name?.message} span={3}>
          <Input id="full_name" {...register("full_name")} />
        </Field>
        <Field
          id="email"
          label="E-mail"
          hint="Receberá o convite para definir a senha e acessar o painel."
          error={errors.email?.message}
          span={3}
        >
          <Input id="email" type="email" {...register("email")} />
        </Field>
      </FormSection>

      <FormSection
        icon={ShieldCheck}
        title="Acesso"
        description="Perfil de permissões no painel."
      >
        <Field id="role" label="Perfil" error={errors.role?.message}>
          <UserRoleChoice
            actorRole={actorRole}
            value={role}
            onChange={(value) =>
              form.setValue("role", value as InviteUserInput["role"], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
        </Field>
      </FormSection>
    </FormShell>
  );
}
