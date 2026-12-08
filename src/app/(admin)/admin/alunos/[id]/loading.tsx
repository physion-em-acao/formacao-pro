import { BrandLoader } from "@/components/brand/brand-loader";

export default function StudentDetailLoading() {
  return (
    <div className="flex min-h-[50dvh] w-full items-center justify-center px-6 py-16">
      <BrandLoader label="Abrindo aluno…" size="md" />
    </div>
  );
}
