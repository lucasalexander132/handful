# Phase 3: Weight & Visualization - Research

**Researched:** 2026-02-05
**Domain:** Weight tracking UI, charting/visualization, numeric input, moving averages
**Confidence:** HIGH

## Summary

This phase adds daily weight logging and trend visualization to the existing Handful food tracker. The codebase already has the database schema (`WeightLog` table with `&date` unique index), CRUD operations (`addWeightLog` with upsert logic, `getWeightHistory`), and Dexie live query hooks (`useTodayWeight`, `useWeightHistory`) — all built in Phase 1. The implementation work centers on four areas: (1) a custom numeric keypad for weight input integrated into the existing Add sheet drawer, (2) a line chart with dual-line rendering (bold trend + faded raw data) using Recharts, (3) a settings preference for weight units (lbs/kg), and (4) contextual fluctuation education messages.

Recharts v3.7.0 is the recommended charting library. It works with React 19, renders SVG (good for the small datasets involved — max ~365 data points), and has the shadcn/ui ecosystem alignment the project needs. The chart component from shadcn/ui (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`) provides theme-aware color management via CSS variables, which integrates cleanly with the existing earthy light/dark theme. The shadcn/ui chart component has not yet officially merged Recharts v3 support (PR #8486 is open), but the underlying chart.tsx can be adapted manually using the Recharts v3 API directly since shadcn/ui explicitly does not wrap Recharts.

The moving average should use Exponentially Weighted Moving Average (EWMA) with alpha ~0.1 (equivalent to roughly a 19-day simple moving average). This provides smooth trend lines while remaining responsive to genuine weight changes. The algorithm is simple enough to hand-roll in ~10 lines rather than pulling in an unmaintained npm package.

**Primary recommendation:** Use Recharts v3.7.0 with the shadcn/ui chart component (adapted for v3), build a custom numeric keypad component in-house, and implement EWMA with alpha=0.1 for trend smoothing.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| recharts | 3.7.0 | Line chart rendering (SVG) | 7M+ weekly npm downloads, React-idiomatic JSX API, React 19 compatible, shadcn/ui ecosystem alignment |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| date-fns | 4.1.0 (already installed) | Date formatting for chart axis labels | Format dates on X-axis, calculate date ranges |
| lucide-react | 0.563.0 (already installed) | Icons for keypad buttons, settings | Backspace icon, weight/scale icon |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Recharts (SVG) | Chart.js via react-chartjs-2 (Canvas) | Smaller bundle (~11KB gzipped), but no shadcn/ui ecosystem alignment, less React-idiomatic, Canvas harder to theme with CSS variables |
| Recharts | Visx (Airbnb) | More lightweight and customizable, but requires significantly more boilerplate — Recharts is "batteries included" |
| Recharts | Nivo | Wider chart variety + SSR, but larger bundle size and overkill for a single line chart |
| Custom EWMA | moving-averages npm | Adds dependency for ~10 lines of math; package is unmaintained (5 years old) |

**Installation:**
```bash
npm install recharts
```

Note: `recharts` is the only new dependency. All other libraries (`date-fns`, `lucide-react`, `dexie`, `vaul`) are already installed.

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── tracking/
│   │   ├── add-handful-sheet.tsx     # MODIFY: Add weight input step
│   │   ├── weight-keypad.tsx         # NEW: Custom numeric keypad overlay
│   │   ├── weight-chart.tsx          # NEW: Line chart with trend + raw dots
│   │   ├── weight-range-selector.tsx # NEW: 7d/30d/90d/All segmented tabs
│   │   ├── fluctuation-message.tsx   # NEW: Contextual education messages
│   │   └── history-screen.tsx        # MODIFY: Add weight chart at top
│   ├── settings/
│   │   └── settings-screen.tsx       # MODIFY: Add weight unit preference
│   └── ui/
│       └── chart.tsx                 # NEW: shadcn/ui chart component (adapted for Recharts v3)
├── hooks/
│   ├── useDatabase.ts                # MODIFY: Add useAllWeightLogs hook for "All" range
│   └── useWeightUnit.ts             # NEW: Read/write weight unit preference
├── lib/
│   ├── moving-average.ts            # NEW: EWMA calculation
│   └── weight-utils.ts              # NEW: Unit conversion, fluctuation detection
└── db/
    ├── schema.ts                     # EXISTS: WeightLog already defined
    └── operations.ts                 # EXISTS: addWeightLog, getWeightHistory already defined
```

### Pattern 1: Add Sheet Multi-Step Flow (Weight Then Food)
**What:** The Add sheet becomes a multi-step flow: if weight not yet logged today, show weight input first; otherwise go straight to hunger level.
**When to use:** When opening the Add sheet via the + button.
**Example:**
```typescript
// In add-handful-sheet.tsx
function AddHandfulSheet({ open, onOpenChange, date }: Props) {
  const todayWeight = useTodayWeight();
  const [step, setStep] = useState<'weight' | 'hunger' | 'food'>('weight');

  // Auto-skip weight if already logged today
  useEffect(() => {
    if (open) {
      setStep(todayWeight ? 'hunger' : 'weight');
    }
  }, [open, todayWeight]);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        {step === 'weight' && (
          <WeightKeypad
            lastWeight={todayWeight?.weight}
            onLog={(weight) => { addWeightLog(weight); setStep('hunger'); }}
            onSkip={() => setStep('hunger')}
          />
        )}
        {step === 'hunger' && (
          <HungerInput onSelect={(level) => { setHungerLevel(level); setStep('food'); }} />
        )}
        {step === 'food' && (
          <HandfulCarousel onSelect={handleCategorySelect} />
        )}
      </DrawerContent>
    </Drawer>
  );
}
```

### Pattern 2: CSS Variable Chart Theming
**What:** Pass CSS custom properties to Recharts components so chart colors adapt to light/dark theme automatically.
**When to use:** All Recharts component color props (`stroke`, `fill`, etc.).
**Example:**
```typescript
// In globals.css, add chart-specific color variables
// :root { --chart-trend: 150 20% 35%; --chart-raw: 25 10% 45%; }
// .dark { --chart-trend: 150 25% 45%; --chart-raw: 35 15% 65%; }

// In weight-chart.tsx
<Line
  dataKey="trend"
  stroke="hsl(var(--chart-trend))"
  strokeWidth={3}
  dot={false}
  type="monotone"
/>
<Line
  dataKey="raw"
  stroke="hsl(var(--chart-raw))"
  strokeWidth={0}
  dot={{ r: 3, fill: "hsl(var(--chart-raw))", strokeWidth: 0 }}
  strokeOpacity={0}
  type="monotone"
/>
```

### Pattern 3: EWMA Trend Calculation
**What:** Exponentially Weighted Moving Average smooths daily weight data into a trend line.
**When to use:** Computing the `trend` data key for the chart.
**Example:**
```typescript
// src/lib/moving-average.ts
export function calculateEWMA(
  data: { date: string; weight: number }[],
  alpha: number = 0.1
): { date: string; weight: number; trend: number }[] {
  if (data.length === 0) return [];

  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
  const result: { date: string; weight: number; trend: number }[] = [];

  let smoothed = sorted[0].weight; // Initialize with first value

  for (const point of sorted) {
    smoothed = alpha * point.weight + (1 - alpha) * smoothed;
    result.push({ date: point.date, weight: point.weight, trend: smoothed });
  }

  return result;
}
```
**Why alpha=0.1:** Corresponds roughly to a 19-day simple moving average. This is aggressive enough smoothing to filter out daily fluctuations (water, salt, meal timing) while still tracking genuine week-to-week trends. Lower alpha (0.05) would be too sluggish; higher (0.2+) would be too reactive.

### Pattern 4: Custom Numeric Keypad
**What:** A grid of buttons (0-9, decimal, backspace) rendered as an overlay within the drawer, replacing native keyboard input.
**When to use:** Weight input step in the Add sheet.
**Example:**
```typescript
// Layout: 3 columns x 4 rows + increment buttons
// [1] [2] [3]
// [4] [5] [6]
// [7] [8] [9]
// [.] [0] [⌫]
// Plus: [-0.1] [current value display] [+0.1] row above keypad
```

### Pattern 5: Segmented Tab Range Selector
**What:** A row of tab buttons (7d / 30d / 90d / All) to switch chart date range.
**When to use:** Above the weight chart in the History screen.
**Example:**
```typescript
const RANGES = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: 0 }, // 0 = no limit
] as const;

// Use inline segmented control styled with Tailwind
// Active tab: bg-primary text-primary-foreground rounded
// Inactive: text-muted-foreground
```

### Anti-Patterns to Avoid
- **Native keyboard for weight input:** On mobile, the native numeric keyboard obscures the drawer content and creates a jarring experience. The custom keypad overlay keeps the user in context.
- **Scroll/wheel picker for weight:** Precision is slow; users often scroll past their target. A keypad with pre-fill + increment is faster.
- **Wrapping Recharts in custom abstractions:** shadcn/ui explicitly avoids wrapping Recharts. Use composition, not abstraction.
- **Storing weight unit in the database:** Unit is a display preference, not data. Store in Preferences/localStorage. All database weights are in the user's chosen unit at time of entry.
- **Converting between units retroactively:** If a user switches from lbs to kg, do NOT convert existing data. Simply change the display unit for new entries and label the axis accordingly. Floating-point conversion errors would corrupt data over time.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SVG chart rendering | Custom SVG line drawing | Recharts `<LineChart>` + `<Line>` | Responsive containers, axes, tooltips, animations — enormous complexity |
| Responsive chart sizing | Manual resize observers | Recharts `<ResponsiveContainer>` via shadcn/ui `<ChartContainer>` | Handles resize, container queries, SSR edge cases |
| Chart tooltips | Custom positioned overlays | Recharts `<Tooltip>` / shadcn/ui `<ChartTooltip>` | Position calculation, boundary detection, animation |
| Date range filtering | Custom date math for chart ranges | Dexie `.where('date').above(cutoffDate)` | Already implemented in `getWeightHistory()` — uses IndexedDB index for performance |

**Key insight:** The charting layer is where "hand-rolling" causes the most pain. A simple line chart appears trivial until you handle responsive resizing, touch interactions, axis labeling, tooltip positioning, theme colors, and accessibility. Recharts handles all of this.

## Common Pitfalls

### Pitfall 1: Chart Not Rendering — Missing Height
**What goes wrong:** Recharts `ResponsiveContainer` renders with 0 height because parent has no explicit height.
**Why it happens:** SVG charts need explicit dimensions. `ResponsiveContainer` fills parent, but if parent is `height: auto`, it collapses.
**How to avoid:** Always set `min-h-[200px]` or equivalent on the `ChartContainer` / chart wrapper div. The shadcn/ui `ChartContainer` documentation explicitly requires this.
**Warning signs:** Chart renders as a thin horizontal line or doesn't appear at all.

### Pitfall 2: EWMA Initial Bias
**What goes wrong:** The first few EWMA values are biased toward the initial data point, making the trend line start "flat" before converging.
**Why it happens:** EWMA initializes with the first value and takes ~1/alpha iterations to "warm up."
**How to avoid:** For short datasets (< 10 points), fall back to displaying just the raw data without a trend line, or initialize EWMA with the average of the first 3 data points instead of just the first.
**Warning signs:** Trend line looks artificially flat at the start of the chart.

### Pitfall 3: Unit Mismatch After Preference Change
**What goes wrong:** User changes unit preference from lbs to kg. Old data in lbs displays with "kg" label, making numbers look wrong.
**Why it happens:** Weight values stored in database are "raw" — no unit metadata.
**How to avoid:** Store the unit alongside each weight log entry (add `unit` field to WeightLog schema), OR clearly document that unit switching only affects new entries and always display data in the unit it was recorded in. The simpler approach: store all weights in one canonical unit (e.g., always kg internally) and convert on display.
**Warning signs:** After switching units, chart shows values that seem impossibly large or small.

**Recommended resolution:** Store a `unit` field on each WeightLog record so historical data retains its original unit context. Convert to current display unit on chart render. This adds one column but prevents data integrity issues.

### Pitfall 4: Recharts v3 + shadcn/ui Chart Component Incompatibility
**What goes wrong:** Installing the shadcn/ui chart component via `npx shadcn@latest add chart` installs Recharts v2, which conflicts with Recharts v3.
**Why it happens:** The official shadcn/ui chart component has not yet merged Recharts v3 support (PR #8486 is still open as of 2026-02-05).
**How to avoid:** Do NOT use `npx shadcn@latest add chart`. Instead, manually create the `chart.tsx` component adapted for Recharts v3 API. The component is thin (ChartContainer wraps ResponsiveContainer, ChartTooltip/ChartTooltipContent are custom tooltip renderers) and can be written directly using Recharts v3 imports.
**Warning signs:** Type errors, runtime crashes, or duplicate React instances from version conflicts.

### Pitfall 5: Custom Keypad Decimal Handling Edge Cases
**What goes wrong:** User enters "185." then "." again, or enters ".4" without leading zero, or enters "185.43" exceeding one decimal place.
**Why it happens:** Insufficient input validation in keypad state management.
**How to avoid:** Maintain weight as a string during editing. Validate on each keypress: (1) allow only one decimal point, (2) allow at most one digit after decimal, (3) prevent leading zeros except "0.", (4) cap total length. Parse to number only when submitting.
**Warning signs:** Displaying "185..", "00185", or "185.42" in the weight display.

### Pitfall 6: Fluctuation Message Fatigue
**What goes wrong:** User sees a fluctuation warning every single day because their weight naturally bounces around.
**Why it happens:** Threshold set too low, or message fires on every fluctuation regardless of how many the user has already seen.
**How to avoid:** Only show message when the day-to-day delta exceeds ~2 lbs (0.9 kg). Track "last fluctuation message date" in preferences so it only shows at most once per day. Provide "don't show again" that permanently disables via a preferences flag.
**Warning signs:** User dismisses the message repeatedly and eventually finds it annoying.

## Code Examples

### Weight Chart with Dual Lines (Trend + Raw)
```typescript
// src/components/tracking/weight-chart.tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { useWeightHistory } from '@/hooks';
import { calculateEWMA } from '@/lib/moving-average';
import { format, parseISO } from 'date-fns';

const chartConfig = {
  trend: { label: 'Trend', color: 'hsl(var(--primary))' },
  weight: { label: 'Weight', color: 'hsl(var(--muted-foreground))' },
} satisfies ChartConfig;

interface WeightChartProps {
  days: number; // 7, 30, 90, or 0 for all
}

export function WeightChart({ days }: WeightChartProps) {
  const rawData = useWeightHistory(days || 9999);

  if (!rawData || rawData.length < 2) {
    return <p className="text-center text-muted-foreground py-8">Log weight for at least 2 days to see trends</p>;
  }

  const chartData = calculateEWMA(rawData);

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <LineChart data={chartData} accessibilityLayer>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => format(parseISO(value), 'M/d')}
          tick={{ fontSize: 12 }}
        />
        <YAxis
          domain={['dataMin - 2', 'dataMax + 2']}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 12 }}
          width={40}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        {/* Raw data points — faded dots, no connecting line */}
        <Line
          dataKey="weight"
          stroke="transparent"
          strokeWidth={0}
          dot={{ r: 3, fill: 'var(--color-weight)', strokeWidth: 0, opacity: 0.4 }}
          activeDot={{ r: 5, fill: 'var(--color-weight)' }}
          type="monotone"
          isAnimationActive={false}
        />
        {/* Trend line — bold, prominent, no dots */}
        <Line
          dataKey="trend"
          stroke="var(--color-trend)"
          strokeWidth={3}
          dot={false}
          activeDot={{ r: 5 }}
          type="monotone"
        />
      </LineChart>
    </ChartContainer>
  );
}
```

### EWMA Calculation
```typescript
// src/lib/moving-average.ts
export interface WeightDataPoint {
  date: string;
  weight: number;
}

export interface WeightChartPoint extends WeightDataPoint {
  trend: number;
}

/**
 * Calculate Exponentially Weighted Moving Average (EWMA).
 *
 * Alpha = 0.1 corresponds roughly to a 19-day simple moving average.
 * Lower alpha = smoother (less reactive to daily noise).
 * Higher alpha = more reactive (tracks changes faster).
 */
export function calculateEWMA(
  data: WeightDataPoint[],
  alpha: number = 0.1
): WeightChartPoint[] {
  if (data.length === 0) return [];

  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));

  // Initialize with average of first 3 points (or fewer) to reduce initial bias
  const initCount = Math.min(3, sorted.length);
  let smoothed = sorted.slice(0, initCount).reduce((s, p) => s + p.weight, 0) / initCount;

  return sorted.map((point) => {
    smoothed = alpha * point.weight + (1 - alpha) * smoothed;
    return {
      date: point.date,
      weight: point.weight,
      trend: Math.round(smoothed * 10) / 10, // Round to 1 decimal
    };
  });
}
```

### Custom Numeric Keypad
```typescript
// src/components/tracking/weight-keypad.tsx — structure reference
interface WeightKeypadProps {
  initialWeight?: number;   // Pre-fill with last logged weight
  unit: 'lbs' | 'kg';
  onLog: (weight: number) => void;
  onSkip: () => void;
}

// State management approach:
// - Store display value as string (e.g., "185.4")
// - On keypress: validate and append to string
// - On submit: parseFloat and validate range
// - Increment/decrement buttons: parse current value, add/subtract 0.1, format back to string

// Keypad layout (3x4 grid + control row):
// ┌─────────────────────────┐
// │   [-0.1]  185.4 lbs  [+0.1]   │  ← Value display + increment
// ├─────────────────────────┤
// │    [1]    [2]    [3]          │
// │    [4]    [5]    [6]          │
// │    [7]    [8]    [9]          │
// │    [.]    [0]    [⌫]          │
// ├─────────────────────────┤
// │  [Skip]          [Log Weight] │  ← Action buttons
// └─────────────────────────┘
```

### Fluctuation Detection
```typescript
// src/lib/weight-utils.ts
const FLUCTUATION_THRESHOLD_LBS = 2.0;
const FLUCTUATION_THRESHOLD_KG = 0.9;

export function detectFluctuation(
  todayWeight: number,
  yesterdayWeight: number | null,
  unit: 'lbs' | 'kg'
): boolean {
  if (yesterdayWeight === null) return false;
  const delta = Math.abs(todayWeight - yesterdayWeight);
  const threshold = unit === 'lbs' ? FLUCTUATION_THRESHOLD_LBS : FLUCTUATION_THRESHOLD_KG;
  return delta >= threshold;
}
```

### Settings: Weight Unit Preference
```typescript
// src/hooks/useWeightUnit.ts
import { useState, useEffect, useCallback } from 'react';
import { getItem, setItem, StorageKeys } from '@/lib/storage';

export type WeightUnit = 'lbs' | 'kg';

export function useWeightUnit() {
  const [unit, setUnitState] = useState<WeightUnit>('lbs');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    getItem(StorageKeys.PREFERRED_UNIT).then((val) => {
      if (val === 'kg' || val === 'lbs') setUnitState(val);
      setIsLoaded(true);
    });
  }, []);

  const setUnit = useCallback(async (newUnit: WeightUnit) => {
    setUnitState(newUnit);
    await setItem(StorageKeys.PREFERRED_UNIT, newUnit);
  }, []);

  return { unit, setUnit, isLoaded };
}
```

Note: `StorageKeys.PREFERRED_UNIT` already exists in the codebase (`src/lib/storage.ts`).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Recharts v2 with react-smooth | Recharts v3.7.0 with built-in animations | 2025 | No more react-smooth dependency; better perf |
| recharts-scale separate package | Scale utilities built into recharts | v3.0 | One fewer dependency |
| Simple Moving Average (SMA) | EWMA for weight tracking apps | Industry standard | Better responsiveness to real changes while filtering noise |
| shadcn/ui chart with Recharts v2 | shadcn/ui chart v3 support (PR #8486, WIP) | In progress | Must manually adapt chart.tsx for now |

**Deprecated/outdated:**
- `react-smooth`: Removed in Recharts v3 — animations are now internal
- `recharts-scale`: Removed in Recharts v3 — `getNiceTickValues` exported from main package
- `react-is` dependency in Recharts: Being removed (planned for Recharts v4)

## Open Questions

1. **WeightLog schema: add `unit` field?**
   - What we know: Current schema stores weight as a plain number with no unit metadata. The `PREFERRED_UNIT` key exists in StorageKeys but is only a display preference.
   - What's unclear: If a user switches units mid-use, should old data be converted or displayed in its original unit?
   - Recommendation: Add a `unit: 'lbs' | 'kg'` field to each WeightLog record. This requires a Dexie schema version migration (version 2). Convert to display unit on render. This is a small schema change but prevents data ambiguity.

2. **shadcn/ui chart.tsx for Recharts v3**
   - What we know: PR #8486 exists but is not yet merged. The component is straightforward — ChartContainer, ChartTooltip, ChartConfig type. The Recharts v3 migration guide shows minimal API changes.
   - What's unclear: Exact timing of merge; whether the community workaround (noxify gist) is production-ready.
   - Recommendation: Write a minimal chart.tsx directly using Recharts v3 API. The component is ~150 lines and the shadcn/ui pattern is well documented. When the official PR merges, swap to the official version.

3. **"All" range performance with large datasets**
   - What we know: The "All" time range could load hundreds of data points from IndexedDB. Recharts SVG rendering may slow down with 1000+ points.
   - What's unclear: Practical performance threshold on mobile devices.
   - Recommendation: For "All" range, if data exceeds 365 points, downsample to weekly averages. For 7d/30d/90d, render all points directly.

## Sources

### Primary (HIGH confidence)
- Recharts v3.7.0 npm registry — verified latest version, React 19 compatibility
- Recharts GitHub releases — v3 migration guide, removed dependencies (react-smooth, recharts-scale)
- shadcn/ui chart documentation (ui.shadcn.com/docs/components/chart) — composition pattern, ChartContainer/ChartTooltip API
- shadcn/ui GitHub PR #8486 — Recharts v3 support status (open, not merged)
- Existing codebase analysis — WeightLog schema, db operations, hooks, storage utilities all verified in source

### Secondary (MEDIUM confidence)
- Bundlephobia / npm stats — Recharts bundle size ~40KB gzipped, 7M+ weekly downloads
- Recharts GitHub Issue #4558 — React 19 compatibility confirmed, may need react-is override
- Moving average mathematical properties — EWMA alpha=0.1 approximates 19-day SMA (verified across multiple sources)
- CSS variable approach for Recharts dark mode — documented by Reshaped (reshaped.so) and Tremor

### Tertiary (LOW confidence)
- react-numpad npm package — last updated years ago, not recommended for production use
- moving-averages npm package — 5 years unmaintained, prefer hand-rolling EWMA

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Recharts v3.7.0 verified on npm, React 19 compatible, well-documented API
- Architecture: HIGH — Existing codebase patterns (drawer, hooks, storage, schema) provide clear integration points
- Pitfalls: HIGH — Chart height, EWMA bias, unit mismatch, keypad edge cases all documented from real-world experience
- Code examples: MEDIUM — Examples follow documented Recharts v3 API patterns but have not been run in this specific project

**Research date:** 2026-02-05
**Valid until:** 2026-03-07 (30 days — Recharts ecosystem is stable)
