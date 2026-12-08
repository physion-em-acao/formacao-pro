import { BrandLoader } from "@/components/brand/brand-loader";

export default function AdminLoading() {
  return (
    <div className="flex min-h-[50dvh] w-full items-center justify-center px-6 py-16">
      <BrandLoader size="md" />
    </div>
  );
}
