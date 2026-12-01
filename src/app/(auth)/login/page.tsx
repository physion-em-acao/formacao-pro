import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#dbe7f5,transparent_40%),#f5f7fb] px-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Formação Pro
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">
          Acesso administrativo
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          A autenticação via Supabase Auth será conectada na próxima fase.
          Por enquanto, use esta rota como ponto de entrada do fluxo.
        </p>
        <Link
          href="/admin"
          className="mt-6 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Ir para o admin
        </Link>
      </section>
    </main>
  );
}
