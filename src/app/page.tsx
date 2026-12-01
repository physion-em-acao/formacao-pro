import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#0f1724] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(96,165,250,0.22),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(125,211,252,0.18),transparent_30%),linear-gradient(160deg,#101826_0%,#0b1220_55%,#111827_100%)]" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300/90">
          Formação Pro
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
          Sistema administrativo da Formação Pro
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
          Fundação tipada com Next.js, Supabase e contratos prontos para Eduzz,
          Mailchimp e WhatsApp. Gestão de alunos, cursos, matrículas, lives,
          gravações e campanhas.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/admin"
            className="rounded-xl bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            Abrir admin
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}
