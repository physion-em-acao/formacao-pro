import { z } from "@/lib/validation/z";

export const templateFormSchema = z.object({
  name: z.string().trim().min(2),
  communication_type: z.enum([
    "theme_announcement",
    "syllabus_announcement",
    "live_invitation",
    "recording_available",
  ]),
  subject: z.string().trim().min(2),
  html_body: z.string().trim().min(10),
  is_active: z.boolean(),
});

export type TemplateFormInput = z.infer<typeof templateFormSchema>;

export const campaignFormSchema = z.object({
  name: z.string().trim().min(2),
  subject: z.string().trim().min(2),
  html_body: z.string().trim().min(10),
  release_communication_id: z.string().uuid().optional().or(z.literal("")),
  audience_tag: z.string().optional(),
});

export type CampaignFormInput = z.infer<typeof campaignFormSchema>;

export const CAMPAIGN_STATUS_LABELS = {
  planned: "Planejada",
  draft_created: "Rascunho criado no Mailchimp",
  awaiting_approval: "Aguardando aprovação",
  sent: "Enviada",
  canceled: "Cancelada",
  error: "Erro",
} as const;

export const CAMPAIGN_STATUS_BADGE_VARIANTS = {
  planned: "neutral",
  draft_created: "info",
  awaiting_approval: "warning",
  sent: "success",
  canceled: "neutral",
  error: "destructive",
} as const satisfies Record<keyof typeof CAMPAIGN_STATUS_LABELS, string>;
