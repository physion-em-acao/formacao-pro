"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import {
  MailchimpClient,
  MailchimpNotConfiguredError,
} from "@/lib/integrations/mailchimp/client";
import { getMailchimpConfig } from "@/lib/integrations/mailchimp/config";
import { emptyToNull, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import {
  campaignFormSchema,
  templateFormSchema,
  type CampaignFormInput,
  type TemplateFormInput,
} from "./schemas";

export async function updateTemplate(
  id: string,
  input: TemplateFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = templateFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dados inválidos." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("message_templates")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "template.update",
    entityType: "message_template",
    entityId: id,
  });

  revalidatePath("/admin/templates");
  return { ok: true, id };
}

export async function createLocalCampaign(
  input: CampaignFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = campaignFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Dados inválidos." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      name: parsed.data.name,
      subject: parsed.data.subject,
      html_body: parsed.data.html_body,
      status: "planned",
      release_communication_id: emptyToNull(parsed.data.release_communication_id),
      audience_tag: emptyToNull(parsed.data.audience_tag),
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("message_logs").insert({
    campaign_id: data.id,
    action: "campaign.created_locally",
    detail: { by: session.userId },
  });

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "campaign.create",
    entityType: "campaign",
    entityId: data.id,
  });

  revalidatePath("/admin/campanhas");
  return { ok: true, id: data.id };
}

/**
 * Tenta criar rascunho no Mailchimp. Sem API key, mantém campanha local
 * e registra erro explícito — sem inventar ID externo.
 */
export async function prepareMailchimpDraft(
  campaignId: string,
): Promise<ActionResult> {
  const session = await requirePermission("campaigns:approve");
  const supabase = await createClient();
  const { data: campaign, error } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", campaignId)
    .maybeSingle();

  if (error || !campaign) {
    return { ok: false, error: error?.message ?? "Campanha não encontrada." };
  }

  if (!getMailchimpConfig()) {
    await supabase
      .from("campaigns")
      .update({
        status: "awaiting_approval",
        error_message:
          "Mailchimp não configurado. Campanha ficou local aguardando revisão; envio continua manual quando a API estiver disponível.",
      })
      .eq("id", campaignId);

    await supabase.from("message_logs").insert({
      campaign_id: campaignId,
      action: "campaign.awaiting_approval_local_only",
      detail: { reason: "missing_mailchimp_config" },
    });

    revalidatePath("/admin/campanhas");
    revalidatePath(`/admin/campanhas/${campaignId}`);
    return { ok: true, id: campaignId };
  }

  try {
    const client = MailchimpClient.fromEnv();
    const remote = await client.createDraftCampaign({
      title: campaign.name,
      subject: campaign.subject,
      html: campaign.html_body,
    });

    await supabase
      .from("campaigns")
      .update({
        status: "draft_created",
        mailchimp_campaign_id: remote.id,
        mailchimp_web_id: remote.web_id ? String(remote.web_id) : null,
        error_message: null,
      })
      .eq("id", campaignId);

    if (campaign.release_communication_id) {
      await supabase
        .from("release_communications")
        .update({
          status: "draft_created",
          mailchimp_campaign_id: remote.id,
          campaign_id: campaignId,
        })
        .eq("id", campaign.release_communication_id);
    }

    await supabase.from("message_logs").insert({
      campaign_id: campaignId,
      action: "campaign.mailchimp_draft_created",
      detail: { mailchimp_campaign_id: remote.id },
    });

    await recordAudit(supabase, {
      actorId: session.userId,
      action: "campaign.mailchimp_draft",
      entityType: "campaign",
      entityId: campaignId,
    });
  } catch (error) {
    const message =
      error instanceof MailchimpNotConfiguredError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Falha ao criar rascunho no Mailchimp.";

    await supabase
      .from("campaigns")
      .update({ status: "error", error_message: message })
      .eq("id", campaignId);

    return { ok: false, error: message };
  }

  revalidatePath("/admin/campanhas");
  revalidatePath(`/admin/campanhas/${campaignId}`);
  return { ok: true, id: campaignId };
}

export async function markCampaignAwaitingApproval(
  campaignId: string,
): Promise<ActionResult> {
  const session = await requirePermission("campaigns:approve");
  const supabase = await createClient();
  const { error } = await supabase
    .from("campaigns")
    .update({
      status: "awaiting_approval",
      approved_by: session.userId,
      approved_at: new Date().toISOString(),
    })
    .eq("id", campaignId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/campanhas");
  return { ok: true, id: campaignId };
}

/** Sincroniza status a partir do Mailchimp. Sem API, retorna erro claro. */
export async function syncCampaignStatus(
  campaignId: string,
): Promise<ActionResult> {
  await requirePermission("campaigns:approve");
  const supabase = await createClient();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", campaignId)
    .maybeSingle();

  if (!campaign) return { ok: false, error: "Campanha não encontrada." };

  if (!campaign.mailchimp_campaign_id) {
    return {
      ok: false,
      error:
        "Campanha sem ID Mailchimp. Crie o rascunho na API ou registre o envio manualmente após enviar no Mailchimp.",
    };
  }

  if (!getMailchimpConfig()) {
    return {
      ok: false,
      error: "Mailchimp não configurado. Não é possível sincronizar o status.",
    };
  }

  try {
    const remote = await MailchimpClient.fromEnv().getCampaign(
      campaign.mailchimp_campaign_id,
    );
    const sent = remote.status === "sent" || remote.status === "sending";

    await supabase
      .from("campaigns")
      .update({
        status: sent ? "sent" : campaign.status,
        sent_at: sent ? new Date().toISOString() : campaign.sent_at,
        error_message: null,
      })
      .eq("id", campaignId);

    await supabase.from("message_logs").insert({
      campaign_id: campaignId,
      action: "campaign.synced_from_mailchimp",
      detail: { status: remote.status ?? null },
    });
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Falha na sincronização.",
    };
  }

  revalidatePath("/admin/campanhas");
  return { ok: true, id: campaignId };
}
