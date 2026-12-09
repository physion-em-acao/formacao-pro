import { z } from "@/lib/validation/z";

const digitsLength = (length: number, message: string) =>
  z
    .string()
    .refine((value) => !value || value.replace(/\D/g, "").length === length, message);

export const studentFormSchema = z.object({
  full_name: z.string().trim().min(2, "Informe o nome completo."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string().refine((value) => {
    const length = value.replace(/\D/g, "").length;
    return length === 0 || length === 10 || length === 11;
  }, "Telefone deve ter DDD + 8 ou 9 dígitos."),
  cpf: digitsLength(11, "CPF deve ter 11 dígitos."),
  address_street: z.string(),
  address_number: z.string(),
  address_complement: z.string(),
  address_neighborhood: z.string(),
  address_city: z.string(),
  address_state: z.string(),
  address_postal_code: digitsLength(8, "CEP deve ter 8 dígitos."),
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
