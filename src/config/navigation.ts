import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileBarChart,
  FileText,
  FolderKanban,
  Gauge,
  Library,
  Link2,
  Mail,
  Megaphone,
  Settings,
  Settings2,
  Shield,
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

/** Mesa de trabalho: agrupamento colapsável da sidebar (máx. 2 níveis). */
export interface AdminNavGroup {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  items: readonly AdminNavItem[];
  /**
   * Se definido, o grupo só aparece quando o usuário tem ao menos uma destas
   * permissões (além dos itens filtrados individualmente).
   */
  requireAnyPermission?: readonly Permission[];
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
    href: "/admin/relatorios",
    label: "Relatórios",
    description: "Alunos, matrículas e financeiro, com exportação em PDF e Excel.",
    permission: "records:view",
    icon: FileBarChart,
    stage: 6,
  },
  {
    href: "/admin/lancamentos",
    label: "Lançamentos",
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
    href: "/admin/links",
    label: "Links curtos",
    description: "Encurtador próprio com contagem de cliques.",
    permission: "records:view",
    icon: Link2,
    stage: 5,
  },
  {
    href: "/admin/usuarios",
    label: "Usuários",
    description: "Convite e gestão dos usuários do painel administrativo.",
    permission: "users:manage",
    icon: Shield,
    stage: 1,
  },
  {
    href: "/admin/configuracoes",
    label: "Configurações",
    description: "Seu perfil, aparência e preferências gerais.",
    permission: "records:view",
    icon: Settings,
    stage: 4,
  },
];

const byHref = (href: string) => {
  const item = adminNavItems.find((navItem) => navItem.href === href);
  if (!item) throw new Error(`Item de navegação não registrado: ${href}`);
  return item;
};

/**
 * Mesas de trabalho da sidebar.
 * Dashboard fica fora dos grupos (atalho permanente).
 * Cada grupo abre/fecha em accordion; item ativo força o grupo aberto.
 */
export const adminNavGroups: readonly AdminNavGroup[] = [
  {
    id: "gerenciamento",
    label: "Gerenciamento",
    description: "Cadastros da base e relatórios: alunos, cursos e matrículas.",
    icon: FolderKanban,
    items: [
      byHref("/admin/alunos"),
      byHref("/admin/cursos"),
      byHref("/admin/matriculas"),
      byHref("/admin/relatorios"),
    ],
  },
  {
    id: "operacao",
    label: "Operação",
    description: "Lives, gravações e conteúdos do calendário.",
    icon: CalendarDays,
    items: [byHref("/admin/lancamentos"), byHref("/admin/conteudos")],
  },
  {
    id: "comunicacao",
    label: "Comunicação",
    description: "Campanhas, modelos de mensagem e links curtos.",
    icon: Megaphone,
    items: [
      byHref("/admin/campanhas"),
      byHref("/admin/templates"),
      byHref("/admin/links"),
    ],
  },
  {
    id: "sistema",
    label: "Sistema",
    description: "Usuários do painel, aparência, comunicações e integrações.",
    icon: Settings2,
    items: [byHref("/admin/usuarios"), byHref("/admin/configuracoes")],
  },
];

/** Atalho permanente acima das mesas (não entra em accordion). */
export const adminNavHome = byHref("/admin");

/**
 * Destinos fixos da bottom nav mobile (além do item "Mais").
 * Ordem = ordem visual na barra.
 */
export const adminMobilePrimaryNav: readonly AdminNavItem[] = [
  byHref("/admin"),
  byHref("/admin/alunos"),
  byHref("/admin/matriculas"),
  byHref("/admin/lancamentos"),
];

const mobilePrimaryHrefs = new Set(
  adminMobilePrimaryNav.map((item) => item.href),
);

/** Itens que aparecem só no sheet "Mais" (não estão na barra). */
export function getAdminMobileMoreItems(
  allowedHrefs: readonly string[],
): AdminNavItem[] {
  const allowed = new Set(allowedHrefs);
  return adminNavItems.filter(
    (item) => allowed.has(item.href) && !mobilePrimaryHrefs.has(item.href),
  );
}

export function getNavItem(href: string): AdminNavItem {
  return byHref(href);
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function findNavGroupIdForPath(pathname: string): string | null {
  for (const group of adminNavGroups) {
    if (group.items.some((item) => isNavItemActive(pathname, item.href))) {
      return group.id;
    }
  }
  return null;
}
