"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import { slugify, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import { shortLinkFormSchema, type ShortLinkFormInput } from "./schemas";

const LIST_PATH = "/admin/links";

function parseInput(input: ShortLinkFormInput) {
  return shortLinkFormSchema.safeParse({
    ...input,
    slug: input.slug || slugify(input.title),
  });
}

function toErrorMessage(error: { code?: string; message: string }): string {
  return error.code === "23505" ? "Já existe um link com esse slug." : error.message;
}

export async function createShortLink(
  input: ShortLinkFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = parseInput(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do link inválidos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("short_links")
    .insert({ ...parsed.data, created_by: session.userId })
    .select("id")
    .single();

  if (error) return { ok: false, error: toErrorMessage(error) };

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "short_link.create",
    entityType: "short_link",
    entityId: data.id,
  });

  revalidatePath(LIST_PATH);
  return { ok: true, id: data.id };
}

export async function updateShortLink(
  id: string,
  input: ShortLinkFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = parseInput(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do link inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("short_links")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { ok: false, error: toErrorMessage(error) };

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "short_link.update",
    entityType: "short_link",
    entityId: id,
  });

  revalidatePath(LIST_PATH);
  return { ok: true, id };
}
