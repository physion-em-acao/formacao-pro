import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { recordNotificationForRoles } from "@/lib/notifications/record";
import { formatMoneyCents } from "@/lib/records/students/format";
import type { Database } from "@/types/database";

import { isPushConfigured } from "./config";
import { SALE_PUSH_ROLES } from "./roles";
import { sendPushToRoles } from "./send";
import type { PushPayload } from "./types";

export interface SalePushDetails {
  eduzzSaleId: string;
  studentId: string;
  studentName: string;
  courseName: string;
  amountCents: number;
  currency?: string | null;
  originLabel: string;
  isRenewal: boolean;
}

export function buildSalePushPayload(details: SalePushDetails): PushPayload {
  const parts = [
    details.studentName,
    details.courseName,
    formatMoneyCents(details.amountCents, details.currency ?? "BRL"),
    `Origem: ${details.originLabel || "Direto"}`,
  ];

  return {
    title: details.isRenewal ? "Renovação" : "Nova venda",
    body: parts.join(" · "),
    url: `/admin/alunos/${details.studentId}`,
    tag: `sale-${details.eduzzSaleId}`,
  };
}

async function loadNames(
  supabase: SupabaseClient<Database>,
  studentId: string,
  courseId: string,
): Promise<{ studentName: string | null; courseName: string | null }> {
  const [student, course] = await Promise.all([
    supabase.from("students").select("full_name").eq("id", studentId).maybeSingle(),
    supabase.from("courses").select("name").eq("id", courseId).maybeSingle(),
  ]);

  return {
    studentName: student.data?.full_name ?? null,
    courseName: course.data?.name ?? null,
  };
}

/**
 * Avisa owner/admin sobre venda paga: grava na central do painel e envia push
 * (quando configurado). Nunca lança: falhas apenas são logadas.
 */
export async function notifySale(
  supabase: SupabaseClient<Database>,
  input: Omit<SalePushDetails, "studentName" | "courseName"> & {
    courseId: string;
    fallbackStudentName?: string | null;
  },
): Promise<void> {
  try {
    const names = await loadNames(supabase, input.studentId, input.courseId);
    const payload = buildSalePushPayload({
      ...input,
      studentName: names.studentName ?? input.fallbackStudentName ?? "Aluno",
      courseName: names.courseName ?? "Curso",
    });

    await Promise.all([
      recordNotificationForRoles(SALE_PUSH_ROLES, {
        kind: input.isRenewal ? "renewal" : "sale",
        title: payload.title,
        body: payload.body,
        url: payload.url,
        dedupeKey: payload.tag,
      }),
      isPushConfigured() ? sendPushToRoles(SALE_PUSH_ROLES, payload) : null,
    ]);
  } catch (error) {
    console.error("[push] notifySale falhou", input.eduzzSaleId, error);
  }
}
