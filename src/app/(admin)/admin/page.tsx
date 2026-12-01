import { AdminShell } from "@/components/admin/admin-shell";
import { adminNavItems } from "@/config/navigation";
import { getIntegrationHealth } from "@/lib/integrations/status";

const healthLabels = {
  supabaseConfigured: "Supabase",
  eduzzConfigured: "Eduzz",
  mailchimpConfigured: "Mailchimp",
  whatsappConfigured: "WhatsApp",
} as const;

export default function AdminHomePage() {
  const health = getIntegrationHealth();

  return (
    <AdminShell
      title="Visão geral"
      description="Fundação do sistema administrativo Formação Pro. Integrações e módulos serão evoluídos de forma incremental."
    >
      <section className="grid gap-4 md:grid-cols-2">
        {Object.entries(healthLabels).map(([key, label]) => {
          const ready = health[key as keyof typeof health];

          return (
            <article
              key={key}
              className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">
                {ready ? "Configurado" : "Pendente"}
              </p>
            </article>
          );
        })}
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Módulos planejados</h3>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {adminNavItems
            .filter((item) => item.href !== "/admin")
            .map((item) => (
              <li
                key={item.href}
                className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
              >
                <p className="font-medium text-slate-900">{item.label}</p>
                <p className="mt-1 text-sm text-slate-600">{item.description}</p>
              </li>
            ))}
        </ul>
      </section>
    </AdminShell>
  );
}
