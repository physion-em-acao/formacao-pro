import "server-only";

import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  ilikePattern,
  pageRange,
  type PaginatedResult,
} from "@/lib/admin/list-params";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type MessageTemplate =
  Database["public"]["Tables"]["message_templates"]["Row"];
export type Campaign = Database["public"]["Tables"]["campaigns"]["Row"];
export type CampaignStatus = Database["public"]["Enums"]["campaign_status"];
export type CommunicationType =
  Database["public"]["Enums"]["communication_type"];

export type ListTemplatesParams = {
  q?: string;
  communicationType?: CommunicationType;
  page?: number;
  pageSize?: number;
};

export type ListCampaignsParams = {
  q?: string;
  status?: CampaignStatus;
  page?: number;
  pageSize?: number;
};

export async function listTemplates() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("message_templates")
    .select("*")
    .order("communication_type");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listTemplatesPaged(
  params: ListTemplatesParams = {},
): Promise<PaginatedResult<MessageTemplate>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("message_templates")
    .select("*", { count: "exact" })
    .order("communication_type");

  if (params.communicationType) {
    query = query.eq("communication_type", params.communicationType);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(`name.ilike.${pattern},subject.ilike.${pattern}`);
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return buildPaginatedResult(data ?? [], count ?? 0, page, pageSize);
}

export async function getTemplate(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("message_templates")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function listCampaigns() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listCampaignsPaged(
  params: ListCampaignsParams = {},
): Promise<PaginatedResult<Campaign>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("campaigns")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (params.status) {
    query = query.eq("status", params.status);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(
      `name.ilike.${pattern},subject.ilike.${pattern},mailchimp_campaign_id.ilike.${pattern}`,
    );
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return buildPaginatedResult(data ?? [], count ?? 0, page, pageSize);
}

export async function getCampaign(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function countAwaitingCampaigns() {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("campaigns")
    .select("id", { count: "exact", head: true })
    .eq("status", "awaiting_approval");
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export type CampaignStatusCounts = Record<CampaignStatus, number>;

const CAMPAIGN_STATUSES: CampaignStatus[] = [
  "planned",
  "draft_created",
  "awaiting_approval",
  "sent",
  "canceled",
  "error",
];

/** Contagem de campanhas por status (consultas head em paralelo). */
export async function countCampaignsByStatus(): Promise<CampaignStatusCounts> {
  const supabase = await createClient();
  const results = await Promise.all(
    CAMPAIGN_STATUSES.map((status) =>
      supabase
        .from("campaigns")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );

  const counts = {} as CampaignStatusCounts;
  CAMPAIGN_STATUSES.forEach((status, index) => {
    const { count, error } = results[index];
    if (error) throw new Error(error.message);
    counts[status] = count ?? 0;
  });
  return counts;
}

export async function countSentCampaigns() {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("campaigns")
    .select("id", { count: "exact", head: true })
    .eq("status", "sent");
  if (error) throw new Error(error.message);
  return count ?? 0;
}
