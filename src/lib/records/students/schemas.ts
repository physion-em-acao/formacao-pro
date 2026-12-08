import { z } from "zod";

export const studentFormSchema = z.object({
  full_name: z.string().trim().min(2, "Informe o nome completo."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string(),
  cpf: z.string(),
  address_street: z.string(),
  address_number: z.string(),
  address_complement: z.string(),
  address_neighborhood: z.string(),
  address_city: z.string(),
  address_state: z.string(),
  address_postal_code: z.string(),
  status: z.enum(["active", "inactive"]),
  email_opt_in: z.boolean(),
  whatsapp_opt_in: z.boolean(),
  eduzz_buyer_id: z.string(),
  notes: z.string(),
});

export type StudentFormInput = z.infer<typeof studentFormSchema>;

export const STUDENT_STATUS_LABELS = {
  active: "Ativo",
  inactive: "Inativo",
} as const;
