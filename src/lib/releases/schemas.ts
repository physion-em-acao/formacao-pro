import { z } from "@/lib/validation/z";

export const monthlyReleaseFormSchema = z.object({
  course_id: z.string().uuid("Selecione o curso."),
  title: z.string().trim().min(2, "Informe o tema."),
  description: z.string().optional(),
  syllabus: z.string().optional(),
  professor: z.string().optional(),
  live_at: z.string().min(1, "Informe data e horário da live."),
  timezone: z.string().min(1),
  live_url: z.string().optional(),
  status: z.enum([
    "planned",
    "announced",
    "live_scheduled",
    "live_completed",
    "recording_pending",
    "published",
    "canceled",
  ]),
  recording_url: z.string().optional(),
});

export type MonthlyReleaseFormInput = z.infer<typeof monthlyReleaseFormSchema>;

export const releaseContentFormSchema = z.object({
  monthly_release_id: z.string().uuid(),
  title: z.string().trim().min(2),
  description: z.string().optional(),
  content_type: z.enum(["video", "pdf", "material", "link", "other"]),
  content_url: z.string().url("Informe uma URL válida."),
  sort_order: z.number().int().min(0),
});

export type ReleaseContentFormInput = z.infer<typeof releaseContentFormSchema>;

export const communicationRuleFormSchema = z.object({
  id: z.string().uuid(),
  days_before_live: z.number().int().min(0).nullable(),
  enabled: z.boolean(),
});

export const RELEASE_STATUS_LABELS = {
  planned: "Planejado",
  announced: "Anunciado",
  live_scheduled: "Live agendada",
  live_completed: "Live realizada",
  recording_pending: "Gravação pendente",
  published: "Publicado",
  canceled: "Cancelado",
} as const;

export const COMMUNICATION_TYPE_LABELS = {
  theme_announcement: "Apresentação do tema",
  syllabus_announcement: "Conteúdo programático",
  live_invitation: "Convite para a live",
  recording_available: "Gravação disponível",
} as const;

export const CONTENT_TYPE_LABELS = {
  video: "Vídeo",
  pdf: "PDF",
  material: "Material",
  link: "Link",
  other: "Outro",
} as const;

export const COMMUNICATION_STATUS_LABELS = {
  planned: "Planejada",
  draft_created: "Rascunho criado",
  awaiting_approval: "Aguardando aprovação",
  sent: "Enviada",
  canceled: "Cancelada",
  error: "Erro",
  needs_admin_decision: "Exige decisão",
} as const;
