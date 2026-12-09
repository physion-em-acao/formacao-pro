import { BrandLoader } from "@/components/brand/brand-loader";

/** Loader padrão do painel (loading.tsx e fallback do AdminRoute). */
export function EntityLoading({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[50dvh] w-full items-center justify-center px-6 py-16">
      <BrandLoader label={label} size="md" />
    </div>
  );
}
