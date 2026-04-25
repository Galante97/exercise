# PT Tracker — Claude Context

## What this is

A mobile-first local web app for managing PT/rehab exercises and gym routine. Single-user, no auth, no cloud sync. All data lives in IndexedDB via Dexie.js.

The owner has:
- L4/L5 disc history (improved but sitting-sensitive) — pain tracking is critical
- Left shoulder/scap/neck compensation (upper trap, pec overwork)
- Hip/pelvis/core work: hip IR, ankle mobility, foot control, duck-footed mechanics

## Stack

| Concern | Choice |
|---|---|
| Framework | React 18 + Vite + TypeScript |
| Persistence | Dexie.js (IndexedDB) — `src/db/db.ts` |
| Data fetching | TanStack Query |
| Routing | React Router v6 |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"`) |
| Forms | React Hook Form |
| Bottom sheet | `vaul` |
| Dates | date-fns |

## Key architecture rules

- All TypeScript interfaces are in `src/db/schema.ts` — change types there first
- Dexie schema versions are in `src/db/db.ts` — **always increment version when adding tables or indexes**
- Seed data is in `src/db/seed.ts` — only runs on fresh DB (`on('populate')` hook)
- Progression algorithm is a pure function in `src/lib/progression.ts` — no Dexie calls inside it
- Chain building logic lives in `src/lib/chains.ts` — shared between LibraryPage and WorkoutPage
- All type-only imports must use `import type { ... }` (verbatimModuleSyntax is enabled)

## Data model

Five core Dexie tables + one utility table:

- **exercises** — Exercise library with progression chain links (`previousExerciseId`, `nextExerciseId`)
- **progressionRules** — Configurable readiness rules (reps/hold target, sessions required, pain blocking)
- **exerciseLogs** — Per-session logs with pain (0–10), soreness (0–10), compensation flags, notes
- **programDays** — Named workout days with ordered exercise lists and scheduled days-of-week
- **symptomCheckIns** — Daily back/shoulder/neck/sitting check-ins
- **devNotes** — Freeform developer/user notes with timestamps (added in DB version 2)

### Compensation flags
`neck_took_over | upper_traps_took_over | low_back_took_over | feet_spun_out | pelvis_shifted | left_side_weaker | right_side_compensating`

## Progression logic

- Chains: exercise A → B → C via `nextExerciseId`/`previousExerciseId`
- Only the chain root is `isActive: true` initially; advancing flips `isActive` on both
- Readiness computed by `computeProgressionStatus()` in `src/lib/progression.ts`
- Status: `ready | almost | blocked | no_rule | no_next`
- Pain (`painLevel > 0`) blocks progression; soreness does not (by default)
- Advancement is always manual — app only surfaces suggestions

## Screens

| Route | Page | Notes |
|---|---|---|
| `/` | Dashboard | Today's day by day-of-week, symptom check-in, progression alerts, recent workouts |
| `/library` | Library | Default: grouped by chain root with progression strip. Filters switch to flat list |
| `/library/new` | ExerciseFormPage | Create |
| `/library/:id/edit` | ExerciseFormPage | Edit |
| `/workout` | WorkoutSelectorPage | Pick a day |
| `/workout/:dayId` | WorkoutPage | Exercise list with chain strips + tags; LoggingSheet per exercise |
| `/progression` | ProgressionPage | Ready / Almost / Blocked accordion groups; Advance modal |
| `/history` | HistoryPage | Logs tab (date-grouped) + Symptoms tab |
| `/settings` | SettingsPage | Export/import JSON via dexie-export-import; clear all data |

## Workout logging UX (critical path)

`WorkoutPage` → tap exercise → `LoggingSheet` (vaul drawer):
1. QuickComplete button — fills defaults + marks done in one tap
2. Set grid with +/- steppers
3. Pain + soreness sliders — always visible, never hidden
4. Compensation flag chips — expandable
5. Notes — expandable
6. Save → writes to Dexie → auto-advances to next incomplete exercise

## Current exercise data

28 exercises across 7 progression chains + 4 standalones:
- Core chain 1: Dead Bug → McGill Curl-Up → Side Plank
- Core chain 2: Bird Dog → Pallof Press → Suitcase Carry
- Hips chain 1: Glute Bridge → Single-Leg Glute Bridge → Hip Thrust
- Hips chain 2: Clamshell → Banded Lateral Walk → Reverse Lunge
- Hip IR: 90/90 Hip Switch → Hip CARs
- Shoulder chain 1: Wall Slide → Wall Slide with Lift-Off → Serratus Wall Slide
- Shoulder chain 2: Band External Rotation → Side-Lying DB ER → Face Pull
- Shoulder chain 3: Prone Y Raise → Incline Y-T-W Raise
- Ankle/foot chain: Ankle Dorsiflexion Wall Drill → Tibial Rotation Band Drill → Short Foot Hold
- Standalones: Couch Stretch, Step-Up, Scapular Push-Up, Prone Press-Up

4 program days (Mon / Wed / Fri / Sat).

## Dev notes feature

Floating pencil button (bottom-right, above nav) opens a sheet for freeform notes. Stored in `devNotes` Dexie table. Added in DB version 2 — no data clear needed, Dexie auto-migrates.

## Running locally

```bash
npm run dev       # http://localhost:5173
npm run build     # production build to dist/
npx tsc --noEmit  # type check
```

## Resetting data

Settings → Clear all data → confirm. This deletes the IndexedDB and reloads, re-seeding from `src/db/seed.ts`.
