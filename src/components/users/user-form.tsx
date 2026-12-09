"use client";

import type { AppRole } from "@/lib/auth/permissions";
import type { StaffUser } from "@/lib/users/queries";

import { UserEditForm } from "@/components/users/user-edit-form";
import { UserInviteForm } from "@/components/users/user-invite-form";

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
  if (!user) {
    return <UserInviteForm actorRole={actorRole} backHref={backHref} />;
  }

  return (
    <UserEditForm
      user={user}
      actorRole={actorRole}
      actorUserId={actorUserId}
      backHref={backHref}
    />
  );
}
