# Architecture Research

**Domain:** Mobile-first food/health tracking web app
**Researched:** 2026-02-04
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    UI LAYER (React Components)               │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │ Tracker │  │ Weight  │  │ Stats/  │  │ Weekly  │        │
│  │  View   │  │  View   │  │ Trends  │  │Reflect. │        │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘        │
│       │            │            │            │              │
├───────┴────────────┴────────────┴────────────┴──────────────┤
│                   STATE MANAGEMENT LAYER                     │
│              (React Context/Custom Hooks)                    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  App State (current day, UI state, navigation)       │    │
│  └───────────────────────┬─────────────────────────────┘    │
│                          │                                   │
├──────────────────────────┴───────────────────────────────────┤
│                    DATA ACCESS LAYER                         │
│              (Storage Services + Hooks)                      │
│  ┌─────────────────────────────────────────────────────┐    │
│  │    Storage Abstraction (read/write/query)            │    │
│  └───────────────────────┬─────────────────────────────┘    │
│                          │                                   │
├──────────────────────────┴───────────────────────────────────┤
│                    PERSISTENCE LAYER                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │IndexedDB │  │localStorage│ │  Export  │                   │
│  │ (primary)│  │  (backup)  │ │  (JSON)  │                   │
│  └──────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| UI Components | Presentational logic, user interactions, display | React function components with hooks |
| State Management | Global app state, derived calculations | React Context API + custom hooks |
| Storage Services | CRUD operations, data queries, persistence | Service layer with IndexedDB + localStorage fallback |
| Data Models | Type definitions, validation, business logic | TypeScript interfaces + utility functions |
| Chart/Viz | Data visualization for weight trends | Recharts or MUI Charts wrapped in memoized components |

## Recommended Project Structure

```
src/
├── components/           # React UI components
│   ├── tracker/          # Food tracking interface
│   │   ├── HandfulEntry.tsx
│   │   ├── HungerSlider.tsx
│   │   └── DailyLog.tsx
│   ├── weight/           # Weight logging
│   │   ├── WeightEntry.tsx
│   │   └── WeightChart.tsx
│   ├── stats/            # Statistics and trends
│   │   ├── DailyStats.tsx
│   │   ├── StreakDisplay.tsx
│   │   └── TrendChart.tsx
│   ├── reflection/       # Weekly reflection
│   │   ├── ReflectionForm.tsx
│   │   └── WeeklySummary.tsx
│   └── shared/           # Reusable components
│       ├── Button.tsx
│       ├── Card.tsx
│       └── Layout.tsx
├── hooks/                # Custom React hooks
│   ├── useHandfuls.ts    # Handful tracking logic
│   ├── useWeight.ts      # Weight tracking logic
│   ├── useStats.ts       # Statistics calculations
│   └── useStorage.ts     # Storage abstraction
├── services/             # Data access layer
│   ├── storage.ts        # IndexedDB operations
│   ├── export.ts         # Export/import functionality
│   └── migration.ts      # Data migration utilities
├── context/              # React Context providers
│   ├── AppContext.tsx    # Global app state
│   └── ThemeContext.tsx  # Theme/styling state
├── types/                # TypeScript definitions
│   ├── models.ts         # Data models (HandfulEntry, WeightLog, etc.)
│   └── index.ts          # Type exports
├── utils/                # Utility functions
│   ├── calculations.ts   # Stats calculations
│   ├── date.ts           # Date formatting/manipulation
│   └── validation.ts     # Input validation
└── App.tsx               # Root component
```

### Structure Rationale

