import { redirect } from "next/navigation";

/** Relatórios foi unificado no Dashboard. */
export default function ReportsRedirectPage() {
  redirect("/admin");
}
