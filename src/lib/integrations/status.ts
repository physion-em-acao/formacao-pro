import "server-only";

import { getSupabasePublicConfig } from "@/lib/env/public";
import { getServerEnv } from "@/lib/env/server";
import { isEduzzWebhookConfigured } from "@/lib/integrations/eduzz/verify";
import { getMailchimpConfig } from "@/lib/integrations/mailchimp/config";

export type IntegrationState = "configured" | "missing_config" | "planned";

export interface IntegrationStatus {
  id: "supabase" | "mailchimp" | "eduzz" | "whatsapp";
  name: string;
  purpose: string;
  state: IntegrationState;
  detail: string;
}

export function getIntegrationStatuses(): IntegrationStatus[] {
  const supabaseReady = getSupabasePublicConfig() !== null;
  const serviceRoleReady = Boolean(getServerEnv().SUPABASE_SERVICE_ROLE_KEY);
  const mailchimpReady = getMailchimpConfig() !== null;
  const eduzzReady = isEduzzWebhookConfigured();

  return [
    {
      id: "supabase",
      name: "Supabase",
      purpose: "Banco de dados e autenticação",
      state: supabaseReady ? "configured" : "missing_config",
      detail: supabaseReady
        ? serviceRoleReady
          ? "URL, chave pública e service role definidas."
          : "URL e chave pública definidas. Service role pendente para webhooks."
        : "Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    },
    {
      id: "mailchimp",
      name: "Mailchimp",
      purpose: "Campanhas de e-mail (rascunho e envio manual)",
      state: mailchimpReady ? "configured" : "missing_config",
      detail: mailchimpReady
        ? "API key definida. Chamadas reais só com a chave."
        : "Defina MAILCHIMP_API_KEY. Sem chave, nenhuma chamada HTTP é feita.",
    },
    {
      id: "eduzz",
      name: "Eduzz",
      purpose: "Sincronização de alunos e matrículas via webhook",
      state: eduzzReady ? "configured" : "missing_config",
      detail: eduzzReady
        ? "EDUZZ_WEBHOOK_SECRET definida. Validação de assinatura oficial ainda pendente."
        : "Defina EDUZZ_WEBHOOK_SECRET. Sem isso o endpoint responde 503.",
    },
    {
      id: "whatsapp",
      name: "WhatsApp",
      purpose: "Comunicações por mensagem",
      state: "planned",
      detail: "Provedor ainda não definido.",
    },
  ];
}