- **components/**: Organized by feature rather than component type. Each feature folder contains related components that work together, making it easy to locate and modify feature-specific code.
- **hooks/**: Custom hooks encapsulate stateful logic and data operations, promoting reusability and separating concerns from UI components.
- **services/**: Pure JavaScript modules for data persistence, making it easy to swap storage implementations without touching component code.
- **context/**: Global state lives here, minimizing prop drilling while keeping state management simple and avoiding heavier libraries like Redux.
- **types/**: Centralized type definitions ensure consistency across the app and make refactoring safer.

## Architectural Patterns

### Pattern 1: Container/Presentational Separation

**What:** Separate components that manage state/logic (containers) from components that render UI (presentational).

**When to use:** For complex features where business logic can be reused or tested independently from UI.

**Trade-offs:**
- PROS: Clean separation of concerns, easier testing, reusable presentational components
- CONS: More files to maintain, can be overkill for simple features

**Example:**
```typescript
// Container: Handles data and logic
export function DailyLogContainer() {
  const { entries, addEntry } = useHandfuls();
  const { streak } = useStats();

  return (
    <DailyLogView
      entries={entries}
      streak={streak}
      onAddEntry={addEntry}
    />
  );
}

// Presentational: Pure UI rendering
export function DailyLogView({ entries, streak, onAddEntry }) {
  return (
    <Card>
      <StreakDisplay count={streak} />
      <EntriesList entries={entries} />
      <AddButton onClick={onAddEntry} />
    </Card>
  );
}
```

### Pattern 2: Custom Hooks for Data Operations

**What:** Encapsulate all data operations (read, write, query) inside custom hooks that manage both the storage calls and local state.

**When to use:** For any feature that needs to persist data. This pattern is essential for maintaining a clean separation between UI and data layers.

**Trade-offs:**
- PROS: Single source of truth, automatic state updates, easy to test
- CONS: Requires understanding of React hooks lifecycle

**Example:**
```typescript
// Custom hook manages both storage and state
export function useHandfuls(date: Date) {
  const [entries, setEntries] = useState<HandfulEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const storage = useStorage();

  useEffect(() => {
    storage.getHandfuls(date).then(setEntries).finally(() => setLoading(false));
  }, [date]);

  const addEntry = async (type: 'normal' | 'junk' | 'healthy') => {
    const entry = { type, timestamp: new Date() };
    await storage.saveHandful(entry);
    setEntries(prev => [...prev, entry]);
  };

  return { entries, loading, addEntry };
}
```

### Pattern 3: Storage Abstraction Layer

**What:** Create a service layer that abstracts IndexedDB operations behind a simple interface, with localStorage as fallback.

**When to use:** Always, for any app that needs persistent storage. This pattern prevents vendor lock-in and makes testing easier.

**Trade-offs:**
- PROS: Easy to swap implementations, testable, handles async complexity
- CONS: Adds indirection, requires careful error handling

**Example:**
```typescript
// Abstract interface
interface StorageService {
  getHandfuls(date: Date): Promise<HandfulEntry[]>;
  saveHandful(entry: HandfulEntry): Promise<void>;
  // ... other methods
}

// IndexedDB implementation
class IndexedDBStorage implements StorageService {
  async getHandfuls(date: Date) {
    const db = await this.openDB();
    const tx = db.transaction('handfuls', 'readonly');
    return tx.objectStore('handfuls').index('date').getAll(date);
  }
  // ... implementation
}

// localStorage fallback
class LocalStorageStorage implements StorageService {
  async getHandfuls(date: Date) {
    const key = `handfuls_${date.toISOString().split('T')[0]}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }
  // ... implementation
}

// Factory selects best available
export function createStorage(): StorageService {
  if (window.indexedDB) {
    return new IndexedDBStorage();
  }
  return new LocalStorageStorage();
}
```

### Pattern 4: Memoized Chart Components

**What:** Wrap expensive chart/visualization components in React.memo to prevent unnecessary re-renders.

**When to use:** For any data visualization or chart component that receives data but doesn't need to update on every parent render.

**Trade-offs:**
- PROS: Significant performance improvement for complex visualizations
- CONS: Must ensure props are properly compared (use stable references)

**Example:**
```typescript
// Memoized chart prevents re-render when parent updates but data hasn't changed
export const WeightChart = React.memo(({ data, range }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="weight" stroke="#8884d8" />
        <XAxis dataKey="date" />
        <YAxis />
      </LineChart>
    </ResponsiveContainer>
  );
}, (prevProps, nextProps) => {
  // Custom comparison: only re-render if data actually changed
  return prevProps.data.length === nextProps.data.length &&
         prevProps.range === nextProps.range;
});
```

### Pattern 5: Local-First Architecture with Optimistic Updates

**What:** Treat local storage as authoritative. Update UI immediately (optimistic) and persist in background. No sync or backend required.

**When to use:** For apps that work offline-first or don't need multi-device sync (like this app's initial version).

**Trade-offs:**
- PROS: Instant UI feedback, works offline, simpler architecture (no backend)
- CONS: No multi-device sync, harder to add collaboration features later

**Example:**
```typescript
export function useHandfuls(date: Date) {
  const [entries, setEntries] = useState<HandfulEntry[]>([]);

  const addEntry = async (type: HandfulType) => {
    const entry = { id: crypto.randomUUID(), type, timestamp: new Date() };

    // 1. Update UI immediately (optimistic)
    setEntries(prev => [...prev, entry]);

    // 2. Persist in background
    try {
      await storage.saveHandful(entry);
    } catch (error) {
      // 3. Rollback on failure
      setEntries(prev => prev.filter(e => e.id !== entry.id));
      showError('Failed to save entry');
    }
  };

  return { entries, addEntry };
}
```

## Data Flow

### Request Flow

```
[User Action: Add Handful]
    ↓
[Component] → calls hook method → useHandfuls.addEntry()
    ↓                                       ↓
[Optimistic Update]              [Storage Service]
    ↓                                       ↓
[UI Re-renders]                  [IndexedDB Write]
    ↓                                       ↓
[User sees entry]               [Persisted to disk]
```

### State Management

```
[IndexedDB/localStorage]
    ↓ (initial load)
[Storage Service] → reads data → [Custom Hook] → manages state → [React State]
    ↑                                                                  ↓
[persists] ←────────────────── [Hook methods] ←───────────── [Component]
                                                                      ↓
                                                              [Renders UI]
```

### Key Data Flows

1. **Initial Load Flow:** App loads → Storage service reads from IndexedDB → Hook populates state → Components render with data
2. **User Input Flow:** User adds entry → Hook updates state optimistically → UI updates immediately → Storage service persists in background
3. **Date Navigation Flow:** User changes date → Hook queries storage for new date → State updates → Components re-render with filtered data
4. **Export Flow:** User triggers export → Service queries all data → Transforms to JSON → Browser downloads file

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k entries | IndexedDB with simple queries is sufficient. Single database with all data types. |
| 1k-10k entries | Add indexes on date fields. Consider separating entries by month in storage. Implement pagination for stats views. |
| 10k+ entries | Implement data archiving (move old entries to separate store). Add background worker for calculations. Consider virtualized lists for long entry displays. |

### Scaling Priorities

1. **First bottleneck (likely around 5k entries):** Querying all data for stats becomes slow
   - **Fix:** Add compound indexes on (date + type) in IndexedDB
   - **Fix:** Cache calculated stats and invalidate on new entries
   - **Fix:** Pre-aggregate stats by week/month instead of calculating from raw entries

2. **Second bottleneck (likely around 20k entries):** Initial load time increases
   - **Fix:** Lazy load historical data (only load current week/month on startup)
   - **Fix:** Implement virtual scrolling for long lists
   - **Fix:** Move heavy calculations to Web Worker to prevent UI blocking

## Anti-Patterns

### Anti-Pattern 1: Defining Components Inside Components

**What people do:** Define child components inside parent component functions.

```typescript
// WRONG: Child component redefined on every render
function ParentComponent() {
  const ChildComponent = () => <div>Child</div>;
  return <ChildComponent />;
}
```

**Why it's wrong:** Every time the parent renders, React creates a new component definition with a new memory address. This breaks React's reconciliation, causing unnecessary re-mounts and losing component state.

**Do this instead:**
```typescript
// CORRECT: Child component defined once at module level
const ChildComponent = () => <div>Child</div>;

function ParentComponent() {
  return <ChildComponent />;
}
```

### Anti-Pattern 2: Prop Drilling Through Many Layers

**What people do:** Pass data from top-level component through 4-5 intermediate components just to reach the one that needs it.

```typescript
// WRONG: Drilling streak through many components that don't use it
<App streak={streak}>
  <Layout streak={streak}>
    <DailyView streak={streak}>
      <StatsCard streak={streak}>
        <StreakDisplay streak={streak} /> {/* Only this actually uses it */}
