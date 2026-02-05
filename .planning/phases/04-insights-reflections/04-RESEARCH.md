# Phase 4: Insights & Reflections - Research

**Researched:** 2026-02-05
**Domain:** Weekly statistics, data aggregation, Capacitor local notifications, Recharts visualization
**Confidence:** MEDIUM (HIGH for data/UI, MEDIUM for notifications due to platform-specific edge cases)

## Summary

Phase 4 adds three capabilities to the existing app: (1) a weekly summary stats section in the History screen, (2) pattern insights with a hunger-food correlation chart, and (3) configurable daily notification reminders via Capacitor Local Notifications. The weekly summary and pattern insights are purely client-side data aggregation using existing Dexie tables -- no new database tables needed, only new query functions. The notification system introduces the only new external dependency: `@capacitor/local-notifications`.

The most complex technical piece is the notifications subsystem. Capacitor Local Notifications work natively on iOS and Android with repeating daily schedules, but have essentially no web/PWA support. During development (browser), notifications must either be stubbed or use the basic Web Notification API as a limited fallback. The weekly stats and pattern insights are straightforward aggregation and Recharts visualization, following the same patterns already established in Phase 3's weight chart.

**Primary recommendation:** Use `@capacitor/local-notifications` v8 for native daily reminders scheduled via `on: { hour, minute }` with `repeats: true`. Build weekly stats as a pure computation hook (`useWeeklySummary`) over existing Dexie data. Use a Recharts stacked BarChart for the hunger-food correlation. Add a notification onboarding prompt as a new slide in the existing carousel.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@capacitor/local-notifications` | ^8.0.0 | Schedule daily reminders on iOS/Android | Official Capacitor plugin, matches Capacitor 8 already in project |
| `recharts` | ^3.7.0 (existing) | Hunger-food correlation chart | Already in project, stacked BarChart well-supported |
| `dexie` | ^4.3.0 (existing) | Query food/hunger/weight data for aggregation | Already in project, no changes needed |
| `date-fns` | ^4.1.0 (existing) | Week boundary calculations | Already in project, provides `startOfWeek`, `endOfWeek`, `eachWeekOfInterval` |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@capacitor/preferences` | ^8.0.0 (existing) | Store notification settings | Already used for other preferences |
| `dexie-react-hooks` | ^4.2.0 (existing) | Live reactive queries for weekly data | Already used throughout app |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@capacitor/local-notifications` | Web Push via Firebase | Requires backend server, violates local-only constraint |
| Stacked BarChart | Scatter plot for hunger-food | Bar chart is clearer for categorical data; scatter better for continuous correlation but overkill here |

**Installation:**
```bash
npm install @capacitor/local-notifications
npx cap sync
```

No other new dependencies needed -- everything else uses existing libraries.

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── tracking/
│   │   ├── history-screen.tsx        # MODIFY: add weekly summary section above logs
│   │   ├── weekly-summary.tsx        # NEW: weekly stats card component
│   │   └── hunger-food-chart.tsx     # NEW: stacked bar chart for correlation
│   ├── settings/
│   │   ├── settings-screen.tsx       # MODIFY: add notification settings card
│   │   └── notification-settings.tsx # NEW: notification time pickers + toggle
│   └── onboarding/
│       └── onboarding-slides.tsx     # MODIFY: add notification prompt slide
├── hooks/
│   ├── useWeeklySummary.ts           # NEW: aggregate weekly stats from Dexie
│   ├── usePatternInsights.ts         # NEW: food type averages + hunger correlation
│   └── useNotifications.ts           # NEW: notification scheduling + permission
├── lib/
│   ├── weekly-stats.ts              # NEW: pure functions for weekly aggregation
│   ├── notification-service.ts      # NEW: Capacitor LocalNotifications wrapper
│   └── storage.ts                   # MODIFY: add notification preference keys
└── db/
    └── operations.ts                # MODIFY: add date-range query helpers
```

