"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { FormFooterActions } from "@/components/admin/form-footer-actions";
import {
  formFullWidthClassName,
  formSurfaceClassName,
  nativeSelectClassName,
} from "@/components/admin/form-styles";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AppRole } from "@/lib/auth/permissions";
import { inviteUser, updateUser } from "@/lib/users/actions";
import type { StaffUser } from "@/lib/users/queries";
import {
  inviteUserSchema,
  ROLE_LABELS,
  rolesAssignableBy,
  updateUserSchema,
  type InviteUserInput,
  type UpdateUserInput,
} from "@/lib/users/schemas";

interface UserFormProps {
  user?: StaffUser;
  actorRole: AppRole;
  actorUserId: string;
  backHref?: string;
}

export function UserForm({
  user,
  actorRole,
  actorUserId,
  backHref = "/admin/usuarios",
}: UserFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const assignableRoles = rolesAssignableBy(actorRole);
  const isSelf = user?.id === actorUserId;

  const inviteForm = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      full_name: "",
      email: "",
      role: "operator",
    },
  });

  const editForm = useForm<UpdateUserInput>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      full_name: user?.full_name ?? "",
      role: user?.role ?? "operator",
      is_active: user?.is_active ?? true,
    },
  });

  if (!user) {
    const onSubmit = inviteForm.handleSubmit((values) => {
      startTransition(async () => {
        const result = await inviteUser(values);
        if (!result.ok) {
          inviteForm.setError("root", { message: result.error });
          return;
        }
        router.push("/admin/usuarios");
        router.refresh();
      });
    });

    return (
      <form onSubmit={onSubmit} className={formSurfaceClassName}>
        {inviteForm.formState.errors.root ? (
          <Alert variant="destructive" className={formFullWidthClassName}>
            <AlertDescription>
              {inviteForm.formState.errors.root.message}
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label>Nome completo</Label>
          <Input {...inviteForm.register("full_name")} />
          {inviteForm.formState.errors.full_name ? (
            <p className="text-xs text-destructive">
              {inviteForm.formState.errors.full_name.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>E-mail</Label>
          <Input type="email" {...inviteForm.register("email")} />
          {inviteForm.formState.errors.email ? (
            <p className="text-xs text-destructive">
              {inviteForm.formState.errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Perfil</Label>
          <select className={nativeSelectClassName} {...inviteForm.register("role")}>
            {assignableRoles.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </div>

        <p className={`${formFullWidthClassName} text-sm text-muted-foreground`}>
          Um e-mail de convite será enviado para o usuário definir a senha e
          acessar o painel.
        </p>

        <FormFooterActions backHref={backHref}>
          <Button type="submit" disabled={pending}>
            {pending ? "Enviando..." : "Enviar convite"}
          </Button>
        </FormFooterActions>
      </form>
    );
  }

  const onSubmit = editForm.handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateUser(user.id, values);
      if (!result.ok) {
        editForm.setError("root", { message: result.error });
        return;
      }
      router.push("/admin/usuarios");
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} className={formSurfaceClassName}>
      {editForm.formState.errors.root ? (
        <Alert variant="destructive" className={formFullWidthClassName}>
          <AlertDescription>
            {editForm.formState.errors.root.message}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label>E-mail</Label>
        <Input value={user.email} disabled readOnly />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Nome completo</Label>
        <Input {...editForm.register("full_name")} />
        {editForm.formState.errors.full_name ? (
          <p className="text-xs text-destructive">
            {editForm.formState.errors.full_name.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Perfil</Label>
        <select className={nativeSelectClassName} {...editForm.register("role")}>
          {assignableRoles.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Status</Label>
        <select
          className={nativeSelectClassName}
          disabled={isSelf}
          value={editForm.watch("is_active") ? "true" : "false"}
          onChange={(event) =>
            editForm.setValue("is_active", event.target.value === "true", {
              shouldDirty: true,
            })
          }
        >
          <option value="true">Ativo</option>
          <option value="false">Inativo</option>
        </select>
        {isSelf ? (
          <p className="text-xs text-muted-foreground">
            Você não pode desativar a si mesmo.
          </p>
        ) : null}
      </div>

      <FormFooterActions backHref={backHref}>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </FormFooterActions>
    </form>
  );
}
