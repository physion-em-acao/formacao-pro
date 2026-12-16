import { z } from "@/lib/validation/z";

export const enrollmentFormSchema = z.object({
  student_id: z.string().uuid("Selecione o aluno."),
  course_id: z.string().uuid("Selecione o curso."),
  status: z.enum(["pending", "active", "cancelled", "completed", "expired", "overdue"]),
  expires_at: z.string().optional(),
  eduzz_transaction_id: z.string().optional(),
});

export type EnrollmentFormInput = z.infer<typeof enrollmentFormSchema>;

export const ENROLLMENT_STATUS_LABELS = {
  pending: "Pendente",
  active: "Ativa",
  cancelled: "Cancelada",
  completed: "Concluída",
  expired: "Expirada",
  overdue: "Em atraso",
} as const;
