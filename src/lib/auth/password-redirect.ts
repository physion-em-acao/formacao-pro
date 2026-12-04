import "server-only";

import { getAppUrl } from "@/lib/env/server";

import { AUTH_PASSWORD_PATH } from "./schemas";

/** URL absoluta usada nos e-mails Invite/Recovery do Supabase Auth. */
export function getPasswordRedirectTo(): string {
  const next = encodeURIComponent(AUTH_PASSWORD_PATH);
  return `${getAppUrl()}/auth/callback?next=${next}`;
}