```

**Why it's wrong:** Creates tight coupling, makes refactoring difficult, and every intermediate component must update when prop signature changes.

**Do this instead:**
```typescript
// CORRECT: Use Context for widely-used data
const StatsContext = createContext();

function App() {
  const stats = useStats();
  return (
    <StatsContext.Provider value={stats}>
      <Layout>
        <DailyView>
          <StatsCard>
            <StreakDisplay /> {/* Reads from context directly */}
```

### Anti-Pattern 3: Data Transformation in Components

**What people do:** Fetch raw data in useEffect, transform it in the component, then render.

```typescript
// WRONG: Mixing data fetching, transformation, and rendering
function StatsView() {
  const [entries, setEntries] = useState([]);
  const [dailyTotals, setDailyTotals] = useState([]);

  useEffect(() => {
    storage.getHandfuls().then(setEntries);
  }, []);

  useEffect(() => {
    // Complex transformation logic in component
    const totals = entries.reduce((acc, entry) => {
      const day = entry.date.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + entry.value;
      return acc;
    }, {});
    setDailyTotals(Object.entries(totals));
  }, [entries]);

  return <Chart data={dailyTotals} />;
}
```

**Why it's wrong:** Component has multiple responsibilities (fetching, transforming, rendering). Logic can't be reused or tested independently.

**Do this instead:**
```typescript
// CORRECT: Transformation logic in custom hook
function useStats() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    storage.getHandfuls().then(setEntries);
  }, []);

  // Memoized calculation
  const dailyTotals = useMemo(() =>
    calculateDailyTotals(entries),
    [entries]
  );

  return { entries, dailyTotals };
}

