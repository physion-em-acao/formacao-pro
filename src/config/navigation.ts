import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  Gauge,
  Library,
  Mail,
  Plug,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { Permission } from "@/lib/auth/permissions";

export interface AdminNavItem {
  href: string;
  label: string;
  description: string;
  permission: Permission;
  icon: LucideIcon;
  /** Etapa do plano em que o módulo passa a funcionar. */
  stage: number;
}

export const adminNavItems: readonly AdminNavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    description: "Visão geral de alunos, lives, gravações e campanhas.",
    permission: "records:view",
    icon: Gauge,
    stage: 1,
  },
  {
    href: "/admin/alunos",
    label: "Alunos",
    description: "Cadastro de alunos, preferências de comunicação e consentimento.",
    permission: "records:view",
    icon: Users,
    stage: 2,
  },
  {
    href: "/admin/cursos",
    label: "Cursos",
    description: "Catálogo de cursos e vínculo com produtos da Eduzz.",
    permission: "records:view",
    icon: BookOpen,
    stage: 2,
  },
  {
    href: "/admin/matriculas",
    label: "Matrículas",
    description: "Situação de cada aluno em cada curso, sincronizada com a Eduzz.",
    permission: "records:view",
    icon: ClipboardList,
    stage: 2,
  },
  {
    href: "/admin/lancamentos",
    label: "Lançamentos Mensais",
    description: "Calendário de lives por curso, reagendamentos e gravações.",
    permission: "records:view",
    icon: CalendarDays,
    stage: 4,
  },
  {
    href: "/admin/conteudos",
    label: "Conteúdos",
    description: "Aulas, materiais e arquivos associados aos lançamentos.",
    permission: "records:view",
    icon: Library,
    stage: 4,
  },
  {
    href: "/admin/campanhas",
    label: "Campanhas",
    description: "Rascunhos no Mailchimp, aprovação e acompanhamento de envio.",
    permission: "records:view",
    icon: Mail,
    stage: 5,
  },
  {
    href: "/admin/templates",
    label: "Templates",
    description: "Modelos editáveis das quatro comunicações de cada lançamento.",
    permission: "records:view",
    icon: FileText,
    stage: 5,
  },
  {
    href: "/admin/integracoes",
    label: "Integrações",
    description: "Situação da configuração de Supabase, Mailchimp, Eduzz e WhatsApp.",
    permission: "integrations:manage",
    icon: Plug,
    stage: 1,
  },
  {
    href: "/admin/configuracoes",
    label: "Configurações",
    description: "Antecedência das comunicações, usuários e preferências gerais.",
    permission: "settings:manage",
    icon: Settings,
    stage: 4,
  },
  {
    href: "/admin/relatorios",
    label: "Relatórios",
    description: "Indicadores de matrículas, lives e desempenho de campanhas.",
    permission: "records:view",
    icon: BarChart3,
    stage: 7,
  },
];

export function getNavItem(href: string): AdminNavItem {
  const item = adminNavItems.find((navItem) => navItem.href === href);

  if (!item) {
    throw new Error(`Item de navegação não registrado: ${href}`);
  }

  return item;
}
