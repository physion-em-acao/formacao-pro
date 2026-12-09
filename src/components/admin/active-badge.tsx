import { Badge } from "@/components/ui/badge";

/** Badge padrão de situação ativo/inativo para registros com `is_active`. */
export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "success" : "neutral"}>
      {active ? "Ativo" : "Inativo"}
    </Badge>
  );
}
