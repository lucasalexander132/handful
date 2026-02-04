---
phase: 01-foundation-data-persistence
plan: 04
subsystem: ui
tags: [react, capacitor, pwa, onboarding, offline]

# Dependency graph
requires:
  - phase: 01-02
    provides: Design system with theme provider and shadcn components
  - phase: 01-03
    provides: Persistent storage hooks (useOnboardingComplete, useOnlineStatus, usePersistentStorage)
provides:
  - App shell component with safe area insets for notched devices
  - Offline indicator banner using network status detection
  - Onboarding carousel with 3 slides explaining handful concept
  - First-time user flow with persistent completion state
affects: [02-food-logging, 03-insights, 04-polish]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - AppShell layout wrapper with safe areas for iOS/Android
    - Conditional rendering based on onboarding completion state
    - Carousel-based onboarding flow with skip option

key-files:
  created:
    - src/components/layout/app-shell.tsx
    - src/components/layout/offline-indicator.tsx
    - src/components/onboarding/onboarding-carousel.tsx
    - src/components/onboarding/onboarding-slides.tsx
  modified:
    - src/App.tsx

key-decisions:
  - "Safe area insets via CSS env() for notched device support"
  - "Onboarding shows once using Capacitor Preferences persistence"
  - "Skip link available for users who want immediate access"
  - "3 slides: Welcome, Categories, Awareness thresholds"

patterns-established:
  - "AppShell wrapper: All screens wrapped for consistent safe areas and offline detection"
  - "Onboarding gate: First-time users see carousel before main app"
  - "Carousel UI: Dot indicators, Next/Get Started button, Skip link"

# Metrics
duration: 2min
completed: 2026-02-04
---

# Phase 01 Plan 04: App Shell & Onboarding Summary

**App shell with safe areas and offline banner, plus onboarding carousel with 3 slides explaining handful concept and persistent completion state**

## Performance

- **Duration:** 2 min
- **Started:** 2026-02-04T16:13:17Z
- **Completed:** 2026-02-04T16:15:06Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments
- App shell component handles safe area insets for notched iOS/Android devices
- Offline indicator banner appears automatically when network is lost
- Onboarding carousel with 3 slides (Welcome, Categories, Awareness) and swipe navigation
- First-time user flow with persistent completion via Capacitor Preferences
- Reset onboarding option for testing and settings integration

## Task Commits

Each task was committed atomically:

1. **Task 1: Create app shell with safe areas and offline indicator** - `7857f00` (feat)
2. **Task 2: Create onboarding carousel with slides** - `ecd9a2e` (feat)
3. **Task 3: Wire onboarding flow with persistence in App.tsx** - `cc12d9f` (feat)

## Files Created/Modified
- `src/components/layout/app-shell.tsx` - Root layout with safe area padding and persistent storage request
- `src/components/layout/offline-indicator.tsx` - Banner shown when network is offline
- `src/components/layout/index.ts` - Layout component exports
- `src/components/onboarding/onboarding-carousel.tsx` - Carousel with 3 slides, dot indicators, Next/Skip buttons
- `src/components/onboarding/onboarding-slides.tsx` - Slide content definitions (Welcome, Categories, Awareness)
- `src/components/onboarding/index.ts` - Onboarding component exports
- `src/App.tsx` - Conditional rendering: onboarding for first-time users, main screen for returning users

## Decisions Made

- **Safe area insets via CSS env()**: Using CSS environment variables (env(safe-area-inset-*)) instead of JavaScript calculations ensures proper spacing on notched devices (iPhone X+, Android with display cutouts) without platform-specific code
- **Onboarding persistence via Capacitor Preferences**: Stores completion state in native storage, survives app uninstalls on iOS (if iCloud backup enabled), more reliable than localStorage
- **Skip link placement**: Small text link below primary button instead of top-right X button - less aggressive, allows users to skip without feeling pressured
- **3 slides instead of 4+**: Minimal onboarding respects user time - covers core concept (handfuls), categories (3 types), and thresholds (6/8/10) without overwhelming

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- App shell ready to wrap all future screens (food logging, insights, settings)
- Onboarding establishes handful concept before user starts logging
- Offline indicator provides feedback for PWA offline-first functionality
- Safe areas ensure UI doesn't get clipped by device notches/home indicators

**Blockers:** None

**Concerns:** None - onboarding is concise and skippable, app shell is lightweight

---
*Phase: 01-foundation-data-persistence*
*Completed: 2026-02-04*