### Pattern 1: Weekly Stats as Pure Computation Hook
**What:** A custom hook that accepts a week start date and computes stats from existing Dexie queries.
**When to use:** For the weekly summary display in History screen.
**Example:**
```typescript
// src/hooks/useWeeklySummary.ts
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/schema';
import { startOfWeek, endOfWeek, format } from 'date-fns';

interface WeeklySummary {
  weekStart: string;
  avgDailyHandfuls: number;
  avgHungerLevel: number;
  weightChange: number | null;  // null if insufficient data
  streakLength: number;
  daysWithData: number;
  isComplete: boolean;  // 4+ days with data
}

export function useWeeklySummary(weekStartDate: string): WeeklySummary | undefined {
  return useLiveQuery(async () => {
    const weekStart = startOfWeek(new Date(weekStartDate + 'T00:00:00'), { weekStartsOn: 1 }); // Monday
    const weekEnd = endOfWeek(new Date(weekStartDate + 'T00:00:00'), { weekStartsOn: 1 });
    const startStr = format(weekStart, 'yyyy-MM-dd');
    const endStr = format(weekEnd, 'yyyy-MM-dd');

    const foodLogs = await db.foodLogs.where('date').between(startStr, endStr, true, true).toArray();
    const hungerLogs = await db.hungerLogs.where('date').between(startStr, endStr, true, true).toArray();
    const weightLogs = await db.weightLogs.where('date').between(startStr, endStr, true, true).toArray();

    // Calculate stats...
    // Return WeeklySummary
  }, [weekStartDate]);
}
```

### Pattern 2: Notification Service Wrapper
**What:** A thin wrapper around `@capacitor/local-notifications` that handles permission checks, scheduling, and platform detection.
**When to use:** For all notification scheduling and management.
**Example:**
```typescript
// src/lib/notification-service.ts
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

const MORNING_NOTIFICATION_ID = 1001;
const EVENING_NOTIFICATION_ID = 1002;

export async function requestNotificationPermission(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;  // No-op on web
  const result = await LocalNotifications.requestPermissions();
  return result.display === 'granted';
}

export async function scheduleDailyReminders(
  morningHour: number,
  morningMinute: number,
  eveningHour: number,
  eveningMinute: number
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  // Cancel existing before rescheduling
  await LocalNotifications.cancel({
    notifications: [
      { id: MORNING_NOTIFICATION_ID },
      { id: EVENING_NOTIFICATION_ID }
    ]
  });

  await LocalNotifications.schedule({
    notifications: [
      {
        id: MORNING_NOTIFICATION_ID,
        title: 'Morning Check-in',
        body: 'Time to log your weight.',
        schedule: {
          on: { hour: morningHour, minute: morningMinute },
          repeats: true
        }
      },
      {
        id: EVENING_NOTIFICATION_ID,
        title: 'Evening Check-in',
        body: 'How did your day go? Log your food.',
        schedule: {
          on: { hour: eveningHour, minute: eveningMinute },
          repeats: true
        }
      }
    ]
  });
}

export async function cancelAllReminders(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await LocalNotifications.cancel({
    notifications: [
      { id: MORNING_NOTIFICATION_ID },
      { id: EVENING_NOTIFICATION_ID }
    ]
  });
}
```

### Pattern 3: Aggregation in Pure Functions, Display in Components
**What:** Keep all data aggregation logic in `/lib/` as pure functions, use hooks for reactivity, and keep components focused on display.
**When to use:** For all weekly summary and pattern insight computations.
**Example:**
```typescript
// src/lib/weekly-stats.ts - Pure functions, no Dexie dependency
import type { FoodLog, HungerLog, WeightLog } from '@/db/schema';

export function calculateAvgDailyHandfuls(foodLogs: FoodLog[], daysInWeek: number): number {
  const totalHandfuls = foodLogs.reduce((sum, log) => {
    const points = log.category === 'fruits-veggies' ? 0 :
                   log.category === 'carbs-protein' ? 1 : 2;
    return sum + (log.handfuls * points);
  }, 0);
  return daysInWeek > 0 ? Math.round(totalHandfuls / daysInWeek * 10) / 10 : 0;
}

export function calculateAvgHunger(hungerLogs: HungerLog[]): number {
  if (hungerLogs.length === 0) return 0;
  const total = hungerLogs.reduce((sum, log) => sum + log.level, 0);
  return Math.round(total / hungerLogs.length * 10) / 10;
}

export function calculateWeightChange(weightLogs: WeightLog[]): number | null {
  if (weightLogs.length < 2) return null;
  const sorted = [...weightLogs].sort((a, b) => a.date.localeCompare(b.date));
  return Math.round((sorted[sorted.length - 1].weight - sorted[0].weight) * 10) / 10;
}

export function countDaysWithData(foodLogs: FoodLog[]): number {
  const uniqueDates = new Set(foodLogs.map(log => log.date));
  return uniqueDates.size;
}
```

