# PT Tracker

A mobile-first local web app for managing PT/rehab exercises and gym routine.

## What it does

- Plan workout days with ordered exercise lists
- Log exercises quickly during a session (minimal taps)
- Track pain, soreness, and compensation patterns per set
- See when an exercise is ready to progress to the next variation
- Manually advance through progression chains
- Daily symptom check-ins (back, shoulder, neck, sitting tolerance)
- Quick dev/personal notes from anywhere in the app

## Running locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
```

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS v4 · Dexie.js (IndexedDB) · TanStack Query · React Router v6 · vaul · React Hook Form · date-fns

## Data

All data is local — stored in the browser's IndexedDB. No server, no auth, no sync.

**Backup / restore:** Settings → Export data (JSON) / Import backup

**Reset:** Settings → Clear all data (re-seeds from `src/db/seed.ts`)

## Project structure

```
src/
├── db/
│   ├── schema.ts        # All TypeScript types and interfaces
│   ├── db.ts            # Dexie database, schema versions, populate hook
│   └── seed.ts          # Initial exercise data, program days, rules
├── lib/
│   ├── progression.ts   # Pure readiness algorithm
│   ├── chains.ts        # Builds progression chain maps
│   ├── dateUtils.ts     # date-fns helpers
│   └── backupRestore.ts # Export/import via dexie-export-import
├── hooks/               # TanStack Query wrappers for each Dexie table
├── components/
│   ├── ui/              # Button, Card, Badge, Slider, NumberInput, PageHeader
│   ├── layout/          # AppShell, BottomNav
│   ├── dashboard/       # Today card, symptom widget, recent workouts, progression alerts
│   ├── library/         # Exercise cards with chain strips, filters, detail sheet
│   ├── workout/         # ExerciseLogItem, LoggingSheet, SetRow, CompensationFlagPicker
│   ├── progression/     # ProgressionStatusCard, AdvanceProgressionModal
│   ├── history/         # LogsByDateList, SymptomTrendList
│   └── devnotes/        # Floating note button + sheet
└── pages/               # One file per route
```

## Progression system

Exercises are linked into chains via `previousExerciseId` / `nextExerciseId`. Only the current exercise in a chain is `isActive`. The app evaluates readiness based on:

- Hitting the top of the rep/hold range
- For N consecutive pain-free sessions (configurable per rule)
- Pain blocks progression; soreness does not

Advancement is always manual — the app surfaces a suggestion, you confirm.
