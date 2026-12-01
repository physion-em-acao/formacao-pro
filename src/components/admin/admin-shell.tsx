import Link from "next/link";

import { adminNavItems } from "@/config/navigation";

interface AdminShellProps {
  children: React.ReactNode;
  title: string;
  description?: string;
}

export function AdminShell({ children, title, description }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#e8eef7,transparent_45%),linear-gradient(180deg,#f7f8fa_0%,#eef1f6_100%)] text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:px-8">
        <aside className="w-full shrink-0 md:w-64">
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Formação Pro
            </p>
            <h1 className="mt-2 text-xl font-semibold text-slate-900">
              Admin
            </h1>
            <nav className="mt-6 flex flex-col gap-1">
              {adminNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        <main className="flex-1">
          <header className="mb-6">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
              {title}
            </h2>
            {description ? (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                {description}
              </p>
            ) : null}
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
