# QA Master

Browser-based quality audit tool for web projects, with weighted scoring and ready-to-share reports.

**PT-BR:** Ferramenta de auditoria de qualidade para projetos web, que roda no navegador e gera relatórios.

> "Quality is not an accident, it's an audit."

**Live app:** [audit-ace-77.lovable.app](https://audit-ace-77.lovable.app)

![Audit workspace of QA Master with sample data](docs/readme-preview.jpg)

## Overview

- **Problem:** quality checks live in loose spreadsheets, with no priority and no history.
- **Solution:** one structured protocol per project, from the first test to the executive report, with no account and no backend.
- **Role of AI:** a dedicated AI Readiness workstream checks if a site can be read and cited by AI engines. The app itself does not call any AI.

## Features

- **Audit protocol:** 46 checks in 9 workstreams, including security, performance, SEO, accessibility and LGPD (Brazil's data protection law).
- **Weighted score:** each check counts by severity and leads to a maturity level.
- **Visual analysis:** radar, problem heatmap and regression timeline.
- **Action plan and report:** prioritized fixes and an executive report in Markdown.
- **Notes and evidence:** text and images attached to each check.
- **Local-first data:** everything stays in the browser, with JSON export and import.

The interface is in Brazilian Portuguese.

## Tech Stack

- **Core:** React 19, TypeScript, TanStack Start, Vite
- **Interface:** Tailwind CSS, shadcn/ui, Recharts
- **Storage:** browser localStorage
- **Platform:** Lovable, with a Cloudflare Workers build

## Getting Started

Requires [Bun](https://bun.sh).

```bash
git clone https://github.com/nauiter/audit-ace-77.git
cd audit-ace-77
bun install
bun run dev
```

If the install fails on `canvas-confetti`, two entries in `bun.lock` point to a private Lovable registry. Change them locally to `https://registry.npmjs.org/`.

| Command | What it does |
|---|---|
| `bun run build` | Production build |
| `bun run preview` | Serves the production build locally |
| `bun run lint` | Runs ESLint |
| `bun run format` | Formats with Prettier |

## Project Structure

```
src/
  components/   Shared UI
  context/      Global state
  data/         Storage layer, types and test template
  features/     Project hub, workspace and gamification
  routes/       Application routes
docs/           Technical reference
```

Docs: [data model, screens, gamification and roadmap](docs/TECHNICAL.md).

## License

Copyright © 2025-2026 Nauiter Master. All rights reserved.

This software is proprietary and confidential. Unauthorized use, copying, modification or distribution is strictly prohibited.

© Nauiter Master
