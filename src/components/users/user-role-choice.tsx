"use client";

import { SegmentedChoice } from "@/components/admin/form/form-controls";
import type { AppRole } from "@/lib/auth/permissions";
import { ROLE_LABELS, rolesAssignableBy } from "@/lib/users/schemas";

interface UserRoleChoiceProps {
  actorRole: AppRole;
  value: AppRole;
  onChange: (value: AppRole) => void;
  id?: string;
}

export function UserRoleChoice({ actorRole, value, onChange, id }: UserRoleChoiceProps) {
  const options = rolesAssignableBy(actorRole).map((role) => ({
    value: role,
    label: ROLE_LABELS[role],
  }));

  return (
    <SegmentedChoice id={id} label="Perfil" value={value} options={options} onChange={onChange} />
  );
}
