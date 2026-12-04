"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { AdminSelectField } from "@/components/admin/admin-select-field";
import { FormFooterActions } from "@/components/admin/form-footer-actions";
import {
  formFullWidthClassName,
  formSurfaceClassName,
} from "@/components/admin/form-styles";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AppRole } from "@/lib/auth/permissions";
import { inviteUser, sendPasswordReset, updateUser } from "@/lib/users/actions";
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
  const [resetPending, startResetTransition] = useTransition();
  const [resetMessage, setResetMessage] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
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
          <AdminSelectField
            value={inviteForm.watch("role")}
            onValueChange={(value) =>
              inviteForm.setValue("role", value as InviteUserInput["role"], {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            options={assignableRoles.map((role) => ({
              value: role,
              label: ROLE_LABELS[role],
            }))}
          />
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
        <AdminSelectField
          value={editForm.watch("role")}
          onValueChange={(value) =>
            editForm.setValue("role", value as UpdateUserInput["role"], {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          options={assignableRoles.map((role) => ({
            value: role,
            label: ROLE_LABELS[role],
          }))}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Status</Label>
        <AdminSelectField
          disabled={isSelf}
          value={editForm.watch("is_active") ? "true" : "false"}
          onValueChange={(value) =>
            editForm.setValue("is_active", value === "true", {
              shouldDirty: true,
            })
          }
          options={[
            { value: "true", label: "Ativo" },
            { value: "false", label: "Inativo" },
          ]}
        />
        {isSelf ? (
          <p className="text-xs text-muted-foreground">
            Você não pode desativar a si mesmo.
          </p>
        ) : null}
      </div>

      <div className={`${formFullWidthClassName} flex flex-col gap-2`}>
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Senha de acesso</p>
            <p className="text-xs text-muted-foreground">
              Envia um e-mail com link para definir ou redefinir a senha.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={resetPending || !user.is_active}
            onClick={() => {
              setResetMessage(null);
              startResetTransition(async () => {
                const result = await sendPasswordReset(user.id);
                if (!result.ok) {
                  setResetMessage({ tone: "error", text: result.error });
                  return;
                }
                setResetMessage({
                  tone: "ok",
                  text: "Link de redefinição enviado por e-mail.",
                });
              });
            }}
          >
            {resetPending ? "Enviando..." : "Enviar link de redefinição"}
          </Button>
        </div>
        {resetMessage ? (
          <Alert variant={resetMessage.tone === "error" ? "destructive" : "default"}>
            <AlertDescription>{resetMessage.text}</AlertDescription>
          </Alert>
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
