# AGENTS.md — Life RPG Engineering Guide

This repository hosts **Life RPG**, currently focused on **v0.3: Client / Android Engineer Skill Tree & Career Path Navigator** (designed to cleanly accommodate additional life domains such as Body & Energy in future iterations).

All human contributors and AI coding agents (including Codex CLI) MUST follow these architectural and engineering standards.

## 1. Tech Stack

- **Runtime / Build**: Vite 6 + React 19 + TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **State & Persistence**: Zustand + versioned `localStorage` persistence
- **Icons**: `lucide-react`
- **Testing**: Vitest (unit tests for pure domain logic, DAG integrity, and store behavior)
- **Linting & Formatting**: ESLint (flat config, TypeScript + React Hooks) + Prettier

## 2. Privacy & Content Rule (Public Repository)

This is a **public GitHub repository**. Never hardcode personal identifiers, company names, private notes, or personal biometrics into source code or seed data. All personal progress, evidence notes, and target selections belong strictly in the user's browser `localStorage` (with local JSON export/import).

## 3. Architecture & Layer Boundaries

Maintain strict separation between pure domain logic and UI rendering:

```text
src/
├── domain/          # Pure TypeScript domain models, 38-node catalog, DAG graph algorithms,
│                    # path recommender, and save-data validation.
│                    # RULE: ZERO imports from react, react-dom, zustand, or DOM APIs.
├── store/           # Zustand store + versioned localStorage persistence + import/export actions
│                    # RULE: Delegate graph math, unlocking rules, and validation to src/domain/*.
├── components/      # Reusable presentational UI primitives (Modal, Drawer, ProgressBar, Toast)
├── features/        # Feature modules (header/, chapters/, tree/, detail/, settings/)
├── App.tsx          # Top-level layout composition
├── index.css        # Tailwind v4 entry + theme tokens/animations
└── main.tsx         # React root mount
```

### Core Engineering Rules

1. **Pure Domain First**: All DAG prerequisite traversal, destination path highlighting, next-frontier recommendations, P0–P4 / T1–T4 unlocking validation, and JSON import validation MUST live in `src/domain/` as pure, deterministic functions with unit tests.
2. **Graph Integrity Tests**: Automated Vitest tests must verify that the 38-node skill tree DAG has no missing prerequisite references, no cycles, and valid chapter/branch bindings.
3. **Strict TypeScript**: No `any`, no `@ts-ignore`, no unsafe non-null assertions in domain or store code.
4. **Versioned Persistence**: Declare explicit `schemaVersion` / `version` in Zustand persist; gracefully reset/migrate older incompatible local saves without throwing.
5. **Small Focused Modules**: Keep components concise and readable (~150–250 lines max per file); extract subcomponents or helpers when files grow large.

## 4. Required Verification Commands

Before considering any task done, ALL of the following commands MUST pass with zero errors or warnings:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run build
```
