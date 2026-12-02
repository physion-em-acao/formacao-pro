import { z } from "zod";

export const studentFormSchema = z.object({
  full_name: z.string().trim().min(2, "Informe o nome completo."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string().optional(),
  status: z.enum(["active", "inactive"]),
  email_opt_in: z.boolean(),
  whatsapp_opt_in: z.boolean(),
  eduzz_buyer_id: z.string().optional(),
  notes: z.string().optional(),
});

export type StudentFormInput = z.infer<typeof studentFormSchema>;

export const STUDENT_STATUS_LABELS = {
  active: "Ativo",
  inactive: "Inativo",
} as const;
