# Plano: QA Master — React Multi-Projeto + Gamificação

## Visão geral
Refazer o protótipo como app TanStack Start modular, mantendo a identidade visual premium (glass cards, bordas de alto contraste, tipografia uppercase tight, acento azul `#3b82f6`). Sem backend: tudo via Context + `localStorage`, com camada de Data Access isolada para futura troca por API.

## Arquitetura de pastas

```text
src/
  routes/
    __root.tsx              # shell + providers
    index.tsx               # Project Hub
    projects.$projectId.tsx # QA Workspace
  context/
    AppStateContext.tsx     # estado global (projects, achievements, xp, theme)
    ThemeContext.tsx        # dark/light toggle persistente
  data/
    storage.ts              # camada DAL (get/set/export/import) — única que toca localStorage
    testTemplate.ts         # blocos/itens default (Autenticação, UI, Admin, Performance...)
    types.ts                # Project, TestResult, Achievement, etc.
  features/
    project-hub/
      ProjectHub.tsx
      ProjectCard.tsx
      NewProjectModal.tsx
    workspace/
      Workspace.tsx
      WorkspaceHeader.tsx   # logo, progresso global, export/import, troféus, theme
      Sidebar.tsx           # workstreams + contagem por bloco
      StatsRow.tsx          # Total / Pass / Fail / Success Rate
      TestItemCard.tsx      # radios, textarea, upload base64
      ReportGenerator.tsx   # Markdown + copiar
    gamification/
      GamificationEngine.ts # regras puras: avalia estado → conquistas novas
      TrophyShelf.tsx       # drawer no header
      AchievementToast.tsx  # toast com confetes (canvas-confetti)
  components/ui/*           # shadcn já presente
  styles.css                # tokens semânticos (oklch)
```

## Modelo de dados

```ts
type Status = 'pass' | 'fail' | 'na';

interface Project {
  id: string;
  nome: string;
  dataCriacao: string;        // ISO
  results: Record<string, Status>;
  notes: Record<string, string>;
  images: Record<string, string>; // base64
}

interface Achievement {
  id: 'first_blood' | 'bug_hunter' | 'halfway' | 'auditor_master';
  unlockedAt: string;
  projectId?: string;
}

interface AppState {
  projects: Project[];
  achievements: Achievement[]; // globais
  xp: number;
  theme: 'dark' | 'light';
}
```

Chave única no `localStorage`: `qa_master_v1`. Toda mutação passa por `storage.ts` (`loadState`, `saveState`, `exportAll`, `exportProject`, `importAll`).

## Fluxo de telas

1. **`/` Project Hub** — grid de `ProjectCard` (nome, data, barra de progresso %, contagem pass/fail), botão "Novo Projeto" abre `NewProjectModal` (input nome → cria projeto com template padrão de blocos). Ações: abrir, exportar JSON do projeto, excluir.
2. **`/projects/:projectId` Workspace** — header com progresso global do projeto, sidebar de workstreams, stats, cards de teste, gerador de relatório. Botão "voltar ao Hub" no header.

## Gamificação

`GamificationEngine.evaluate(prevState, nextState)` retorna array de conquistas recém-desbloqueadas. Regras:
- `first_blood`: qualquer item com status definido pela primeira vez (+50 XP)
- `bug_hunter`: 5 fails com nota não-vazia no mesmo projeto (+150 XP)
- `halfway`: progresso ≥ 50% num projeto (+100 XP)
- `auditor_master`: 100% num projeto (+500 XP)

Disparo: provider observa mudanças via reducer; ao desbloquear, empilha `AchievementToast` (sonner custom) + dispara `canvas-confetti`. `TrophyShelf` é um `Sheet` no header listando conquistas + XP total.

## Theming
- Tokens em `src/styles.css` (oklch) para `background`, `foreground`, `card`, `border`, `primary` (azul), `success`, `destructive`. Variante `.dark` com bordas `oklch(1 0 0 / 15%)`, light com `oklch(0 0 0 / 8%)`.
- Classes utilitárias `.glass` e `.item-card` reaproveitadas via `@layer components`.
- Toggle persiste em `state.theme`; aplica `.dark` no `<html>`.

## I/O e Relatório
- **Exportar**: botão no Hub (todos projetos) e no Workspace (projeto ativo) → download JSON.
- **Importar**: input file → valida shape → merge ou replace (modal de confirmação).
- **Relatório MD**: gera markdown por bloco com tabela `| ID | Ação | Status | Nota |`, lista de evidências e resumo final; botão copiar.

## Dependências a instalar
- `canvas-confetti` (+ `@types/canvas-confetti`)
- `lucide-react`, `sonner`, shadcn `sheet`, `dialog`, `card`, `button`, `textarea`, `progress` (já presentes)

## Pontos técnicos
- `AppStateProvider` usa `useReducer` + `useEffect` que persiste e roda o `GamificationEngine` em cada ação.
- DAL é a única camada que conhece `localStorage` — futura troca por fetch/Supabase só altera `storage.ts`.
- Upload de imagem: `FileReader.readAsDataURL` → salvo em `project.images[itemId]`; aviso de tamanho se >2MB.
- Rotas tipadas TanStack; navegação via `<Link>` e `useNavigate`.
- Responsivo: sidebar vira `Sheet` em mobile; stats em 2 colunas <lg.

## Entregáveis desta primeira versão
- Project Hub funcional com criar/abrir/excluir/exportar
- Workspace 1:1 com o protótipo, mas alimentado pelo projeto ativo
- Tema dark/light persistente
- Export/Import JSON (conta inteira e projeto)
- Gerador de Markdown + copiar
- Engine de gamificação com 4 conquistas, toast com confete, trophy shelf no header
