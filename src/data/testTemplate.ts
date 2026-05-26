import type { TestBlock } from "./types";

export const TEST_TEMPLATE: TestBlock[] = [
  {
    id: 1,
    title: "Autenticação & Sessão",
    items: [
      {
        id: "1.1.1",
        action: "Google OAuth",
        criteria: "Redireciona para Google e retorna logado com avatar",
        severity: "high",
        recommendation: "Valide o callback URL e o escopo openid+email+profile. Confirme renovação de token e tratamento de erro de consent denied.",
      },
      {
        id: "1.1.2",
        action: "Login Manual",
        criteria: "Email/Senha válidos iniciam sessão e guardam token",
        severity: "high",
        recommendation: "Garanta rate limiting por IP, mensagens de erro genéricas (evite enumeração) e bcrypt/argon2 no hash da senha.",
      },
      {
        id: "1.1.4",
        action: "Logout Flow",
        criteria: "Sair limpa localStorage e reseta Header",
        severity: "medium",
        recommendation: "Invalide o token também no servidor (revocation list) e limpe cookies httpOnly se houver.",
      },
      {
        id: "1.2.1",
        action: "Proteção Admin",
        criteria: "Acesso a /fimo_admin sem role bloqueado",
        severity: "critical",
        recommendation: "Verifique role no servidor — nunca apenas no client. Use middleware/guard com checagem de RLS no Supabase.",
      },
    ],
  },
  {
    id: 2,
    title: "UI & Navegação Pública",
    items: [
      {
        id: "2.1.1",
        action: "Hero Section",
        criteria: "Título, gradientes e círculos orbitais carregam",
        severity: "low",
        recommendation: "Use preload da fonte principal e reserve espaço (CLS) para o hero.",
      },
      {
        id: "2.1.4",
        action: "Search Engine",
        criteria: "Filtro em tempo real na Home sem reload",
        severity: "medium",
        recommendation: "Aplique debounce (300ms) e mostre estado vazio com sugestões.",
      },
      {
        id: "2.2.1",
        action: "District Filter",
        criteria: "Filtragem por bairros (Beirol, etc) precisa",
        severity: "medium",
        recommendation: "Normalize acentuação e caixa antes de comparar; persista a seleção em querystring.",
      },
      {
        id: "2.4.3",
        action: "Rating System",
        criteria: "+50 XP e toast após avaliação logada",
        severity: "low",
        recommendation: "Bloqueie múltiplas avaliações por usuário e mostre feedback otimista.",
      },
    ],
  },
  {
    id: 3,
    title: "Segurança (OWASP)",
    items: [
      {
        id: "3.1.1",
        action: "HTTPS & HSTS",
        criteria: "Todo tráfego força HTTPS com header HSTS",
        severity: "critical",
        recommendation: "Configure Strict-Transport-Security: max-age=63072000; includeSubDomains; preload.",
      },
      {
        id: "3.1.2",
        action: "Content Security Policy",
        criteria: "CSP restritiva sem unsafe-inline em produção",
        severity: "high",
        recommendation: "Comece com default-src 'self' e adicione apenas origens necessárias. Use nonce para scripts inline.",
      },
      {
        id: "3.1.3",
        action: "Proteção XSS",
        criteria: "Inputs e markdown renderizados são sanitizados",
        severity: "critical",
        recommendation: "Evite dangerouslySetInnerHTML. Quando necessário, use DOMPurify e escape no servidor.",
      },
      {
        id: "3.1.4",
        action: "Injeção SQL/NoSQL",
        criteria: "Queries usam parametrização — nunca string concat",
        severity: "critical",
        recommendation: "Use sempre o client oficial com placeholders e ative RLS no Supabase.",
      },
      {
        id: "3.1.5",
        action: "Rate Limiting",
        criteria: "Endpoints de auth e write têm limite por IP",
        severity: "high",
        recommendation: "Implemente edge rate limit (ex: Cloudflare/Upstash) com janela deslizante.",
      },
      {
        id: "3.1.6",
        action: "Gestão de Secrets",
        criteria: "Nenhuma chave privada exposta no client bundle",
        severity: "critical",
        recommendation: "Apenas VITE_* públicos no client. Service role e API keys ficam em server functions.",
      },
    ],
  },
  {
    id: 4,
    title: "Painel de Controle (Admin)",
    items: [
      {
        id: "4.1.2",
        action: "Recharts Engine",
        criteria: "Gráficos de atividade renderizam sem crash",
        severity: "medium",
        recommendation: "Trate dataset vazio com estado de loading/empty para não quebrar o ResponsiveContainer.",
      },
      {
        id: "4.2.2",
        action: "CRUD Operations",
        criteria: "Criação de novos locais persiste no Supabase",
        severity: "high",
        recommendation: "Valide payload com Zod no servidor e devolva erros estruturados.",
      },
      {
        id: "4.2.5",
        action: "Storage Upload",
        criteria: "Imagens sobem para o bucket com preview",
        severity: "high",
        recommendation: "Limite tipo (image/*) e tamanho, gere thumbnail e use signed URLs para leitura privada.",
      },
    ],
  },
  {
    id: 5,
    title: "Performance & SEO",
    items: [
      {
        id: "5.1.1",
        action: "Core Web Vitals",
        criteria: "LCP abaixo de 2.5s medido no Chrome",
        severity: "high",
        recommendation: "Pré-carregue a imagem do hero, use fetchpriority='high' e adie scripts não críticos.",
      },
      {
        id: "7.1.1",
        action: "Meta Tags Engine",
        criteria: "OG:Tags e Titles dinâmicos por página",
        severity: "medium",
        recommendation: "Defina head() em cada rota TanStack com title/description/og únicos por página.",
      },
    ],
  },
  {
    id: 6,
    title: "Acessibilidade (WCAG AA)",
    items: [
      {
        id: "6.1.1",
        action: "Contraste de Cores",
        criteria: "Texto atinge razão de contraste ≥ 4.5:1",
        severity: "high",
        recommendation: "Audite tokens de cor com axe/Lighthouse e ajuste foreground vs background em ambos os temas.",
      },
      {
        id: "6.1.2",
        action: "Navegação por Teclado",
        criteria: "Toda ação é acessível via Tab/Enter/Esc",
        severity: "high",
        recommendation: "Garanta foco visível, ordem lógica de tab e trap de foco em modais.",
      },
      {
        id: "6.1.3",
        action: "Labels & ARIA",
        criteria: "Inputs e botões icon-only têm aria-label",
        severity: "medium",
        recommendation: "Associe <label htmlFor> a cada input e use aria-label em botões só com ícone.",
      },
      {
        id: "6.1.4",
        action: "Texto Alternativo",
        criteria: "Todas as imagens significativas têm alt descritivo",
        severity: "medium",
        recommendation: "Use alt='' para imagens decorativas e alt descritivo para conteúdo informativo.",
      },
      {
        id: "6.1.5",
        action: "Estrutura Semântica",
        criteria: "Hierarquia de headings (h1→h6) consistente",
        severity: "low",
        recommendation: "Um único h1 por página e não pule níveis. Use landmarks (header/nav/main/footer).",
      },
    ],
  },
  {
    id: 7,
    title: "LGPD & Compliance",
    items: [
      {
        id: "7.2.1",
        action: "Banner de Consentimento",
        criteria: "Cookies não essenciais só após opt-in explícito",
        severity: "high",
        recommendation: "Bloqueie analytics/tracking até consent. Permita revogar a qualquer momento.",
      },
      {
        id: "7.2.2",
        action: "Política de Privacidade",
        criteria: "Página acessível com bases legais e DPO",
        severity: "high",
        recommendation: "Liste finalidades, retenção, compartilhamento e contato do encarregado (DPO).",
      },
      {
        id: "7.2.3",
        action: "Direitos do Titular",
        criteria: "Usuário pode exportar e excluir seus dados",
        severity: "critical",
        recommendation: "Ofereça fluxo de export (JSON) e delete account com confirmação dupla.",
      },
      {
        id: "7.2.4",
        action: "Minimização de Dados",
        criteria: "Coleta apenas o estritamente necessário",
        severity: "medium",
        recommendation: "Revise formulários e remova campos opcionais sem uso. Anonimize logs.",
      },
      {
        id: "7.2.5",
        action: "Retenção & Backups",
        criteria: "Política de retenção e expurgo definida",
        severity: "medium",
        recommendation: "Documente prazo de retenção por categoria e configure expurgo automático.",
      },
    ],
  },
];

export function totalItems(): number {
  return TEST_TEMPLATE.reduce((acc, b) => acc + b.items.length, 0);
}