### Anti-Patterns to Avoid
- **Querying all data on every render:** Use Dexie's `between()` with date-range boundaries, not `toArray()` on the entire table. The existing pattern with `where('date').above(cutoffDate)` is correct.
- **Mixing notification scheduling with UI logic:** Keep notification service as a separate module. Components call the service; they don't construct notification objects directly.
- **Computing week boundaries in components:** Extract all date math to `date-utils.ts` or a new `weekly-stats.ts` pure function module.
- **Showing weekly summary for incomplete weeks:** User decision: skip weeks with fewer than 4 days of data. This must be enforced in the computation, not the UI.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Weekly date boundaries | Manual day math with `new Date()` | `date-fns` `startOfWeek`/`endOfWeek` with `weekStartsOn: 1` | Timezone bugs, DST transitions, locale-aware week starts |
| Notification scheduling | `setTimeout`/`setInterval` in JS | `@capacitor/local-notifications` `schedule()` with `on` + `repeats` | OS-level scheduling survives app termination, Doze mode, etc. |
| Permission state management | Custom boolean flags | `LocalNotifications.checkPermissions()` + `LocalNotifications.requestPermissions()` | OS permission state is authoritative; local flags desync |
| Stacked chart layout | Manual SVG/Canvas rendering | Recharts `BarChart` with `stackId` | Responsive, tooltip, accessibility built-in |
| Date range queries on IndexedDB | `.toArray().filter()` | Dexie `.where('date').between(start, end, true, true)` | Index-backed query; `.filter()` loads entire table into memory |

**Key insight:** The aggregation logic is simple arithmetic, but the date boundaries and notification scheduling involve OS-level complexity that existing libraries handle correctly. The handful scoring logic (F&V=0, C&P=1, T&C=2) is already implemented in multiple places -- extract it to a shared utility if not already done.

## Common Pitfalls

### Pitfall 1: Notification Permission Prompt Timing on iOS
**What goes wrong:** iOS only shows the system permission prompt once. If denied, the user must manually go to Settings to re-enable. Showing the prompt too early (before value is demonstrated) leads to permanent denial.
**Why it happens:** iOS treats notification permission as a one-shot prompt. Unlike Android 12 and below (auto-granted), iOS requires explicit user consent.
**How to avoid:** Show the notification prompt during onboarding AFTER explaining the value. The context decision says "Prompt during onboarding" -- implement this as the final onboarding slide, with a clear explanation of what the reminders do. Only call `requestPermissions()` when the user taps "Enable Reminders", not automatically.
**Warning signs:** High notification denial rates in analytics (if tracked later).

### Pitfall 2: Notification Scheduling Idempotency
**What goes wrong:** Calling `schedule()` multiple times creates duplicate notifications. User gets 5 morning reminders because the settings screen was opened 5 times.
**Why it happens:** `LocalNotifications.schedule()` is additive -- it adds new notifications, doesn't replace existing ones.
**How to avoid:** Always `cancel()` existing notification IDs before `schedule()`. Use fixed IDs (e.g., 1001 for morning, 1002 for evening) so cancellation is deterministic.
**Warning signs:** Multiple notifications arriving at the same time.

