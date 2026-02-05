---
phase: 03-weight-visualization
plan: 01
subsystem: weight-tracking
tags: [ewma, recharts, weight-unit, chart, schema-migration]
requires:
  - 01-03 (Dexie database layer)
  - 01-02 (design system, shadcn components)
provides:
  - EWMA calculation for trend smoothing
  - Weight unit conversion and fluctuation detection
  - useWeightUnit hook with persistent preference
  - ChartContainer/ChartTooltip/ChartTooltipContent components
  - Schema v2 with unit field on WeightLog
  - Chart CSS variables for light/dark themes
  - Weight unit setting in settings screen
affects:
  - 03-02 (weight input uses unit hook and schema)
  - 03-03 (chart uses ChartContainer, EWMA, fluctuation detection)
tech-stack:
  added: [recharts]
  patterns: [EWMA smoothing, CSS variable injection for chart theming, segmented control UI]
key-files:
  created:
    - src/lib/moving-average.ts
    - src/lib/weight-utils.ts
    - src/hooks/useWeightUnit.ts
    - src/components/ui/chart.tsx
  modified:
    - src/db/schema.ts
    - src/db/operations.ts
    - src/hooks/useDatabase.ts
    - src/hooks/index.ts
    - src/lib/storage.ts
    - src/styles/globals.css
    - src/components/settings/settings-screen.tsx
    - package.json
key-decisions:
  - EWMA alpha=0.1 default with 3-point initialization to reduce initial bias
  - Manual chart component (not shadcn CLI) to avoid Recharts v2/v3 conflict
  - Segmented control pattern for lbs/kg toggle with 44px touch targets
duration: ~3 min
completed: 2026-02-05
---

# Phase 3 Plan 1: Foundation Utilities, Hooks, and Chart Component Summary

EWMA trend calculation, weight unit conversion/persistence, Recharts chart wrapper with theme-aware CSS variables, Dexie schema v2 migration, and lbs/kg settings toggle.

## Performance

- Duration: ~3 minutes
- Tasks: 2/2 completed
- Build: clean (no warnings except chunk size from recharts bundle)
- Type check: clean

## Accomplishments

1. **EWMA Calculation** (`src/lib/moving-average.ts`): Exponentially weighted moving average with configurable alpha (default 0.1). Initializes with average of first 3 points to reduce initial bias. Handles empty arrays and sub-3-point datasets.

2. **Weight Utilities** (`src/lib/weight-utils.ts`): Unit conversion between lbs/kg (2.20462 factor), fluctuation detection with configurable thresholds (2.0 lbs / 0.9 kg), and 4 casual reassurance messages for fluctuation education.

3. **Weight Unit Hook** (`src/hooks/useWeightUnit.ts`): Reads/writes `StorageKeys.PREFERRED_UNIT` via Capacitor Preferences (native) or localStorage (web). Returns `{ unit, setUnit, isLoaded }` with 'lbs' default.

4. **Schema Migration** (`src/db/schema.ts`): Dexie v2 upgrade adds `unit` field to WeightLog interface. Migration sets `unit: 'lbs'` on existing records.

5. **Chart Component** (`src/components/ui/chart.tsx`): ChartContainer wraps Recharts ResponsiveContainer with CSS variable injection from ChartConfig. ChartTooltip and ChartTooltipContent render with earthy theme colors (bg-card, border-border, shadow-md).

6. **Chart CSS Variables**: `--chart-trend` (Smokey Jade) and `--chart-raw` (warm brown) defined for both light and dark themes, exposed via `@theme inline` block.

7. **Settings Integration**: Weight unit preference as segmented lbs/kg control in settings screen, positioned between ThemeToggle and BackupRestore.

## Task Commits

| Task | Name | Commit | Key Changes |
|------|------|--------|-------------|
| 1 | Create weight utility libraries and hooks | 83d01a4 | moving-average.ts, weight-utils.ts, useWeightUnit.ts, schema v2, operations update, storage keys |
| 2 | Create Recharts chart component and weight unit setting | 57fc343 | chart.tsx, globals.css chart vars, settings-screen.tsx unit toggle, recharts installed |

## Files Created

- `src/lib/moving-average.ts` — EWMA calculation with WeightDataPoint/WeightChartPoint types
- `src/lib/weight-utils.ts` — Unit conversion, fluctuation detection, education messages
- `src/hooks/useWeightUnit.ts` — Persistent weight unit preference hook
- `src/components/ui/chart.tsx` — ChartContainer, ChartTooltip, ChartTooltipContent

## Files Modified

- `src/db/schema.ts` — Added unit field to WeightLog, Dexie v2 migration
- `src/db/operations.ts` — addWeightLog accepts unit parameter
- `src/hooks/useDatabase.ts` — Added useAllWeightLogs hook
- `src/hooks/index.ts` — Re-exports useWeightUnit, useAllWeightLogs, WeightUnit type
- `src/lib/storage.ts` — Added FLUCTUATION_DISMISSED and FLUCTUATION_LAST_SHOWN keys
- `src/styles/globals.css` — Chart CSS variables for light/dark, @theme inline additions
- `src/components/settings/settings-screen.tsx` — Weight unit segmented control
- `package.json` / `package-lock.json` — recharts dependency

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| EWMA alpha=0.1 with 3-point init | Low alpha provides smooth trend; averaging first 3 points reduces initial spike bias |
| Manual chart component over shadcn CLI | shadcn chart CLI installs Recharts v2; we need v3 for React 19 compatibility |
| Segmented control for unit toggle | Clearer than dropdown for binary choice; immediate visual feedback; meets 44px touch target |
| Fluctuation thresholds: 2.0 lbs / 0.9 kg | Research-backed normal daily fluctuation range; threshold triggers reassurance messages |

## Deviations from Plan

None -- plan executed exactly as written.

## Issues Encountered

None.

## Next Phase Readiness

Plans 03-02 (weight input) and 03-03 (weight chart) can now execute. All dependency artifacts are in place:
- `calculateEWMA` available for chart trend line
- `useWeightUnit` available for input and display
- `ChartContainer` available for weight chart rendering
- Schema v2 with unit field ready for weight logging
- `detectFluctuation` and `fluctuationMessages` ready for chart overlay
