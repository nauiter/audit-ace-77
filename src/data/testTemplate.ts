import type { TestBlock } from "./types";

export const TEST_TEMPLATE: TestBlock[] = [
  {
    id: 1,
    title: "Autenticação & Sessão",
    items: [
      { id: "1.1.1", action: "Google OAuth", criteria: "Redireciona para Google e retorna logado com avatar", severity: "high" },
      { id: "1.1.2", action: "Login Manual", criteria: "Email/Senha válidos iniciam sessão e guardam token", severity: "high" },
      { id: "1.1.4", action: "Logout Flow", criteria: "Sair limpa localStorage e reseta Header", severity: "medium" },
      { id: "1.2.1", action: "Proteção Admin", criteria: "Acesso a /fimo_admin sem role bloqueado", severity: "critical" },
    ],
  },
  {
    id: 2,
    title: "UI & Navegação Pública",
    items: [
      { id: "2.1.1", action: "Hero Section", criteria: "Título, gradientes e círculos orbitais carregam", severity: "low" },
      { id: "2.1.4", action: "Search Engine", criteria: "Filtro em tempo real na Home sem reload", severity: "medium" },
      { id: "2.2.1", action: "District Filter", criteria: "Filtragem por bairros (Beirol, etc) precisa", severity: "medium" },
      { id: "2.4.3", action: "Rating System", criteria: "+50 XP e toast após avaliação logada", severity: "low" },
    ],
  },
  {
    id: 4,
    title: "Painel de Controle (Admin)",
    items: [
      { id: "4.1.2", action: "Recharts Engine", criteria: "Gráficos de atividade renderizam sem crash", severity: "medium" },
      { id: "4.2.2", action: "CRUD Operations", criteria: "Criação de novos locais persiste no Supabase", severity: "high" },
      { id: "4.2.5", action: "Storage Upload", criteria: "Imagens sobem para o bucket com preview", severity: "high" },
    ],
  },
  {
    id: 5,
    title: "Performance & SEO",
    items: [
      { id: "5.1.1", action: "Core Web Vitals", criteria: "LCP abaixo de 2.5s medido no Chrome", severity: "high" },
      { id: "7.1.1", action: "Meta Tags Engine", criteria: "OG:Tags e Titles dinâmicos por página", severity: "medium" },
    ],
  },
];

export function totalItems(): number {
  return TEST_TEMPLATE.reduce((acc, b) => acc + b.items.length, 0);
}
