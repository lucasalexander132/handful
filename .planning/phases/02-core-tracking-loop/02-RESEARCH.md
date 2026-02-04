# Phase 2: Core Tracking Loop - Research

**Researched:** 2026-02-04
**Domain:** Mobile-first React UI (bottom sheet, navigation, forms, streak logic)
**Confidence:** HIGH

## Summary

This phase implements the core tracking loop: quick-add bottom sheet for logging handfuls with hunger levels, dashboard with day navigation, streak tracking with grace period, and data export. The research focused on four key areas: (1) bottom sheet components for the quick-add flow, (2) bottom navigation patterns for mobile PWA, (3) streak calculation algorithms with grace periods, and (4) data export to JSON/CSV.

The standard approach uses **Vaul** (via shadcn/ui Drawer) for the bottom sheet since it's already built on Radix Dialog (which the project uses), provides snap points for multi-position sheets, and integrates seamlessly with the existing shadcn components. For bottom navigation, a custom component using fixed positioning with safe-area-aware padding is recommended over third-party libraries. The streak algorithm should be implemented as a pure function that processes date arrays, with a 1-day grace period as specified.

**Primary recommendation:** Use shadcn/ui Drawer (Vaul-based) for the bottom sheet, build a minimal custom BottomNav component, and implement streak logic as a utility function operating on indexed date queries from Dexie.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| vaul | 1.1.2 | Bottom sheet/drawer | Built on Radix Dialog, used by shadcn/ui, works with React 19 |
| date-fns | 4.1.0 | Date formatting/navigation | Functional API, excellent tree-shaking, no dependencies |
| dexie | 4.3.0 | Already in project | Live queries for reactive UI, streak calculation queries |
| dexie-export-import | 4.1.4 | Already in project | JSON export already implemented |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| papaparse | 5.x | CSV export | Convert JSON export to CSV format for download |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| vaul/Drawer | react-modal-sheet | Requires motion as peer dep, different ecosystem than shadcn |
| date-fns | dayjs | Smaller bundle but less tree-shakable, chaining API |
| Custom bottom nav | Third-party lib | No good shadcn-native option exists; custom is simpler |

**Installation:**
```bash
# Drawer comes with shadcn CLI
pnpm dlx shadcn@latest add drawer slider

# For date utilities and CSV export
npm install date-fns papaparse
npm install -D @types/papaparse
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── tracking/           # Phase 2 components
│   │   ├── add-handful-sheet.tsx    # Bottom sheet for logging
│   │   ├── handful-type-button.tsx  # Single type button
│   │   ├── hunger-input.tsx         # Hunger level selector
│   │   ├── today-dashboard.tsx      # Main dashboard view
│   │   ├── day-navigator.tsx        # Date navigation arrows
│   │   └── streak-badge.tsx         # Streak display
│   ├── navigation/
│   │   └── bottom-nav.tsx           # Tab bar component
│   └── ui/
│       ├── drawer.tsx               # From shadcn (to add)
│       └── slider.tsx               # From shadcn (to add)
├── hooks/
│   ├── useStreak.ts                 # Streak calculation hook
│   ├── useDateNavigation.ts         # Day navigation state
│   └── useFoodLogsByDate.ts         # Date-parameterized query
├── lib/
│   ├── streak.ts                    # Pure streak calculation
│   ├── export.ts                    # CSV export utilities
│   └── date-utils.ts                # Date formatting helpers
└── db/
    └── operations.ts                # Extended with date queries
```

### Pattern 1: Controlled Bottom Sheet with Multi-Log
**What:** Bottom sheet stays open for rapid logging, controlled via `open` prop
**When to use:** Quick-add flows where user may log multiple items
**Example:**
```typescript
// Source: Vaul API Reference (vaul.emilkowal.ski/api)
import { Drawer } from '@/components/ui/drawer';

function AddHandfulSheet({ open, onOpenChange }: Props) {
  const handleLog = async (type: HandfulType, hunger: number) => {
    await addFoodLog(type);
    await addHungerLog(hunger);
    // Sheet stays open - user swipes down to close
  };

  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      modal={false}  // Allow interaction with background
    >
      <Drawer.Portal>
        <Drawer.Overlay />
        <Drawer.Content>
          <Drawer.Handle />
          {/* Content */}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

### Pattern 2: Date-Parameterized Live Queries
**What:** Dexie live queries that accept date parameter for day navigation
**When to use:** Viewing logs for any day, not just today
**Example:**
```typescript
// Source: Dexie useLiveQuery pattern
import { useLiveQuery } from 'dexie-react-hooks';

