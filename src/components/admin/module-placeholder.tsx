interface ModulePlaceholderProps {
  moduleName: string;
  nextSteps: string[];
}

export function ModulePlaceholder({
  moduleName,
  nextSteps,
}: ModulePlaceholderProps) {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6">
      <p className="text-sm font-medium text-slate-500">Módulo em fundação</p>
      <h3 className="mt-1 text-xl font-semibold text-slate-900">{moduleName}</h3>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-600">
        {nextSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
    </section>
  );
}
