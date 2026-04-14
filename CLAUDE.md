# Doomsday Drill — project guide

A mobile-first phone game for practicing day-of-week calculation (Conway's
Doomsday algorithm and related techniques). Web-first PWA; Capacitor wrap
optional for app stores later.

## Stack

- Vite + React 19 + TypeScript (strict)
- Vitest + @testing-library/react (jsdom)
- ESLint + Prettier (Prettier config wins via `eslint-config-prettier`)
- Node via nvm — run `nvm use` (or `. ~/.nvm/nvm.sh && nvm use --lts`) before npm

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — type-check then build
- `npm run test` — Vitest watch mode
- `npm run test:run` — Vitest single run (CI-style)
- `npm run lint` — ESLint
- `npm run format` — Prettier write

## Layout

```
src/
  engine/   pure game logic (no React). Ground-truth + algorithm implementations.
  modes/    per-game-mode logic and components (created when needed)
  ui/       shared presentational components (created when needed)
  state/    app-level state stores (created when needed)
  hooks/    React hooks (created when needed)
  test/     test setup and helpers
reference/  gitignored. Old prototype and design scratch. Read-only reference.
```

Create folders only when they gain a real file. Empty folders don't belong
in the tree.

## Conventions

- **Small files.** Split when a file grows past ~150 lines or mixes concerns.
  Keep pure logic out of components.
- **Engine is framework-free.** `src/engine/*` never imports React. It is
  pure, deterministic, testable with Vitest alone.
- **Ground-truth separation.** Use JS `Date`-backed helpers in tests to
  validate the Doomsday algorithm implementation. Never use the algorithm to
  test itself.
- **Path alias.** Use `@/` to import from `src/` (e.g. `import x from '@/engine/dayOfWeek'`).
- **Mobile-first.** Design for 360–430 px width. Touch targets ≥44 px.
  `index.html` is already configured with viewport-fit, safe-area insets,
  and `user-scalable=no` for game-feel.
- **No docs files** unless explicitly requested. This CLAUDE.md is the one
  exception — update it when conventions change.

## Reference prototype

`reference/v0.1.0.jsx` holds the original vibecoded prototype. It captures
the algorithm, the 4-step breakdown, and the UX direction (step-by-step,
speed run, challenge, step drill). Treat it as design inspiration, not
code to copy — we are rebuilding in TypeScript with better structure.
