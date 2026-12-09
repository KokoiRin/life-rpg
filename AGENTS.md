# AGENTS.md — Life RPG Engineering Guide

This repository hosts **Life RPG**, a personal growth gamification web application focused on **Career** (`career`) and **Body & Energy** (`vitality`).

All human contributors and AI coding agents (including Codex CLI) MUST follow these architectural and engineering standards.

## 1. Tech Stack

- **Runtime / Build**: Vite 6 + React 19 + TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Persistence**: Zustand + versioned `localStorage` persistence
- **Icons**: `lucide-react`
- **Testing**: Vitest (unit tests for pure domain logic & store behavior)
- **Linting & Formatting**: ESLint (flat config, TypeScript + React Hooks) + Prettier

## 2. Architecture & Layer Boundaries

Maintain strict separation between pure domain logic and UI rendering:

```text
src/
├── domain/          # Pure TypeScript domain models, formulas, recommender, validation, seed data
│                    # RULE: ZERO imports from react, react-dom, zustand, or DOM APIs.
├── store/           # Zustand store + versioned localStorage persistence + import/export actions
│                    # RULE: Delegate calculations/rules to src/domain/*.
├── components/      # Reusable presentational UI primitives (RadarChart, ProgressBar, Toast, etc.)
├── features/        # Feature-level UI modules (hud/, radar/, recommender/, quests/, skills/, checkin/, history/)
├── App.tsx          # Top-level layout composition
├── index.css        # Tailwind v4 entry + theme tokens/animations
└── main.tsx         # React root mount
```

### Core Engineering Rules

1. **Pure Domain First**: All XP curves, level-up/level-down math, energy/buff evaluation, "Next Best Action" recommendation scoring, and save-data validation MUST live in `src/domain/` as pure, deterministic functions with unit tests.
2. **Strict TypeScript**: No `any`, no `@ts-ignore`, no unsafe non-null assertions in domain or store code. Prefer discriminated unions and explicit return types on exported functions.
3. **Versioned Persistence**: The Zustand persist store must declare a `schemaVersion` / `version` and validate imported JSON payloads safely before mutating state.
4. **Accessible & Responsive UI**: Semantic HTML (`button`, `label`, `aria-label`, keyboard-accessible modals/tabs), responsive layout for desktop and mobile, and clean dark HUD aesthetics without visual clutter.
5. **Small Focused Modules**: Keep components concise and readable (~150–250 lines max per file); extract subcomponents or helpers when files grow large.

## 3. Required Verification Commands

Before considering any task done, ALL of the following commands MUST pass with zero errors:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run build
```

## 4. Git & CI Discipline

- Keep `.github/workflows/deploy.yml` running `lint`, `typecheck`, `test`, and `build` as quality gates before deploying to GitHub Pages.
- Do not commit generated artifacts (`dist/`, `coverage/`, `node_modules/`).
- Use clear Conventional Commit messages (`feat:`, `chore:`, `fix:`, `refactor:`, `test:`, `docs:`).
