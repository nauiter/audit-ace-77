# QA Master

> Plataforma local-first de auditoria de qualidade de software com gamificação e geração de relatórios

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-Proprietary-red)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6)
![TanStack](https://img.shields.io/badge/TanStack-Start-ff4154)

---

## Sobre

**QA Master** é uma ferramenta browser-based para engenheiros de QA executarem protocolos de teste estruturados em múltiplos projetos. Sem conta, sem backend — todo o estado é armazenado localmente via `localStorage`, com suporte a export/import JSON e geração de relatórios Markdown.

### Principais Features

| Feature | Descrição |
|---------|-----------|
| 📁 **Project Hub** | Criação e gestão de múltiplos projetos de auditoria |
| 🧪 **QA Workspace** | Execução de testes com status Pass / Fail / N/A |
| 📝 **Notas & Evidências** | Anotações textuais e upload de imagens por item |
| 📊 **Dashboard de Estatísticas** | KPIs, gráfico comparativo por projeto e distribuição global |
| 📄 **Gerador de Relatório** | Exportação em Markdown com tabelas e resumo por bloco |
| 🎮 **Gamificação** | XP, conquistas e trophy shelf com canvas-confetti |
| 🌙 **Tema Dark/Light** | Alternância de tema persistida localmente |
| 💾 **Export/Import JSON** | Backup e restauração completa do estado |

---

## Stack Tecnológica

### Frontend

| Tecnologia | Versão | Uso |
|------------|--------|-----|
| React | 19.x | UI Library |
| TypeScript | 5.x | Type Safety |
| Vite | 7.x | Build Tool |
| TanStack Start | 1.x | SSR Framework + File-based Router |
| TanStack Query | 5.x | Server State |
| Tailwind CSS | 4.x | Styling |
| Shadcn UI | Latest | Component Library |
| Radix UI | Latest | Primitives acessíveis |
| Recharts | 2.x | Gráficos e visualizações |
| Lucide React | Latest | Ícones |
| Sonner | 2.x | Notificações toast |
| canvas-confetti | 1.x | Animações de conquista |

### Deploy & Infra

| Serviço | Uso |
|---------|-----|
| Cloudflare Workers | Deploy (via `@cloudflare/vite-plugin`) |
| localStorage | Persistência local (sem backend) |

---

## Arquitetura

```
src/
├── routes/
│   ├── __root.tsx               # Shell + providers globais
│   ├── index.tsx                # Project Hub (/)
│   └── projects.$projectId.tsx  # QA Workspace (/projects/:id)
├── context/
│   └── AppStateContext.tsx      # Estado global via useReducer + localStorage
├── data/
│   ├── storage.ts               # DAL — única camada que toca localStorage
│   ├── testTemplate.ts          # Template padrão de blocos e itens de teste
│   └── types.ts                 # Project, TestItem, Achievement, AppState
├── features/
│   ├── project-hub/
│   │   ├── ProjectHub.tsx       # Tela inicial com listagem e ações
│   │   ├── StatsPanel.tsx       # Dashboard de estatísticas agregadas
│   │   └── ThemeToggle.tsx      # Botão de alternância dark/light
│   ├── workspace/
│   │   ├── Workspace.tsx        # Shell do workspace com sidebar e stats
│   │   ├── TestItemCard.tsx     # Card de item com radios, notas e imagem
│   │   └── ReportGenerator.tsx  # Gerador de relatório Markdown
│   └── gamification/
│       ├── GamificationEngine.ts # Regras puras de conquistas
│       └── TrophyShelf.tsx       # Sheet com conquistas e XP total
└── components/ui/                # Componentes shadcn/ui
```

---

## Modelo de Dados

```ts
type Status = "pass" | "fail" | "na";

interface Project {
  id: string;
  nome: string;
  dataCriacao: string;           // ISO
  results: Record<string, Status>;
  notes:   Record<string, string>;
  images:  Record<string, string>; // base64
}

interface Achievement {
  id: "first_blood" | "bug_hunter" | "halfway" | "auditor_master";
  unlockedAt: string;
  projectId?: string;
}

interface AppState {
  projects:     Project[];
  achievements: Achievement[];
  xp:           number;
  theme:        "dark" | "light";
}
```

Chave única no `localStorage`: `qa_master_v1`. Toda mutação passa por `storage.ts` — a única camada que conhece o storage, facilitando troca futura por uma API.

---

## Fluxo de Telas

### `/` — Project Hub
Grid de projetos com nome, data de criação, barra de progresso e contagem pass/fail. Dashboard de estatísticas com KPIs e gráficos. Ações: criar, abrir, exportar JSON e excluir projeto. Importação de backup completo via JSON.

### `/projects/:id` — QA Workspace
Header com progresso global do projeto. Sidebar de workstreams com contagem por bloco (vira Sheet em mobile). Stats row: Total Cases / Pass / Fail / Success Rate. Cards de teste com radios (Pass/Fail/NA), campo de notas e upload de imagem. Gerador de relatório Markdown com botão copiar.

---

## Gamificação

`GamificationEngine.evaluate(prevProjects, nextProjects, achievements)` retorna conquistas recém-desbloqueadas. O provider observa mudanças via `useEffect` no reducer e dispara toasts + confete ao desbloquear.

| Conquista | Condição | XP |
|-----------|----------|----|
| **Primeiro Sangue** | Primeiro item avaliado em qualquer projeto | +50 |
| **Bug Hunter** | 5 falhas com nota documentada no mesmo projeto | +150 |
| **Metade do Caminho** | Atingiu 50% de progresso em um projeto | +100 |
| **Auditor Master** | 100% de conclusão em um projeto | +500 |

---

## Instalação

```bash
# Clone o repositório
git clone https://github.com/nauiter/audit-ace-77.git
cd audit-ace-77

# Instale dependências
bun install

# Inicie o servidor de desenvolvimento
bun run dev
```

---

## Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `bun run dev` | Inicia servidor de desenvolvimento |
| `bun run build` | Build de produção |
| `bun run preview` | Preview do build |
| `bun run lint` | Executa ESLint |
| `bun run format` | Formata com Prettier |

---

## Design System

Tokens semânticos em `src/styles.css` usando escala `oklch`:

| Token | Uso |
|-------|-----|
| `--primary` | Azul/índigo — ações e destaques |
| `--success` | Verde — status Pass |
| `--destructive` | Vermelho — status Fail |
| `--muted` | Cinza — backgrounds e textos secundários |

Classes utilitárias customizadas:

- `.glass` — card com backdrop-blur e opacidade
- `.item-card` — card com hover de borda elevada

Tipografia: uppercase tight, tracking widest, font-black — estilo editorial premium.

---

## Segurança & Privacidade

| Aspecto | Implementação |
|---------|---------------|
| **Zero Backend** | Nenhum dado enviado a servidores externos |
| **Local-first** | 100% dos dados no `localStorage` do usuário |
| **Export/Import** | Usuário controla seus próprios backups |
| **Sem autenticação** | Não requer conta ou credenciais |

---

## Roadmap

- [ ] Templates de checklist configuráveis pelo usuário
- [ ] Filtro e busca de projetos no Hub
- [ ] Exportação de relatório em PDF
- [ ] Suporte a múltiplos templates por projeto
- [ ] Sincronização opcional via API

---

## Licença

Copyright © 2025-2026 Nauiter Master. Todos os direitos reservados.

Este software é proprietário e confidencial. Uso, cópia, modificação ou distribuição não autorizados são estritamente proibidos.

---

<p align="center">
  <strong>QA Master</strong> — Qualidade não é acidente, é auditoria. 🧪
</p>
