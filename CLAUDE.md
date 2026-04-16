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

## Layout & File Manifest

> **Read this section first.** It tells you what every file does so you can
> go straight to the file you need without reading everything.

```
src/
  App.tsx              screen router (flat if-chain on Screen union type)
  main.tsx             React root mount, nothing interesting
  index.css            global styles, CSS variables, dark theme
  engine/              pure game logic — NO React imports
  modes/               per-game-mode components + logic
  ui/                  shared presentational components
  state/               persistence (localStorage) + stats aggregation
  hooks/               React hooks (thin wrappers around state/)
  test/                Vitest setup
reference/             gitignored prototype — design reference only
```

### src/engine/ — pure algorithm (no React)

| File | Purpose |
|---|---|
| `dayOfWeek.ts` | DAYS array, DayIndex/DayName types, ground-truth `dayOfWeek()` via JS Date (used in tests) |
| `centuryAnchor.ts` | `centuryAnchor(year)` → DayIndex. The 400-year anchor cycle [Tue,Sun,Fri,Wed] |
| `yearDoomsday.ts` | `yearDoomsday(year)` → DayIndex. Uses the a+b+c method |
| `monthDoomsday.ts` | `monthDoomsday(month, year)` → day-of-month that falls on the year's doomsday |
| `leapYear.ts` | `isLeapYear(year)` — 3-line helper |
| `solve.ts` | `solve(DateInput)` → Solution. Full 4-step breakdown: century anchor → year doomsday → month doomsday → final day. Exports `DateInput` and `Solution` types used everywhere |
| `randomDate.ts` | `randomDate(range?, rng?)` → DateInput. Exports `YearRange` type and 3 preset ranges (NORMAL/WIDE/EXTREME) |

### src/modes/guided/ — learn the algorithm with visible arithmetic

| File | Purpose |
|---|---|
| `guidedSteps.ts` | Builds a step sequence (DayStep / NumberStep types) from a Solution. Each step has a prompt, arithmetic breakdown, and answer. Pure logic, no React |
| `Guided.tsx` | Full-screen walkthrough component. Steps through each part of the algorithm with visible math. Props: `onExit` |
| `Guided.module.css` | Styles for above |

### src/modes/stepByStep/ — solve full dates in 3 quiz steps

| File | Purpose |
|---|---|
| `questions.ts` | `buildQuestions(Solution)` → Question[]. 3 steps: century anchor, year doomsday, day of week. Exports `StepId`, `Question` types |
| `formatDate.ts` | `formatDate(y,m,d)`, `monthName(m)`, `ordinal(n)` — date display helpers |
| `StepByStep.tsx` | Main gameplay loop. Shows date → asks 3 questions → shows summary. Props: `range, rangeId, onExit` |
| `Summary.tsx` | Post-solve breakdown showing the correct steps. Props: `solution, mistakes, onNext, onExit` |
| `*.module.css` | Styles for above |

### src/modes/speedRun/ — timed/counted rapid-solve rounds

| File | Purpose |
|---|---|
| `config.ts` | `SpeedRunConfig` union type (count / time / challenge). Preset configs (SPRINT, MARATHON, CHALLENGE). Challenge-mode constants. `configLabel()` formatter |
| `SpeedRunSelect.tsx` | Mode picker screen — choose sprint/marathon/challenge, adjust count/time. Props: `rangeId, onRangeChange, onExit, onStart` |
| `SpeedRun.tsx` | Main gameplay loop for count and time modes. 7-key day picker, timer, score tracking. Props: `range, rangeId, config, onExit` |
| `Challenge.tsx` | Endless mode — start with 5 min, gain/lose time per answer, decay bonus over time. Props: `range, rangeId, onExit` |
| `Summary.tsx` | End-of-round stats for count/time modes. Props: `results, config, rangeId, durationMs, onReplay, onExit` |
| `ChallengeSummary.tsx` | End-of-round stats for challenge mode. Props: `results, rangeId, durationMs, onReplay, onExit` |
| `*.module.css` | Styles for above |

### src/modes/stepDrill/ — isolated practice of individual steps

| File | Purpose |
|---|---|
| `drillQuestions.ts` | `nextQuestion(kind, range?, rng?)` → DrillQuestion. Kinds: centuryAnchor, yearDoomsday, mixed, arithmetic. Exports `DrillKind`, `DrillStep`, `DrillQuestion` types + label/blurb maps |
| `StepDrillSelect.tsx` | Drill picker screen. Props: `rangeId, onRangeChange, onExit, onStart` |
| `StepDrill.tsx` | Drill gameplay loop — rapid-fire single-step questions. Props: `kind, range, rangeId, onExit` |
| `*.module.css` | Styles for above |

### src/ui/ — shared presentational components

| File | Purpose |
|---|---|
| `Panel.tsx` | Container div with `variant="panel"` (raised) or `"inset"` (sunken). Props: `variant?, className?, children` |
| `Flap.tsx` | Split-flap tile (retro display aesthetic). Consumer controls size via className. Props: `children, serif?, className` |
| `Key.tsx` | Bevelled physical-key button. Props: `tone? (default/correct/wrong/dim), icon?, disabled?, className, children` |
| `DateDisplay.tsx` | 3-flap date display (DD / MON / YYYY). Props: `year, month, day, size? (menu/game)` |
| `TopBar.tsx` | Screen header with back button + cheatsheet toggle. Props: `label, onBack?, onCheatsheet?` |
| `RangeSelector.tsx` | Year-range radio group (3 keys). Props: `rangeId, onChange, className?` |
| `Cheatsheet.tsx` | Slide-in reference card for century anchors + month doomsdays. Props: `open, onClose` |
| `History.tsx` | Slide-in drawer showing past session results from localStorage. Props: `open, onClose` |
| `Help.tsx` | Full-screen help page explaining the Doomsday algorithm. Props: `onExit` |
| `Menu.tsx` | Main menu screen — mode list + range selector + hero date. Props: `rangeId, onRangeChange, onHelp, onSelect`. Exports `ModeId` type |
| `ranges.ts` | `RangeId` type, `RANGES` array, `rangeFromId()`. Maps IDs to labels and YearRange values |
| `formatTime.ts` | `formatElapsed(ms)` → "m:ss" string |
| `*.module.css` | Styles for above |

### src/state/ — persistence & stats

| File | Purpose |
|---|---|
| `storage.ts` | `load/save/remove(name, ...)` — namespaced localStorage wrapper (`doomsday.v1.*`) |
| `stats.ts` | `Stats` type (history array + best-scores map), `SessionEntry` union type (per-mode), `recordSession()`, `bestFor()`. Pure functions — no React |

### src/hooks/

| File | Purpose |
|---|---|
| `useStats.ts` | React hook wrapping `state/stats.ts`. Returns `{ stats, recordSession, clearAll }`. Uses `useSyncExternalStore` |

### Routing (src/App.tsx)

Screen state is a union type. Flat if-chain, no router library.
Each mode receives `onExit` → returns to menu or parent select screen.
`rangeId` lives in App state, threaded down as props.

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
