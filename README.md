# Doomsday Drill

A mobile-first phone game for practicing day-of-week calculation using
Conway's Doomsday algorithm.

**Play it:** https://doomsday-drill.vercel.app/ — open in Chrome on Android
or Safari on iOS, then **Add to Home Screen** to install as a standalone PWA.

## Modes

- **Guided** — learn the algorithm step by step with visible arithmetic.
- **Step by Step** — solve dates in three quizzed stages (century anchor,
  year doomsday, day of week).
- **Speed Run** — timed or counted rapid-solve rounds. Sprint, Marathon,
  Challenge (countdown with time decay), or Custom.
- **Step Drill** — isolated drilling of individual algorithm steps.

## Local development

Requires Node (LTS) — uses [nvm](https://github.com/nvm-sh/nvm) when present.

```bash
./start.sh           # installs deps if missing, runs dev server on LAN
```

Or manually:

```bash
npm install
npm run dev          # http://localhost:5173/
npm run build        # type-check then production build to dist/
npm run test         # vitest watch
npm run lint         # eslint
```

## Stack

Vite + React 19 + TypeScript (strict), Vitest, ESLint + Prettier.
PWA via a hand-written manifest and service worker (cache-first for assets,
network-first for navigation).

See [CLAUDE.md](./CLAUDE.md) for the full project guide and file manifest.