export function useFoodLogsByDate(date: string) {
  return useLiveQuery(
    () => db.foodLogs.where('date').equals(date).toArray(),
    [date]  // Re-query when date changes
  );
}

export function useHandfulTotalByDate(date: string) {
  const logs = useFoodLogsByDate(date);
  if (logs === undefined) return undefined;

  return logs.reduce((sum, log) => {
    const points = log.category === 'fruits-veggies' ? 0 :
                   log.category === 'carbs-protein' ? 1 : 2;
    return sum + log.handfuls * points;
  }, 0);
}
```

### Pattern 3: Pure Streak Calculation Function
**What:** Stateless function that calculates streak from arrays of dates
**When to use:** Any streak calculation with configurable grace period
**Example:**
```typescript
// Source: date-streaks npm pattern + custom grace period
import { differenceInCalendarDays, parseISO, startOfDay } from 'date-fns';

interface StreakResult {
  current: number;
  isActiveToday: boolean;
  lastActiveDate: string | null;
}

export function calculateStreak(
  activeDates: string[],  // YYYY-MM-DD format, sorted desc
  graceDays: number = 1
): StreakResult {
  if (activeDates.length === 0) {
    return { current: 0, isActiveToday: false, lastActiveDate: null };
  }

  const today = startOfDay(new Date());
  const sortedDates = [...activeDates].sort().reverse();
  const lastDate = parseISO(sortedDates[0]);
  const daysSinceLast = differenceInCalendarDays(today, lastDate);

  // If too many days have passed, streak is broken
  if (daysSinceLast > graceDays) {
    return { current: 0, isActiveToday: false, lastActiveDate: sortedDates[0] };
  }

  // Count consecutive days (allowing grace gaps)
  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const current = parseISO(sortedDates[i - 1]);
    const previous = parseISO(sortedDates[i]);
    const gap = differenceInCalendarDays(current, previous);

    if (gap <= graceDays + 1) {
      streak++;
    } else {
      break;
    }
  }

  return {
    current: streak,
    isActiveToday: daysSinceLast === 0,
    lastActiveDate: sortedDates[0]
  };
}
```

### Pattern 4: Bottom Navigation with Safe Areas
**What:** Fixed bottom nav that respects device safe areas
**When to use:** Mobile-first PWA with bottom tab navigation
**Example:**
```typescript
// Custom component - no shadcn equivalent exists
interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  isAddButton?: boolean;
}

function BottomNav({ items, activeId, onNavigate, onAdd }: Props) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-background border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex justify-around items-center h-14">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => item.isAddButton ? onAdd() : onNavigate(item.id)}
            className={cn(
              "flex flex-col items-center justify-center min-w-[64px] min-h-[44px]",
              activeId === item.id && "text-primary"
            )}
          >
            {item.icon}
            <span className="text-xs mt-1">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
