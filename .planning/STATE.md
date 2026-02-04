# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-04)

**Core value:** Simple, sustainable food awareness without the complexity or pressure of calorie counting. If nothing else works, the handful system (Fruits & Veggies=0, Carbs & Protein=1, Treats & Cheats=2) and the 6/8/10 thresholds must be clear and fast to use.
**Current focus:** Phase 1 - Foundation & Data Persistence

## Current Position

Phase: 1 of 4 (Foundation & Data Persistence)
Plan: 5 of 6 (01-01 through 01-05 complete)
Status: In progress
Last activity: 2026-02-04 — Completed 01-05-PLAN.md (Main & Settings UI)

Progress: [████░░░░░░] 50%

## Performance Metrics

**Velocity:**
- Total plans completed: 5
- Average duration: 4 min
- Total execution time: 0.32 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01-foundation-data-persistence | 5 | 19 min | 3.8 min |

**Recent Trend:**
- Last 5 plans: 01-01 (5 min), 01-02 (7 min), 01-03 (3 min), 01-04 (2 min), 01-05 (2 min)
- Trend: Consistent fast execution, averaging under 4 minutes per plan

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Handfuls over calories: Simpler mental model, personally validated system
- Informational thresholds: Reduces pressure, focuses on awareness over goals
- Local storage only: No backend complexity, privacy-first
- Streak = any logging: Rewards showing up, not perfection
- Non-judgmental naming: "Fruits & Veggies / Carbs & Protein / Treats & Cheats" — no moral judgment on food choices

**From 01-01 (Project Scaffold):**
- Vite over Create React App: Faster builds, better HMR, active development
- Tailwind v4 with @tailwindcss/vite: New plugin system, simplified config
- Capacitor 8: Latest version for iOS/Android distribution
- Path alias @ -> ./src: Cleaner imports across large codebase
- PWA registerType 'prompt': User controls service worker installation

**From 01-02 (Design System & Theme):**
- Earthy color palette: Smokey Jade (#4A635D) primary, Terracotta (#CB6843) secondary, Complex Ochre (#E6B35A) accent
- Nunito font for rounded, friendly typography
- 44px minimum touch targets for accessibility (WCAG AAA)
- Theme provider with system preference detection and manual toggle
- HSL color format retained (not oklch) for better control over earthy theme

**From 01-03 (Database Layer):**
- Use Dexie for IndexedDB access instead of raw IndexedDB API
- Include future tables (hunger, weight) in initial schema to avoid migrations
- localStorage fallback in storage wrapper for browser development (Capacitor.isNativePlatform() check)
- Request persistent storage on app launch via navigator.storage.persist()
- Use live queries (useLiveQuery) for automatic UI updates when data changes

**From 01-04 (App Shell & Onboarding):**
- Safe area insets via CSS env() for notched device support (iPhone X+, Android cutouts)
- Onboarding shows once using Capacitor Preferences persistence
- Skip link available for users who want immediate access (non-aggressive placement)
- 3 slides minimum: Welcome, Categories (3 types), Awareness thresholds (6/8/10)
- AppShell wraps all screens for consistent safe areas and offline detection

**From 01-05 (Main & Settings UI):**
- State-based routing: Simple Screen enum instead of router library
- Empty state messaging: Friendly prompt with category reminder
- Backup/restore UI: Prominent placement in settings for iOS data protection
- Theme toggle: Light/Dark/Auto with immediate visual feedback
- Tutorial re-view: Resets onboarding state to show carousel again

### Pending Todos

None yet.

### Blockers/Concerns

**From Research:**
- Phase 1: Must use IndexedDB (not localStorage) — iOS Safari deletes localStorage causing data loss
- Phase 2: Streak counter needs grace periods — rigid streaks cause abandonment
- Phase 3: Display moving averages prominently — raw daily weights discourage users
- Phase 4: Reflection prompts need behavior change research — avoid triggering disordered eating

## Session Continuity

Last session: 2026-02-04 16:20:05 (plan execution)
Stopped at: Completed 01-05-PLAN.md (Main & Settings UI)
Resume file: None
