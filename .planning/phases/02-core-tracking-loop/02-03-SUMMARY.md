---
phase: 02-core-tracking-loop
plan: 03
subsystem: gamification
tags: [streak, motivation, indexeddb, dexie, live-queries]

requires:
  - phase: 01
    reason: IndexedDB schema and Dexie setup
  - plan: none
    reason: Standalone streak logic

provides:
  capabilities:
    - streak-calculation
    - grace-period-support
    - reactive-streak-updates
  artifacts:
    - src/lib/streak.ts
    - src/hooks/useStreak.ts
    - src/components/tracking/streak-badge.tsx

affects:
  - plan: 02-04
    reason: Header will integrate StreakBadge component
  - plan: 02-05
    reason: Main screen may display streak prominently

tech-stack:
  added: []
  patterns:
    - Pure functions for business logic (calculateStreak)
    - Live queries for reactive data (useLiveQuery)
    - Conditional styling based on state (isActiveToday)

decisions:
  - id: streak-criteria
    decision: "Streak requires weight + 3+ handfuls per day"
    rationale: "Ensures user engages with both core features"
    alternatives: ["Weight only", "Any logging activity"]

  - id: grace-period
    decision: "1-day grace period (miss 1 day keeps streak, miss 2+ breaks)"
    rationale: "Research shows rigid streaks cause abandonment; grace period increases retention"
    alternatives: ["No grace period", "2-day grace period"]

  - id: visual-feedback
    decision: "Secondary color (terracotta) when active, muted when inactive"
    rationale: "Provides subtle nudge without pressure; warm color reinforces positive feeling"
    alternatives: ["Same color always", "Red warning when inactive"]

key-files:
  created:
    - src/lib/streak.ts: Pure streak calculation with grace period logic
    - src/hooks/useStreak.ts: Database queries for streak criteria
    - src/components/tracking/streak-badge.tsx: Flame icon with visual feedback
  modified:
    - src/hooks/index.ts: Export useStreak
    - src/components/tracking/index.ts: Export StreakBadge

metrics:
  duration: 199 seconds
  completed: 2026-02-04
---

# Phase 2 Plan 3: Streak Tracking Summary

**One-liner:** Streak calculation with 1-day grace period, querying weight + handfuls, displaying as flame badge

## What Got Built

### Pure Streak Logic (src/lib/streak.ts)
- `calculateStreak()` function handles all edge cases
- Accepts array of active dates, grace period, optional today override
- Returns `StreakResult` with current count, active today status, last active date
- 1-day grace: miss 1 day = streak continues, miss 2+ days = breaks to 0
- Pure function with no side effects, easily testable

### Database Integration (src/hooks/useStreak.ts)
- Queries all weight logs and food logs from IndexedDB
- Applies streak criteria: date must have weight logged AND 3+ handfuls
- Uses Dexie `useLiveQuery` for reactive updates when data changes
- Calls `calculateStreak` with filtered dates
- Returns undefined while loading, StreakResult when ready

### Visual Component (src/components/tracking/streak-badge.tsx)
- Flame icon from lucide-react (universal streak symbol)
- Displays current streak number next to icon
- **Active today:** Secondary (terracotta) color with filled flame
- **Inactive today:** Muted color with outline flame
- Compact design (h-4 w-4 icon, text-sm font)
- Returns null while loading to prevent flash

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed unused isFutureFns import**
- **Found during:** Task 1 build verification
- **Issue:** TypeScript error - `isFutureFns` imported but never used in date-utils.ts
- **Fix:** Removed from import statement (line 1)
- **Files modified:** src/lib/date-utils.ts
- **Commit:** 353e899

## Decisions Made

### Streak Criteria
**Decision:** Require both weight log AND 3+ handfuls on same date

**Why:** Ensures user engages with both core features (weight tracking + food awareness). Single-feature logging wouldn't represent full app usage.

**Alternatives considered:**
- Weight only: Too easy, doesn't encourage food tracking
- Any logging activity: Too permissive, streak loses meaning

### Grace Period
**Decision:** 1-day grace (miss 1 day keeps streak, miss 2+ breaks it)

**Why:** Research from 02-RESEARCH.md showed rigid streaks cause abandonment when users inevitably miss a day. Grace period increases retention without making streaks meaningless.

**Alternatives considered:**
- No grace: Too rigid, discourages users after first miss
- 2-day grace: Too permissive, reduces motivation

### Visual Feedback
**Decision:** Terracotta (warm) color when active today, muted when inactive

**Why:** Provides subtle nudge to complete today's criteria without creating pressure or negative feelings. Warm color reinforces positive emotions when streak is active.

**Alternatives considered:**
- Same color always: Misses opportunity for behavioral nudge
- Red warning: Too aggressive, creates pressure

## Testing Notes

### Edge Cases Handled
1. Empty date array → streak = 0
2. Today logged → isActiveToday = true
3. Yesterday logged (within grace) → streak continues, isActiveToday = false
4. 2 days ago logged (grace exceeded) → streak = 0
5. Consecutive days with 1-day gaps → grace allows continuation
6. Large gap in middle of dates → streak counts only recent consecutive portion

### Manual Verification Needed
- Component displays correctly in app header (Task 4 integration)
- Live query updates when weight or food logged
- Flame fills/unfills when isActiveToday changes
- Color transitions work smoothly

## Files Changed

### Created
- `src/lib/streak.ts` (69 lines) - Pure streak calculation
- `src/hooks/useStreak.ts` (31 lines) - Database queries and reactive hook
- `src/components/tracking/streak-badge.tsx` (41 lines) - Visual component

### Modified
- `src/lib/date-utils.ts` - Removed unused import (bug fix)
- `src/hooks/index.ts` - Added useStreak export
- `src/components/tracking/index.ts` - Added StreakBadge export

## Integration Points

### Current Dependencies
- **Database:** Queries `db.weightLogs` and `db.foodLogs` from schema.ts
- **Live Queries:** Uses Dexie `useLiveQuery` for reactivity
- **Utilities:** Uses `cn()` from lib/utils.ts for conditional classes
- **Icons:** Uses `Flame` from lucide-react

### Future Integration
- **Plan 02-04:** Header component will import and display `<StreakBadge />`
- **Plan 02-05:** Main screen may show expanded streak info
- **Phase 3:** Reflection features may reference streak milestones

## Next Phase Readiness

**Ready for:** Header integration in plan 02-04

**Potential improvements:**
- Add streak milestone celebrations (7 days, 30 days, etc.)
- Show streak history or longest streak
- Add animations when streak increments
- Consider streak freeze feature (planned absences)

**No blockers identified.**

## Success Criteria Met

- ✅ Pure calculateStreak function handles all edge cases
- ✅ 1-day grace period implemented (miss 1 OK, miss 2 breaks)
- ✅ Streak criteria: weight + 3 handfuls per day
- ✅ useStreak hook queries database reactively
- ✅ StreakBadge displays streak with flame icon
- ✅ Visual distinction between active/inactive today
- ✅ Build completes without errors

## Commits

| Task | Commit | Message |
|------|--------|---------|
| Bug fix | 353e899 | fix(02-03): remove unused isFutureFns import |
| Task 1 | 66150ad | feat(02-03): add pure streak calculation function |
| Task 2 | 2c6d758 | feat(02-03): add useStreak hook with database queries |
| Task 3 | e4e5d4d | feat(02-03): add StreakBadge component with visual feedback |

Total: 4 commits (1 bug fix + 3 feature commits)