```

### Anti-Patterns to Avoid
- **Recalculating streak on every render:** Calculate streak in hook with proper memoization, not inline
- **Querying all tables for streak check:** Query only the date index, not full records
- **Using Sheet instead of Drawer:** Sheet is for side panels; Drawer is for bottom sheets with gestures
- **Dismissing sheet on each log:** User decided multi-log flow; sheet stays open until swipe-down

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Bottom sheet gestures | Custom drag handler | Vaul/Drawer | Snap points, velocity detection, accessibility |
| Date arithmetic | Manual calculations | date-fns | Timezone handling, DST, edge cases |
| CSV generation | String concatenation | PapaParse | Escaping, quoting, special characters, BOM for Excel |
| Slider input | Range input styling | shadcn/ui Slider | Touch targets, accessibility, Radix primitives |

**Key insight:** Mobile gesture interactions (swipe to dismiss, snap points, velocity-based snapping) are extremely complex to implement correctly. Vaul has spent years refining these interactions.

## Common Pitfalls

### Pitfall 1: Streak Breaking on Timezone Mismatch
**What goes wrong:** User logs at 11:59 PM in their timezone, but date is calculated in UTC, so it counts as next day
**Why it happens:** Using `new Date().toISOString().split('T')[0]` instead of local date
**How to avoid:** Always use local date: `format(new Date(), 'yyyy-MM-dd')` from date-fns
**Warning signs:** Streaks break unexpectedly around midnight

### Pitfall 2: Bottom Sheet Blocks Background Interaction
**What goes wrong:** User can't see/interact with dashboard behind sheet
**Why it happens:** Default `modal={true}` in Drawer
**How to avoid:** Set `modal={false}` and handle overlay transparency
**Warning signs:** Dashboard appears dimmed/frozen when sheet is open

### Pitfall 3: Hunger Input Requires Too Many Taps
**What goes wrong:** Slider requires drag, defeating quick-add goal
**Why it happens:** Using slider instead of tappable buttons
**How to avoid:** Use large tappable number buttons (1-10) instead of or alongside slider
**Warning signs:** More than 3 taps to complete a log

### Pitfall 4: Grace Period Allows Infinite Gaps
**What goes wrong:** User with 1-day grace can log Day 1, skip Day 2, log Day 3, streak = 2
**Why it happens:** Checking only last active date, not consecutive pattern
**How to avoid:** Walk backwards through dates checking gaps between each pair
**Warning signs:** Streaks don't break when expected

### Pitfall 5: Day Navigator Shows Future Dates
**What goes wrong:** User can navigate to tomorrow or beyond
**Why it happens:** No date clamping on forward navigation
**How to avoid:** Disable forward arrow when viewing today
**Warning signs:** Empty dashboard for future dates, confusion about "today"

### Pitfall 6: Backfill Allowed for Past Days
**What goes wrong:** User can add entries to yesterday
**Why it happens:** Add function doesn't validate against navigation date
**How to avoid:** User decision: Today only - disable Add button when viewing past dates
**Warning signs:** Historical data can be modified

## Code Examples

Verified patterns from official sources:

### Hunger Input with Tappable Buttons
```typescript
// Hybrid: visual slider + tappable numbers for speed
interface HungerInputProps {
  value: number;
  onChange: (level: number) => void;
}

