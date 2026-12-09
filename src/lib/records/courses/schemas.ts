import { z } from "@/lib/validation/z";

export const courseFormSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do curso."),
  slug: z
    .string()
    .trim()
    .min(2, "Informe o slug.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífens."),
  description: z.string().optional(),
  is_active: z.boolean(),
  eduzz_product_id: z.string().optional(),
  nutror_course_hash: z.string().optional(),
});

export type CourseFormInput = z.infer<typeof courseFormSchema>;