// Pure function, easily testable
function calculateDailyTotals(entries) {
  return entries.reduce((acc, entry) => {
    const day = entry.date.toISOString().split('T')[0];
    acc[day] = (acc[day] || 0) + entry.value;
    return acc;
  }, {});
}

// Component just renders
function StatsView() {
  const { dailyTotals } = useStats();
  return <Chart data={dailyTotals} />;
}
```

### Anti-Pattern 4: Storing Everything in One Large State Object

**What people do:** Create one massive state object in IndexedDB and read/write the entire thing on every operation.

```typescript
// WRONG: One giant state object
const appState = {
  handfuls: [...], // 1000 entries
  weights: [...],  // 500 entries
  reflections: [...], // 50 entries
  settings: {...}
};
await storage.save('appState', appState); // Writes 10KB on every change
```

**Why it's wrong:** Writing the entire state tree on every change is slow and inefficient. IndexedDB can handle large objects, but you shouldn't abuse this.

**Do this instead:**
```typescript
// CORRECT: Separate stores for different data types
await storage.saveHandful(entry); // Only writes new entry (~100 bytes)
await storage.saveWeight(weight); // Only writes new weight (~50 bytes)

// Query only what you need
const todayHandfuls = await storage.getHandfuls(today);
```

### Anti-Pattern 5: Missing Error Boundaries

**What people do:** Let errors in one component crash the entire app.

**Why it's wrong:** A single failed chart render shouldn't break the whole tracking interface.

**Do this instead:**
```typescript
// CORRECT: Wrap risky components in error boundaries
<ErrorBoundary fallback={<ChartError />}>
  <WeightChart data={data} />
</ErrorBoundary>
```

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| None initially | Local-first, no external APIs | Export/import as user-initiated file download/upload |
| Future: Cloud sync | Optional backend API | Would require: auth service, sync protocol, conflict resolution |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| UI ↔ State | React Context + Hooks | Context for global state, hooks for feature-specific state |
| State ↔ Storage | Service layer methods | Async functions returning promises, hooks manage the async state |
| Component ↔ Component | Props + Events | Parent passes data down, child calls callbacks up (standard React pattern) |

## Build Order Recommendations

### Phase 1: Foundation
**Build:** Storage service + data models + basic state hooks
**Why first:** Everything depends on data persistence. Get this right before building UI.
**Components needed:** IndexedDB wrapper, TypeScript types, useStorage hook

### Phase 2: Core Tracking UI
**Build:** Handful tracking interface + daily view
**Why second:** Primary user flow. Tests that storage layer works.
**Components needed:** HandfulEntry, DailyLog, useHandfuls hook

### Phase 3: Visualization
**Build:** Weight logging + trend charts
**Why third:** Adds value but independent of tracking. Can iterate separately.
**Components needed:** WeightEntry, WeightChart, useWeight hook

### Phase 4: Stats & Streaks
**Build:** Statistics calculations + streak tracking
**Why fourth:** Requires historical data to be meaningful. Build after tracking works.
**Components needed:** StatsCard, StreakDisplay, useStats hook with calculations

### Phase 5: Reflections
**Build:** Weekly reflection interface + prompts
**Why last:** Builds on stats. Least critical for MVP, can be polished later.
**Components needed:** ReflectionForm, WeeklySummary, useReflections hook

### Dependencies Between Components

```
Storage Service (Phase 1)
    ↓
    ├─→ Handful Tracking (Phase 2)
    │       ↓
    │       └─→ Stats & Streaks (Phase 4)
    │               ↓
    │               └─→ Weekly Reflection (Phase 5)
    │
    └─→ Weight Logging (Phase 3)
            ↓
            └─→ Trend Charts (Phase 3)
