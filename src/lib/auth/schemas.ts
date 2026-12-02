import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
  next: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Evita open redirect: só aceita caminhos internos do painel. */
export function safeAdminRedirect(next: string | undefined): string {
  return next && next.startsWith("/admin") && !next.startsWith("//")
    ? next
    : "/admin";
}
