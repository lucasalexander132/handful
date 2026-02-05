# Roadmap: Handful Food Tracker

## Overview

This roadmap delivers a mobile-first mindful eating tracker using a simplified "handful" system instead of calorie counting. The journey starts with reliable local data persistence and mobile-optimized UI patterns, builds the core tracking loop for handfuls and hunger levels with streak gamification, adds weight tracking with psychological safeguards against discouragement, and finishes with behavioral insights and weekly reflections to drive sustainable awareness. Each phase delivers verifiable user value while addressing critical pitfalls identified in research.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & Data Persistence** - Mobile-first PWA with reliable local storage ✓
- [x] **Phase 2: Core Tracking Loop** - Handful and hunger logging with streak system ✓
- [x] **Phase 3: Weight & Visualization** - Weight tracking with trend smoothing ✓
- [x] **Phase 4: Insights & Reflections** - Statistics, weekly reflections, and notifications ✓

## Phase Details

### Phase 1: Foundation & Data Persistence
**Goal**: Establish reliable mobile-first PWA foundation with IndexedDB storage that prevents data loss and works offline
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, UX-02
**Success Criteria** (what must be TRUE):
  1. User can open app on mobile device and it loads instantly
  2. User's data persists reliably across app closes and device restarts
  3. User can log data while offline and it's saved when connection returns
  4. User can tap UI elements easily with one hand (44px+ touch targets)
  5. App installs to home screen and works like native app
**Plans**: 6 plans

Plans:
- [x] 01-01-PLAN.md — Project scaffolding with Vite, Capacitor, and PWA config
- [x] 01-02-PLAN.md — Earthy design system with shadcn components
- [x] 01-03-PLAN.md — Database layer with Dexie and backup/restore
- [x] 01-04-PLAN.md — App shell with onboarding carousel
- [x] 01-05-PLAN.md — Main screen and settings screen
- [x] 01-06-PLAN.md — Human verification checkpoint

### Phase 2: Core Tracking Loop
**Goal**: User can log handfuls and hunger levels throughout the day with quick-add interface and see streak progress
**Depends on**: Phase 1
**Requirements**: HAND-01, HAND-02, HAND-03, HAND-04, HAND-05, HUNG-01, HUNG-02, PROG-01, PROG-02, UX-01, UX-03, DATA-02
**Success Criteria** (what must be TRUE):
  1. User can log handful with 3 taps maximum (open → select type → done)
  2. User sees today's running handful total and zone indicator (under 6/6-8/over 10) on main screen
  3. User sees hunger level input when logging handfuls
  4. User sees current streak count that survives missed days (grace period implemented)
  5. User can navigate to view and edit past days' entries
  6. User sees onboarding explanation of handful concept on first launch
  7. User can export all data to JSON/CSV for backup
**Plans**: 8 plans

Plans:
- [x] 02-01-PLAN.md — Bottom navigation and add sheet infrastructure
- [x] 02-02-PLAN.md — Date utilities and day navigation
- [x] 02-03-PLAN.md — Streak calculation and badge
- [x] 02-04-PLAN.md — Quick-add flow with type buttons and hunger input
- [x] 02-05-PLAN.md — Dashboard redesign with hero total and zone
- [x] 02-06-PLAN.md — History screen with view and delete
- [x] 02-07-PLAN.md — CSV export functionality
- [x] 02-08-PLAN.md — Human verification checkpoint

### Phase 3: Weight & Visualization
**Goal**: User can track daily weight and see trend visualization with smoothing to avoid fluctuation discouragement
**Depends on**: Phase 1 (independent of Phase 2)
**Requirements**: WGHT-01, WGHT-02
**Success Criteria** (what must be TRUE):
  1. User can log daily weight with simple numeric input
  2. User sees weight history as line graph with 7-day moving average prominent
  3. User sees educational context about normal weight fluctuations (2-5lbs daily)
  4. User sees trend line smoothing daily noise
  5. User can select date range to view weight history
**Plans**: 4 plans

Plans:
- [x] 03-01-PLAN.md — Foundation: utilities, hooks, chart component, schema migration, settings
- [x] 03-02-PLAN.md — Weight input: custom keypad and Add sheet integration
- [x] 03-03-PLAN.md — Weight chart: visualization, range selector, fluctuation messages, History integration
- [x] 03-04-PLAN.md — Human verification checkpoint

### Phase 4: Insights & Reflections
**Goal**: User gains behavioral awareness through weekly statistics, pattern insights, and configurable push notification reminders
**Depends on**: Phases 2 and 3
**Requirements**: WEEK-01, NOTF-01, NOTF-02
**Success Criteria** (what must be TRUE):
  1. User sees weekly summary stats (avg handfuls, avg hunger, weight change, streak) in History screen
  2. User sees pattern insights (food type breakdown, hunger-food correlation) after 2+ weeks of data
  3. User can configure morning and evening notification reminder times in Settings
  4. User receives push notifications at configured times on native platforms
  5. User is prompted about notifications during onboarding
**Plans**: 3 plans

Plans:
- [x] 04-01-PLAN.md — Weekly summary stats and pattern insights in History screen
- [x] 04-02-PLAN.md — Notification reminders with settings and onboarding prompt
- [x] 04-03-PLAN.md — Human verification checkpoint

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Data Persistence | 6/6 | Complete ✓ | 2026-02-04 |
| 2. Core Tracking Loop | 8/8 | Complete ✓ | 2026-02-05 |
| 3. Weight & Visualization | 4/4 | Complete ✓ | 2026-02-05 |
| 4. Insights & Reflections | 3/3 | Complete ✓ | 2026-02-05 |
