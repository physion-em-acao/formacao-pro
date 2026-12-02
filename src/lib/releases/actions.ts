"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import { emptyToNull, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import {
  communicationRuleFormSchema,
  monthlyReleaseFormSchema,
  releaseContentFormSchema,
  type MonthlyReleaseFormInput,
  type ReleaseContentFormInput,
} from "./schemas";
import { planCommunications, referenceMonthFromLiveAt } from "./schedule";

async function syncCommunications(
  releaseId: string,
  liveAt: string,
  options?: { recordingPublished?: boolean },
) {
  const supabase = await createClient();
  const [{ data: rules }, { data: existing }] = await Promise.all([
    supabase
      .from("release_communication_rules")
      .select("*")
      .is("course_id", null)
      .eq("enabled", true),
    supabase
      .from("release_communications")
      .select("communication_type, status, scheduled_at")
      .eq("monthly_release_id", releaseId),
  ]);

  const plans = planCommunications({
    liveAtIso: liveAt,
    rules: rules ?? [],
    existing: existing ?? [],
    includeRecording: true,
    recordingPublished: options?.recordingPublished,
  });

  for (const plan of plans) {
    if (plan.action === "skip" || plan.action === "keep") continue;

    const { error } = await supabase.from("release_communications").upsert(
      {
        monthly_release_id: releaseId,
        communication_type: plan.communication_type,
        scheduled_at: plan.scheduled_at,
        status: plan.status,
      },
      { onConflict: "monthly_release_id,communication_type" },
    );

    if (error) throw new Error(error.message);
  }

  return plans;
}

export async function createMonthlyRelease(
  input: MonthlyReleaseFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = monthlyReleaseFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dados inválidos." };

  const supabase = await createClient();
  const liveAt = new Date(parsed.data.live_at).toISOString();
  const { data, error } = await supabase
    .from("monthly_releases")
    .insert({
      course_id: parsed.data.course_id,
      reference_month: referenceMonthFromLiveAt(liveAt),
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      syllabus: emptyToNull(parsed.data.syllabus),
      professor: emptyToNull(parsed.data.professor),
      live_at: liveAt,
      timezone: parsed.data.timezone || "America/Sao_Paulo",
      live_url: emptyToNull(parsed.data.live_url),
      status: parsed.data.status,
      recording_url: emptyToNull(parsed.data.recording_url),
      created_by: session.userId,
    })
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Já existe lançamento para este curso neste mês."
          : error.message,
    };
  }

  await syncCommunications(data.id, liveAt);
  await recordAudit(supabase, {
    actorId: session.userId,
    action: "monthly_release.create",
    entityType: "monthly_release",
    entityId: data.id,
  });

  revalidatePath("/admin/lancamentos");
  revalidatePath("/admin");
  return { ok: true, id: data.id };
}

export async function updateMonthlyRelease(
  id: string,
  input: MonthlyReleaseFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = monthlyReleaseFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dados inválidos." };

  const supabase = await createClient();
  const liveAt = new Date(parsed.data.live_at).toISOString();
  const recordingPublished = Boolean(
    emptyToNull(parsed.data.recording_url) &&
      ["published", "recording_pending"].includes(parsed.data.status),
  );

  if (parsed.data.status === "canceled") {
    await supabase
      .from("release_communications")
      .update({ status: "canceled" })
      .eq("monthly_release_id", id)
      .in("status", ["planned", "needs_admin_decision", "error"]);
  }

  const { error } = await supabase
    .from("monthly_releases")
    .update({
      course_id: parsed.data.course_id,
      reference_month: referenceMonthFromLiveAt(liveAt),
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      syllabus: emptyToNull(parsed.data.syllabus),
      professor: emptyToNull(parsed.data.professor),
      live_at: liveAt,
      timezone: parsed.data.timezone || "America/Sao_Paulo",
      live_url: emptyToNull(parsed.data.live_url),
      status: parsed.data.status,
      recording_url: emptyToNull(parsed.data.recording_url),
      recording_published_at: recordingPublished
        ? new Date().toISOString()
        : null,
    })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Já existe lançamento para este curso neste mês."
          : error.message,
    };
  }

  if (parsed.data.status !== "canceled") {
    await syncCommunications(id, liveAt, {
      recordingPublished: Boolean(emptyToNull(parsed.data.recording_url)),
    });
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "monthly_release.update",
    entityType: "monthly_release",
    entityId: id,
  });

  revalidatePath("/admin/lancamentos");
  revalidatePath(`/admin/lancamentos/${id}`);
  revalidatePath("/admin");
  return { ok: true, id };
}

export async function publishRecording(
  id: string,
  recordingUrl: string,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const url = recordingUrl.trim();
  if (!url) return { ok: false, error: "Informe a URL da gravação." };

  const supabase = await createClient();
  const { data: release, error } = await supabase
    .from("monthly_releases")
    .update({
      recording_url: url,
      recording_published_at: new Date().toISOString(),
      status: "published",
    })
    .eq("id", id)
    .select("id, live_at")
    .single();

  if (error || !release) {
    return { ok: false, error: error?.message ?? "Lançamento não encontrado." };
  }

  await syncCommunications(release.id, release.live_at, {
    recordingPublished: true,
  });

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "monthly_release.publish_recording",
    entityType: "monthly_release",
    entityId: id,
  });

  revalidatePath("/admin/lancamentos");
  revalidatePath(`/admin/lancamentos/${id}`);
  return { ok: true, id };
}

export async function createReleaseContent(
  input: ReleaseContentFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = releaseContentFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dados inválidos." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("release_contents")
    .insert({
      monthly_release_id: parsed.data.monthly_release_id,
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      content_type: parsed.data.content_type,
      content_url: parsed.data.content_url,
      sort_order: parsed.data.sort_order,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "release_content.create",
    entityType: "release_content",
    entityId: data.id,
  });

  revalidatePath("/admin/conteudos");
  revalidatePath(`/admin/lancamentos/${parsed.data.monthly_release_id}`);
  return { ok: true, id: data.id };
}

export async function updateCommunicationRule(input: {
  id: string;
  days_before_live: number | null;
  enabled: boolean;
}): Promise<ActionResult> {
  await requirePermission("settings:manage");
  const parsed = communicationRuleFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dados inválidos." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("release_communication_rules")
    .update({
      days_before_live: parsed.data.days_before_live,
      enabled: parsed.data.enabled,
    })
    .eq("id", parsed.data.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/configuracoes");
  return { ok: true, id: parsed.data.id };
}
