# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## MANDATORY: Agent Orchestration

**ALWAYS use the `tech-lead-orchestrator` agent at the START of every new conversation or significant task.**

### How to Invoke
```
Task tool with:
- subagent_type: "tech-lead-orchestrator"
- prompt: "[Task description]"
```

### Purpose
The tech-lead-orchestrator analyzes requirements and delegates ALL implementation tasks to specialized sub-agents. The main agent should NEVER implement code directly - only delegate.

### Available Specialist Agents
Located in `/Users/diegoram/.claude/agents/`:

| Agent | Use For |
|-------|---------|
| `api-architect` | API design, OpenAPI/GraphQL specs, REST contracts |
| `backend-enginner` | Server-side code, any language/framework |
| `code-reviewer` | Security-aware reviews, quality gates (use AFTER implementations) |
| `frontend-developer` | UI/UX, responsive interfaces, vanilla JS/TS |
| `jorge` | View-Section-Component architecture for React/Next.js + MUI |
| `payment-expert-integrator` | Stripe, PayPal, MercadoPago, payment flows |
| `performance-optimizer` | Performance bottlenecks, scaling optimization |
| `product-researcher` | Market analysis, competitive intelligence |
| `react-nextjs-expert` | Next.js SSR/SSG, React Server Components |
| `tailwind-frontend-expert` | Tailwind CSS, utility-first styling |
| `vite-expert` | Vite build tool, dev server, bundling optimization |

### Execution Rules
- **Maximum 2 agents running in parallel**
- Prefer specific agents over generic (e.g., `vite-expert` > `frontend-developer` for Vite issues)
- Always end with `code-reviewer` for quality assurance
- Validate agent exists before delegation

### Recommended Patterns for This Project
- **Full implementation**: `api-architect` → `vite-expert` → `react-nextjs-expert` → `tailwind-frontend-expert` → `code-reviewer`
- **UI/Styling work**: `tailwind-frontend-expert` → `frontend-developer` → `code-reviewer`
- **Build issues**: `vite-expert` → `performance-optimizer` → `code-reviewer`
- **New features**: `tech-lead-orchestrator` (analyzes) → delegates to specialists

---

## Project Overview

A local web application for managing shooting tournaments with "pedanas" (shooting platforms). The app handles participant registration, score tracking across stages, and automatic podium generation by category.

**Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + xlsx (SheetJS) for Excel persistence

## Common Commands

```bash
npm run dev       # Start development server
npm run build     # TypeScript check + Vite production build
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

## Architecture

### Tournament Structure
- **Categories:** Light (.22 LR) and Heavy (.380-.45 ACP)
- **Stages:** Prueba (practice, doesn't count) + 4 official stages
  - Stages 1-2: 10 meters
  - Stages 3-4: 15 meters
- **Scoring:** 5 shots per stage (0-10 each), max 50/stage, max 200 total (official stages only)
- **Tiebreaker:** Number of "X" (center hits)

### Planned Project Structure (per PRD)
```
src/
├── components/
│   ├── layout/          # Header, Navigation, Layout wrapper
│   ├── participantes/   # Participant management components
│   ├── puntuaciones/    # Score entry/display components
│   ├── clasificacion/   # Rankings and podium components
│   └── ui/              # Reusable UI components (Button, Input, Modal, etc.)
├── hooks/               # Custom hooks (useParticipantes, usePuntuaciones, useClasificacion, useExcel)
├── services/            # excelService.ts for xlsx operations
├── types/               # TypeScript interfaces (Participante, Puntuacion, Clasificacion)
├── utils/               # calculations.ts, validations.ts
├── context/             # TorneoContext.tsx (global state)
└── pages/               # Route-based pages
```

### Data Persistence
- Primary: localStorage (browser)
- Export/Import: Excel files (.xlsx) using SheetJS library
- Excel sheets: Participantes, Puntuaciones, Clasificacion_Light, Clasificacion_Heavy

### Key Data Models
- **Participante:** id, nombre, dni (unique), categoria ('light'|'heavy'), optional: club, telefono, email
- **Puntuacion:** id, participanteId, etapa ('prueba'|1|2|3|4), disparos[5], cantidadX, subtotal
- **Clasificacion:** posicion, puntuacionTotal (stages 1-4 only), totalX, puntuacionesPorEtapa

### Installed Dependencies
```bash
# Runtime
react-router-dom, xlsx, uuid, file-saver

# Dev
@types/uuid, @types/file-saver, tailwindcss@4, postcss, autoprefixer, @tailwindcss/vite
```

## Implementation Notes

- Practice stage ("prueba") scores are displayed but excluded from rankings
- DNI must be unique across all participants
- Cannot change category if participant has recorded scores
- Scores: each shot 0-10, X count cannot exceed number of 10-point shots
- Classification: Sort by total score (desc), then by X count (desc) for tiebreaks

## Reference Documentation
- `docs/PRD.md` - Full product requirements with wireframes
- `docs/PROMPT_PLAN.md` - Step-by-step implementation guide
- `docs/PROGRESS.md` - Implementation progress tracking (checklist by phase)
- `docs/CHANGELOG.md` - Version history and changes log
