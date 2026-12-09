import { BrandLoader } from "@/components/brand/brand-loader";

export default function EditStudentLoading() {
  return (
    <div className="flex min-h-[50dvh] w-full items-center justify-center px-6 py-16">
      <BrandLoader label="Abrindo cadastro…" size="md" />
    </div>
  );
}
