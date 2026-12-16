import { z } from "@/lib/validation/z";

/** Prefixo público dos links curtos: /l/<slug>. */
export const SHORT_LINK_PREFIX = "/l";

export const shortLinkFormSchema = z.object({
  title: z.string().trim().min(2, "Informe um nome para identificar o link."),
  slug: z
    .string()
    .trim()
    .min(2, "Informe o slug.")
    .max(60, "Use no máximo 60 caracteres.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífens."),
  destination_url: z
    .string()
    .trim()
    .regex(/^https?:\/\/\S+$/i, "Informe uma URL completa, começando com https://."),
  is_active: z.boolean(),
});

export type ShortLinkFormInput = z.infer<typeof shortLinkFormSchema>;
