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
      <Button variant="secondary" render={<Link href={backHref} />}>
        {backLabel}
      </Button>
      {children}
    </div>
  );
}
