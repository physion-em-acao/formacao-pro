import { z } from "@/lib/validation/z";

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
  rememberMe: z.boolean(),
  next: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const passwordResetRequestSchema = z.object({
  email: z.email("Informe um e-mail válido."),
});

export type PasswordResetRequestInput = z.infer<
  typeof passwordResetRequestSchema
>;

export const updatePasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "A senha deve ter pelo menos 8 caracteres."),
    confirmPassword: z.string().min(1, "Confirme a senha."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;

/** Destino após o link de convite/recuperação. */
export const AUTH_PASSWORD_PATH = "/conta/senha";

/** Evita open redirect: só aceita caminhos internos do painel. */
export function safeAdminRedirect(next: string | undefined): string {
  return next && next.startsWith("/admin") && !next.startsWith("//")
    ? next
    : "/admin";
}

/** Evita open redirect nos callbacks de auth (senha ou painel). */
export function safeAuthNext(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return AUTH_PASSWORD_PATH;
  }

  if (next === AUTH_PASSWORD_PATH || next.startsWith(`${AUTH_PASSWORD_PATH}?`)) {
    return AUTH_PASSWORD_PATH;
  }

  if (next.startsWith("/admin")) {
    return next;
  }

  return AUTH_PASSWORD_PATH;
}
