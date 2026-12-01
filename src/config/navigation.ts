export interface AdminNavItem {
  href: string;
  label: string;
  description: string;
}

export const adminNavItems: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Visão geral",
    description: "Status da fundação e integrações",
  },
  {
    href: "/admin/alunos",
    label: "Alunos",
    description: "Cadastro e sincronização de alunos",
  },
  {
    href: "/admin/cursos",
    label: "Cursos",
    description: "Catálogo e produtos Eduzz vinculados",
  },
  {
    href: "/admin/matriculas",
    label: "Matrículas",
    description: "Vínculo aluno-curso e status de acesso",
  },
  {
    href: "/admin/calendarios",
    label: "Calendários",
    description: "Lives mensais independentes por curso",
  },
  {
    href: "/admin/gravacoes",
    label: "Gravações",
    description: "Conteúdos e mídias publicáveis",
  },
  {
    href: "/admin/campanhas",
    label: "Campanhas",
    description: "Preparação e aprovação de e-mails",
  },
];