### Pitfall 3: Web Development Fallback
**What goes wrong:** `@capacitor/local-notifications` throws or no-ops on web. During `npm run dev`, nothing works and errors appear in console.
**Why it happens:** Capacitor Local Notifications has no web implementation. `Capacitor.isNativePlatform()` returns `false` during browser development.
**How to avoid:** Gate all notification calls behind `Capacitor.isNativePlatform()` check. In settings UI, show a "Notifications available on mobile only" message when running on web. During development, console.log the scheduled notifications for debugging.
**Warning signs:** Unhandled promise rejections in browser console.

### Pitfall 4: Dexie `.between()` Boundary Inclusivity
**What goes wrong:** Week queries miss the first or last day because `between()` defaults can be exclusive.
**Why it happens:** Dexie's `between(lower, upper, includeLower?, includeUpper?)` defaults to `(true, false)` -- includes lower bound but excludes upper.
**How to avoid:** Always pass `between(startStr, endStr, true, true)` for date range queries where both boundaries should be included.
**Warning signs:** Weekly stats consistently missing Sunday data.

### Pitfall 5: Handful Scoring Duplication
**What goes wrong:** The handful point calculation (F&V=0, C&P=1, T&C=2) is duplicated in `useHandfulTotalByDate`, `useTodayHandfulTotal`, `getTodayHandfulTotal`, and will be needed again in weekly aggregation.
**Why it happens:** The scoring logic was implemented inline in each hook/function.
**How to avoid:** Extract a `getHandfulPoints(category)` utility function and a `calculateTotal(logs)` function in a shared location (e.g., `lib/handful-utils.ts`). Use it everywhere.
**Warning signs:** Inconsistent totals between dashboard and weekly summary.

### Pitfall 6: Pattern Insights Showing Misleading Early Data
**What goes wrong:** User logs 2 days of only treats, sees "100% Treats & Cheats" and feels judged.
**Why it happens:** Small sample sizes produce extreme percentages.
**How to avoid:** User decision: require 2+ weeks of data before showing pattern insights. Implement this as a simple date check: `(today - firstLogDate) >= 14 days AND daysWithData >= 4`.
**Warning signs:** Insights section appearing on day 1 of app usage.

## Code Examples

### Weekly Date Range Query (Dexie)
```typescript
// Source: Existing pattern in src/db/operations.ts + date-fns docs
import { db } from '@/db/schema';
import { startOfWeek, endOfWeek, format, parseISO } from 'date-fns';

export async function getFoodLogsForWeek(weekStartDate: string) {
  const weekStart = startOfWeek(parseISO(weekStartDate), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(parseISO(weekStartDate), { weekStartsOn: 1 });
  const startStr = format(weekStart, 'yyyy-MM-dd');
  const endStr = format(weekEnd, 'yyyy-MM-dd');

  return db.foodLogs
    .where('date')
    .between(startStr, endStr, true, true)
    .toArray();
}
```

### Stacked Bar Chart for Hunger-Food Correlation (Recharts v3)
```typescript
// Source: Recharts stacked bar docs + existing chart.tsx pattern
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

const chartConfig = {
  fruitsVeggies: { label: 'F & V', color: 'hsl(var(--chart-fv))' },
  carbsProtein: { label: 'C & P', color: 'hsl(var(--chart-cp))' },
  treatsCheats: { label: 'T & C', color: 'hsl(var(--chart-tc))' },
} satisfies ChartConfig;

// Data shape: array of { hungerBucket: string, fruitsVeggies: number, carbsProtein: number, treatsCheats: number }
// hungerBucket: "1-3", "4-6", "7-10" (or similar grouping)

<ChartContainer config={chartConfig} className="min-h-[200px] w-full">
  <BarChart data={correlationData} accessibilityLayer>
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis dataKey="hungerBucket" tickLine={false} axisLine={false} fontSize={12} />
    <YAxis tickLine={false} axisLine={false} fontSize={12} />
    <ChartTooltip content={<ChartTooltipContent />} />
    <Bar dataKey="fruitsVeggies" stackId="a" fill="var(--color-fruitsVeggies)" radius={[0, 0, 0, 0]} />
    <Bar dataKey="carbsProtein" stackId="a" fill="var(--color-carbsProtein)" />
    <Bar dataKey="treatsCheats" stackId="a" fill="var(--color-treatsCheats)" radius={[4, 4, 0, 0]} />
  </BarChart>
</ChartContainer>
```

