# QA Master: technical reference

Details moved from the README on 2026-12-22.

## Tech Stack

### Frontend

| Technology | Version | Use |
|---|---|---|
| React | 19.x | UI library |
| TypeScript | 5.x | Type safety |
| Vite | 7.x | Build tool |
| TanStack Start | 1.x | SSR framework + file-based router |
| TanStack Query | 5.x | Server state |
| Tailwind CSS | 4.x | Styling |
| shadcn/ui | latest | Component library |
| Radix UI | latest | Accessible primitives |
| Recharts | 2.x | Charts and visualizations |
| Lucide React | latest | Icons |
| Sonner | 2.x | Toast notifications |
| canvas-confetti | 1.x | Achievement animations |

### Deploy & Infra

| Service | Use |
|---|---|
| Cloudflare Workers | Deploy (via `@cloudflare/vite-plugin`) |
| localStorage | Local persistence (no backend) |

## Project Structure

```
src/
├── routes/
│   ├── __root.tsx               Shell + global providers
│   ├── index.tsx                Project Hub (/)
│   └── projects.$projectId.tsx  QA Workspace (/projects/:id)
├── context/
│   └── AppStateContext.tsx      Global state via useReducer + localStorage
├── data/
│   ├── storage.ts               DAL: the only layer that touches localStorage
│   ├── testTemplate.ts          Default template of test blocks and items
│   └── types.ts                 Project, TestItem, Achievement, AppState
├── features/
│   ├── project-hub/
│   │   ├── ProjectHub.tsx       Home screen with listing and actions
│   │   ├── StatsPanel.tsx       Aggregated stats dashboard
│   │   └── ThemeToggle.tsx      Dark/light toggle button
│   ├── workspace/
│   │   ├── Workspace.tsx        Workspace shell with sidebar and stats
│   │   ├── TestItemCard.tsx     Item card with radios, notes and image
│   │   ├── ReportGenerator.tsx  Markdown report generator
│   │   ├── ActionPlan.tsx       Prioritized action plan
│   │   ├── ProblemHeatmap.tsx   Problems by workstream and severity
│   │   ├── RegressionTimeline.tsx Score history from snapshots
│   │   ├── ScoreVisuals.tsx     Weighted score and maturity level
│   │   └── WorkstreamRadar.tsx  Radar chart by workstream
│   └── gamification/
│       ├── GamificationEngine.ts Pure achievement-unlock rules
│       └── TrophyShelf.tsx       Sheet with achievements and total XP
└── components/ui/                shadcn/ui components
```

## Data Model

```ts
type Status = "pass" | "fail" | "na";

type Severity = "low" | "medium" | "high" | "critical"; // weights 1, 3, 5, 10

interface Snapshot {
  date: string;                     // ISO
  score: number;                    // 0-100, weighted
  coverage: number;                 // 0-100
}

interface Project {
  id: string;
  nome: string;
  dataCriacao: string;              // ISO
  results: Record<string, Status>;
  notes:   Record<string, string>;
  images:  Record<string, string>;  // base64
  snapshots?: Snapshot[];           // regression timeline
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

Single `localStorage` key: `qa_master_v1`. Every mutation goes through `storage.ts`, the only layer that knows about storage, which makes a future API swap easier.

## Screen Flow

### `/`: Project Hub

Grid of projects with name, creation date, progress bar and pass/fail count. Stats dashboard with KPIs and charts. Actions: create, open, export JSON and delete project. Full backup import via JSON.

### `/projects/:id`: QA Workspace

Header with the project's global progress. Workstream sidebar with per-block counts (becomes a Sheet on mobile). Stats row: Total Cases / Pass / Fail / Success Rate. Test cards with radios (Pass/Fail/NA), a notes field and image upload. Markdown report generator with a copy button.

## Gamification

`GamificationEngine.evaluate(prevProjects, nextProjects, achievements)` returns newly unlocked achievements. The provider watches state changes via `useEffect` on the reducer and fires toasts + confetti on unlock.

| Achievement | Condition | XP |
|---|---|---|
| First Blood | First item evaluated in any project | +50 |
| Bug Hunter | 5 failures with a documented note in the same project | +150 |
| Halfway There | Reached 50% progress on a project | +100 |
| Auditor Master | 100% completion on a project | +500 |

## Design System

Semantic tokens in `src/styles.css` using the `oklch` color scale:

| Token | Use |
|---|---|
| `--primary` | Blue/indigo: actions and highlights |
| `--success` | Green: Pass status |
| `--destructive` | Red: Fail status |
| `--muted` | Gray: backgrounds and secondary text |

Custom utility classes:
- `.glass`: card with backdrop-blur and opacity
- `.item-card`: card with an elevated border on hover

Typography: tight uppercase, widest tracking, font-black: premium editorial style.

## Security & Privacy

| Aspect | Implementation |
|---|---|
| Zero Backend | No data sent to external servers |
| Local-first | 100% of the data lives in the user's localStorage |
| Export/Import | User controls their own backups |
| No Authentication | No account or credentials required |

## Roadmap

- [ ] User-configurable checklist templates
- [ ] Project search and filtering in the Hub
- [ ] PDF report export
- [ ] Support for multiple templates per project
- [ ] Optional API sync
