import Link from "next/link";

import { formActionsClassName } from "@/components/admin/form-styles";
import { Button } from "@/components/ui/button";

interface FormFooterActionsProps {
  backHref: string;
  backLabel?: string;
  children: React.ReactNode;
}

export function FormFooterActions({
  backHref,
  backLabel = "Voltar",
  children,
}: FormFooterActionsProps) {
  return (
    <div className={formActionsClassName}>
      <Button
        variant="secondary"
        className="h-11 w-full sm:h-10 sm:w-auto"
        render={<Link href={backHref} />}
      >
        {backLabel}
      </Button>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center [&_[data-slot=button]]:h-11 [&_[data-slot=button]]:w-full sm:[&_[data-slot=button]]:h-10 sm:[&_[data-slot=button]]:w-auto">
        {children}
      </div>
    </div>
  );
}
