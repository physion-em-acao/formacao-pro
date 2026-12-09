import { z } from "@/lib/validation/z";

import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions";

export { ROLE_LABELS };

export const MANAGEABLE_ROLES = ["owner", "admin", "operator"] as const;

export const inviteUserSchema = z.object({
  full_name: z.string().trim().min(2, "Informe o nome completo."),
  email: z.email("Informe um e-mail válido."),
  role: z.enum(["owner", "admin", "operator"]),
});

export const updateUserSchema = z.object({
  full_name: z.string().trim().min(2, "Informe o nome completo."),
  role: z.enum(["owner", "admin", "operator"]),
  is_active: z.boolean(),
});

/** Autoedição: o próprio usuário só altera o nome. */
export const updateOwnProfileSchema = updateUserSchema.pick({ full_name: true });

export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateOwnProfileInput = z.infer<typeof updateOwnProfileSchema>;

export function rolesAssignableBy(actorRole: AppRole): AppRole[] {
  if (actorRole === "owner") {
    return ["owner", "admin", "operator"];
  }
  return ["admin", "operator"];
}