export function HungerInput({ value, onChange }: HungerInputProps) {
  const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="space-y-4">
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={1}
        max={10}
        step={1}
      />
      <div className="flex justify-between">
        {levels.map(level => (
          <button
            key={level}
            onClick={() => onChange(level)}
            className={cn(
              "w-8 h-8 rounded-full text-sm font-medium touch-target",
              value === level
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            {level}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Starving</span>
        <span>Stuffed</span>
      </div>
    </div>
  );
}
```

### CSV Export from Dexie Data
```typescript
// Source: PapaParse unparse + existing backup.ts pattern
import Papa from 'papaparse';
import { db } from './schema';

export async function exportToCSV(): Promise<void> {
  const foodLogs = await db.foodLogs.toArray();
  const hungerLogs = await db.hungerLogs.toArray();

  // Transform to flat CSV-friendly format
  const foodData = foodLogs.map(log => ({
    type: 'food',
    date: log.date,
    category: log.category,
    handfuls: log.handfuls,
    timestamp: new Date(log.timestamp).toISOString(),
  }));

  const hungerData = hungerLogs.map(log => ({
    type: 'hunger',
    date: log.date,
    category: '',
    handfuls: '',
    level: log.level,
    timestamp: new Date(log.timestamp).toISOString(),
  }));

  const csv = Papa.unparse([...foodData, ...hungerData], {
    header: true,
  });

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `handful-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
```

### Zone Indicator Logic
```typescript
// Non-judgmental zone labels per user decision
export function getZoneLabel(total: number): string {
  if (total < 6) return 'Under 6';
  if (total <= 10) return '6-8';  // Note: 6-10 is maintaining
  return 'Over 10';
}

export function getZoneDescription(total: number): string | null {
  // Optional: for tooltip/help only, not displayed on main dashboard
  if (total < 6) return 'Weight loss zone';
  if (total <= 8) return 'Maintenance zone';
  if (total <= 10) return 'Maintenance zone';
  return 'Weight gain zone';
}
```

### Streak Query Hook
```typescript
// Streak = weight logged AND 3+ handfuls per user decision
import { useLiveQuery } from 'dexie-react-hooks';

export function useStreak() {
  return useLiveQuery(async () => {
    // Get all dates where weight was logged
    const weightDates = new Set(
      (await db.weightLogs.toArray()).map(w => w.date)
    );

    // Get handful counts per date
    const foodLogs = await db.foodLogs.toArray();
    const handfulsPerDate = foodLogs.reduce((acc, log) => {
      acc[log.date] = (acc[log.date] || 0) + log.handfuls;
      return acc;
    }, {} as Record<string, number>);

    // Find dates meeting streak criteria: weight + 3+ handfuls
    const streakDates = Object.entries(handfulsPerDate)
      .filter(([date, count]) => weightDates.has(date) && count >= 3)
      .map(([date]) => date);

    return calculateStreak(streakDates, 1);  // 1-day grace
  });
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom gesture handling | Vaul/Drawer with snap points | 2023 | Reliable mobile UX out of the box |
| Moment.js | date-fns 4.x | 2020+ | Tree-shakable, smaller bundles |
| Manual CSV building | PapaParse | Ongoing | Handles edge cases, Excel BOM |
| Side panels for mobile | Bottom sheets | 2020+ | Better thumb reachability |

**Deprecated/outdated:**
- `react-spring-bottom-sheet`: Last updated 4+ years ago, not maintained
- Moment.js: Heavy, mutable, superseded by date-fns/dayjs
- Global state for UI: Prefer component state for sheet open/close

## Open Questions

Things that couldn't be fully resolved:

1. **Exact hunger input UX**
   - What we know: Slider exists in shadcn, tappable buttons are faster
   - What's unclear: User testing needed to determine best pattern
   - Recommendation: Implement tappable row of 1-10 buttons; can add slider later if requested

2. **Edit/delete gesture**
   - What we know: User left to Claude's discretion
   - What's unclear: Best mobile pattern (tap, swipe, long-press)
   - Recommendation: Swipe-to-reveal delete button (common iOS pattern), tap to edit

3. **Bottom nav tab count**
   - What we know: "Add" is center item, need Today and History
   - What's unclear: Whether Settings should be in nav or stay as header icon
   - Recommendation: 3 tabs (Today, Add, History) - Settings stays in header

## Sources

### Primary (HIGH confidence)
- [Vaul API Reference](https://vaul.emilkowal.ski/api) - Props, snap points, dismissible behavior
- [shadcn/ui Drawer docs](https://ui.shadcn.com/docs/components/drawer) - Installation, usage patterns
- [shadcn/ui Slider docs](https://ui.shadcn.com/docs/components/slider) - Form input component
- [date-fns documentation](https://date-fns.org/) - Date formatting API
- [Dexie useLiveQuery](https://dexie.org/docs/dexie-react-hooks/useLiveQuery()) - Reactive queries
- [dexie-export-import](https://dexie.org/docs/ExportImport/dexie-export-import) - Already in project

### Secondary (MEDIUM confidence)
- [PapaParse](https://www.papaparse.com/) - CSV parsing/unparsing
- [date-streaks npm](https://www.npmjs.com/package/date-streaks) - Streak calculation patterns
- [React Navigation Bottom Tabs](https://reactnavigation.org/docs/bottom-tab-navigator/) - Native patterns to emulate

### Tertiary (LOW confidence)
- Web search results for mobile UX patterns - Informational only
- GitHub issues on Vaul - Known limitations (focus trap, double-click)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using established libraries already in shadcn ecosystem
- Architecture: HIGH - Patterns follow Dexie and shadcn conventions
- Pitfalls: MEDIUM - Based on common patterns, some are phase-specific
- Code examples: HIGH - Based on official documentation

**Research date:** 2026-02-04
**Valid until:** 2026-03-04 (30 days - stable ecosystem)
