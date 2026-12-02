import "server-only";

import { getServerEnv } from "@/lib/env/server";

export interface MailchimpConfig {
  apiKey: string;
  serverPrefix: string;
}

/** API keys do Mailchimp terminam com o data center da conta, ex.: `...-us21`. */
function serverPrefixFromApiKey(apiKey: string): string | null {
  const suffix = apiKey.split("-").at(-1);
  return suffix && /^[a-z]+\d+$/.test(suffix) ? suffix : null;
}

export function getMailchimpConfig(): MailchimpConfig | null {
  const env = getServerEnv();

  if (!env.MAILCHIMP_API_KEY) {
    return null;
  }

  const serverPrefix =
    env.MAILCHIMP_SERVER_PREFIX ?? serverPrefixFromApiKey(env.MAILCHIMP_API_KEY);

  return serverPrefix ? { apiKey: env.MAILCHIMP_API_KEY, serverPrefix } : null;
}
