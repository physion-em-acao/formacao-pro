"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

import { AdminSelectField } from "@/components/admin/admin-select-field";

interface ReportMonthSelectProps {
  value: string;
  options: Array<{ value: string; label: string }>;
}

export function ReportMonthSelect({ value, options }: ReportMonthSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex w-full flex-col gap-1.5 sm:max-w-xs">
      <span className="text-xs text-muted-foreground">Mês de referência</span>
      <AdminSelectField
        value={value}
        options={options}
        disabled={pending}
        triggerClassName="h-10 rounded-2xl bg-surface"
        onValueChange={(next) =>
          startTransition(() => router.push(`${pathname}?mes=${next}`))
        }
      />
    </div>
  );
}
