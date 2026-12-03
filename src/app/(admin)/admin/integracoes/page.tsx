import { redirect } from "next/navigation";

/** Integrações foi incorporada em Configurações. */
export default function IntegrationsRedirectPage() {
  redirect("/admin/configuracoes");
}
