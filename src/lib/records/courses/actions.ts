"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import { emptyToNull, slugify, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import { courseFormSchema, type CourseFormInput } from "./schemas";

export async function createCourse(
  input: CourseFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = courseFormSchema.safeParse({
    ...input,
    slug: input.slug || slugify(input.name),
  });

  if (!parsed.success) {
    return { ok: false, error: "Dados do curso inválidos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: emptyToNull(parsed.data.description),
      is_active: parsed.data.is_active,
      eduzz_product_id: emptyToNull(parsed.data.eduzz_product_id),
      nutror_course_hash: emptyToNull(parsed.data.nutror_course_hash),
    })
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Slug, produto Eduzz ou hash Nutror já cadastrado."
          : error.message,
    };
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "course.create",
    entityType: "course",
    entityId: data.id,
  });

  revalidatePath("/admin/cursos");
  revalidatePath("/admin");
  return { ok: true, id: data.id };
}

export async function updateCourse(
  id: string,
  input: CourseFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = courseFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do curso inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: emptyToNull(parsed.data.description),
      is_active: parsed.data.is_active,
      eduzz_product_id: emptyToNull(parsed.data.eduzz_product_id),
      nutror_course_hash: emptyToNull(parsed.data.nutror_course_hash),
    })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Slug, produto Eduzz ou hash Nutror já cadastrado."
          : error.message,
    };
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "course.update",
    entityType: "course",
    entityId: id,
  });

  revalidatePath("/admin/cursos");
  revalidatePath(`/admin/cursos/${id}`);
  revalidatePath("/admin");
  return { ok: true, id };
}