```

**Key insight:** Weight logging and charts (Phase 3) are independent of handful tracking (Phase 2), so they could be built in parallel if multiple developers are working. Stats (Phase 4) depends on handful tracking but not on weight, so it can start as soon as Phase 2 is done.

## Sources

### Architecture Patterns
- [Healthcare App Development Trends 2026](https://tateeda.com/blog/healthcare-mobile-apps-trends)
- [Healthcare Mobile App Development Guide 2026](https://orangesoft.co/blog/healthcare-mobile-app-development-guide)
- [Healthcare Web App Development Roadmap](https://www.mindinventory.com/blog/healthcare-web-app/)

### Progressive Web App Structure
- [Progressive Web App Development Trends 2026](https://vocal.media/journal/progressive-web-app-development-trends-and-use-cases-for-2026)
- [PWAs vs Native Apps 2026](https://topflightapps.com/ideas/native-vs-progressive-web-app/)
- [PWA Components and Benefits](https://www.aress.com/blog/read/progressive-web-app-development-benefits-components-and-how-it-works)

### Local-First & Offline Architecture
- [Offline Data for PWAs](https://web.dev/learn/pwa/offline-data)
- [PWA Offline Storage](https://blog.logrocket.com/offline-storage-for-pwas/)
- [Local-First PWA Architecture](https://dev.to/crisiscoresystems/offline-first-without-a-backend-a-local-first-pwa-architecture-you-can-trust-3j15)
- [Offline-First PWA Service Worker Strategies](https://www.magicbell.com/blog/offline-first-pwas-service-worker-caching-strategies)

### React Component Patterns
- [React Stack Patterns 2026](https://www.patterns.dev/react/react-2026/)
- [Essential React Design Patterns 2026](https://trio.dev/essential-react-design-patterns/)
- [React Component Architecture Patterns](https://medium.com/@entekumejeffrey/9-proven-react-component-architecture-patterns-for-scalable-resilient-uis-34d79382f9ba)
- [React Design Patterns and Best Practices 2025](https://www.telerik.com/blogs/react-design-patterns-best-practices)

### State Management & Storage
- [State Management in Vanilla JS 2026 Trends](https://medium.com/@chirag.dave/state-management-in-vanilla-js-2026-trends-f9baed7599de)
- [IndexedDB vs localStorage](https://medium.com/@sriweb/indexeddb-vs-localstorage-when-and-why-to-use-indexeddb-for-data-storage-in-web-applications-93a8a5a39eef)
- [IndexedDB Best Practices for Application State](https://web.dev/articles/indexeddb-best-practices-app-state)
- [Redux Persist Storage Options: LocalStorage to IndexedDB](https://medium.com/@eva.matova6/redux-persist-storage-options-from-localstorage-to-indexeddb-and-beyond-2d36ca3c0dc3)

### Data Visualization
- [React Chart Libraries 2026](https://embeddable.com/blog/react-chart-libraries)
- [Best React Chart Libraries 2026](https://technostacks.com/blog/react-chart-libraries/)
- [Recharts Deep Dive for React Applications](https://react-news.com/mastering-data-visualization-a-deep-dive-into-recharts-for-modern-react-applications)
- [Top React Chart Libraries 2026](https://dev.to/basecampxd/top-7-react-chart-libraries-for-2026-features-use-cases-and-benchmarks-412c)

### Anti-Patterns
- [6 Common React Anti-Patterns](https://itnext.io/6-common-react-anti-patterns-that-are-hurting-your-code-quality-904b9c32e933)
- [6 React Anti-Patterns to Avoid](https://oozou.com/blog/6-react-anti-patterns-to-avoid-206)
- [10 React Anti-Patterns You Should Know](https://yosua-halim.medium.com/10-react-anti-patterns-you-should-know-300256bfb007)
- [Clean Architecture in React](https://alexkondov.com/full-stack-tao-clean-architecture-react/)

---
*Architecture research for: Mobile-first food/health tracking web app*
*Researched: 2026-02-04*