### Notification Permission Request During Onboarding
```typescript
// Source: Capacitor Local Notifications docs
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

async function handleEnableReminders(
  morningHour: number,
  morningMinute: number,
  eveningHour: number,
  eveningMinute: number
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  const permission = await LocalNotifications.requestPermissions();
  if (permission.display !== 'granted') return false;

  await scheduleDailyReminders(morningHour, morningMinute, eveningHour, eveningMinute);
  return true;
}
```

### Notification Settings Storage
```typescript
// Source: Existing pattern in src/lib/storage.ts
export const StorageKeys = {
  // ... existing keys
  NOTIFICATIONS_ENABLED: 'notificationsEnabled',
  MORNING_REMINDER_HOUR: 'morningReminderHour',
  MORNING_REMINDER_MINUTE: 'morningReminderMinute',
  EVENING_REMINDER_HOUR: 'eveningReminderHour',
  EVENING_REMINDER_MINUTE: 'eveningReminderMinute',
} as const;
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `schedule: { at: Date, repeats: true, every: 'day' }` | `schedule: { on: { hour, minute }, repeats: true }` | Capacitor v4+ | `on` is more reliable for daily-at-specific-time than `at` with `every` |
| Android auto-granted notifications | Android 13+ requires `requestPermissions()` | Android 13 / API 33 | Must check/request permission, same as iOS |
| Recharts v2 BarChart | Recharts v3 BarChart (same API, better React 19 compat) | Recharts v3 | Already using v3 in project; stacked bar API unchanged |

**Deprecated/outdated:**
- `every: 'day'` combined with `at: Date` for daily scheduling: Unreliable on some Android devices. Use `on: { hour, minute }` with `repeats: true` instead.
- Capacitor v2 `LocalNotifications.schedule()` format: The v8 API uses slightly different type names but is backward-compatible with v4+ patterns.

## Recommendations for Claude's Discretion Areas

### Chart Type for Hunger-Food Correlation
**Recommendation: Stacked Bar Chart** with hunger level buckets on X-axis and food type counts stacked on Y-axis.

Rationale:
- The data is categorical (hunger buckets like "Low 1-3", "Medium 4-6", "High 7-10") mapped to categorical food types
- Stacked bars show composition clearly -- "when hunger is high, does T&C dominate?"
- Matches the existing Recharts setup and earthy color palette
- Scatter plot would need continuous data and is harder to interpret on mobile
- Grouped bar chart would work but takes more horizontal space; stacking is more compact

### Notification Message Copy
**Recommendation:**
- Morning: Title "Morning Check-in" / Body "Time to log your weight."
- Evening: Title "Evening Check-in" / Body "How did your day go? Log your food."

Rationale: Neutral, informational tone matching the app's existing voice. No motivational language ("Great job!"), no guilt ("You haven't logged yet!"). Just a factual prompt.

### Weekly Summary Card Layout
**Recommendation:** Single card with a 2x2 grid of stat boxes:
- Top-left: Avg daily handfuls (number)
- Top-right: Avg hunger (number/10)
- Bottom-left: Weight change (+/- number with unit)
- Bottom-right: Streak days (number)

Below the grid, conditionally show the pattern insights (food type breakdown + hunger-food chart) when 2+ weeks of data exist.

Rationale: Compact, scannable on mobile. Each stat gets equal visual weight. Uses the existing Card/CardContent components. The 2x2 grid fits comfortably above the daily log list without requiring scroll to reach logs.

### Onboarding Notification Prompt
**Recommendation:** Add a new slide (4th slide, before "Get Started") to the existing onboarding carousel.

Content: Title "Daily Reminders" / Description "Get a morning reminder to weigh in and an evening reminder to log food." / Two buttons: "Enable Reminders" (primary) and "Maybe Later" (text button).

Rationale:
- Fits naturally in the existing carousel flow
- Does not block onboarding completion (user can skip)
- Separates the notification permission from the "Get Started" action
- "Maybe Later" is non-committal (can enable in Settings later)
- Only calls `requestPermissions()` when user taps "Enable Reminders"

### Chart Colors for Food Types
**Recommendation:** Add three new CSS chart variables following the existing pattern:
- `--chart-fv`: Green tone (HSL matching the existing F&V button color)
- `--chart-cp`: Amber tone (matching C&P button color)
- `--chart-tc`: Orange/terracotta tone (matching T&C button color)

This maintains visual consistency between the type buttons and chart segments.

## Open Questions

1. **Android 12+ Exact Alarm Permission**
   - What we know: Android 12+ requires `SCHEDULE_EXACT_ALARM` permission for exact-time notifications. Capacitor docs mention `allowWhileIdle` for Doze mode.
   - What's unclear: Whether `on: { hour, minute }` with `repeats: true` requires exact alarm permission or if the OS handles it as an inexact repeating alarm (which wouldn't need the permission). The Capacitor plugin may handle this internally.
   - Recommendation: Start without `SCHEDULE_EXACT_ALARM`. If notifications are unreliable on Android 12+, add the permission to `AndroidManifest.xml` and use `allowWhileIdle: true`.

2. **Week Start Day Convention**
   - What we know: The user hasn't specified whether weeks start on Monday or Sunday. `date-fns` defaults to Sunday (locale-dependent).
   - What's unclear: User preference for week boundaries.
   - Recommendation: Use Monday start (`weekStartsOn: 1`) as it's the ISO standard and more common for "weekly summary" contexts. This can be made configurable later if needed.

3. **Notification Re-scheduling After App Update/Restart**
   - What we know: Capacitor local notifications persist across app sessions on both iOS and Android. But after an app update or device restart, scheduled notifications may be lost on some Android devices.
   - What's unclear: Whether Capacitor's plugin handles re-registration automatically.
   - Recommendation: On app start, check if notifications are enabled in preferences but no pending notifications exist (`getPending()`). If so, re-schedule. This is a safety net, not a primary flow.

## Sources

### Primary (HIGH confidence)
- Capacitor Local Notifications API v8 docs: https://capacitorjs.com/docs/apis/local-notifications -- Full API reference, schedule interface, permission model
- Existing codebase: `src/db/schema.ts`, `src/db/operations.ts`, `src/hooks/useDatabase.ts` -- Database schema, query patterns, live query hooks
- Existing codebase: `src/components/tracking/weight-chart.tsx`, `src/components/ui/chart.tsx` -- Recharts v3 chart pattern with ChartContainer
- Existing codebase: `src/lib/storage.ts` -- Capacitor Preferences storage pattern
- Existing codebase: `src/components/onboarding/onboarding-carousel.tsx` -- Onboarding slide architecture

### Secondary (MEDIUM confidence)
- Recharts stacked bar chart docs: https://recharts.github.io/en-US/examples/StackedBarChart/ -- Stacked bar with `stackId` API
- Ionic Forum on daily notification scheduling: https://forum.ionicframework.com/t/how-to-schedule-localnotification-every-day-at-hh-mm-with-capacitor/200912 -- Confirms `on: { hour, minute }` pattern for daily repeating
- Capacitor GitHub discussion on PWA notifications: https://github.com/ionic-team/capacitor/discussions/3220 -- Confirms no web support for local notifications

### Tertiary (LOW confidence)
- Android exact alarm permission behavior with Capacitor plugin: Not verified with official source. Need to test on Android 12+ device.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- One new dependency (`@capacitor/local-notifications`), everything else existing
- Architecture: HIGH -- Follows established patterns in codebase (hooks, pure functions, Recharts)
- Weekly stats aggregation: HIGH -- Straightforward Dexie queries + arithmetic
- Notification scheduling: MEDIUM -- Native API well-documented, but Android edge cases and web fallback need runtime testing
- Pitfalls: MEDIUM -- Based on official docs and community reports, some scenarios need device testing

**Research date:** 2026-02-05
**Valid until:** 2026-03-05 (stable domain, Capacitor 8 is current)
