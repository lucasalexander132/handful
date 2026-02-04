# Project Research Summary

**Project:** Handful Food Tracker
**Domain:** Mobile-first mindful eating tracking PWA
**Researched:** 2026-02-04
**Confidence:** HIGH

## Executive Summary

This is a mobile-first progressive web app for mindful eating using a simplified "handful" tracking method. Unlike calorie-counting apps that create anxiety and 80% dropout rates, this app uses intuitive portion tracking (normal=1 handful, junk=2, healthy=0) to build sustainable awareness without obsessive measurement. The recommended approach is a local-first architecture using React 19 + TypeScript + Vite 7, with IndexedDB for reliable data persistence and Zustand for state management. The app should work fully offline as a PWA since users log meals throughout the day in varying network conditions.

The critical technical foundation is IndexedDB-based persistence from day one. localStorage causes catastrophic data loss on iOS Safari (7-day cap, deletion when backgrounded), making it unacceptable for health data. The architecture follows established React patterns with custom hooks for data operations, container/presentational separation, and a storage abstraction layer. Performance must be architected for scale from the start — users will accumulate 500+ entries within months, and retrofitting pagination/indexing is complex.

Key behavioral psychology risks include: (1) rigid streak counters causing abandonment when users miss a day, requiring grace periods and "total days logged" metrics, (2) raw daily weight displays discouraging users due to normal 1-5lb fluctuations, requiring moving averages and trend smoothing, and (3) logging friction from over-designed interfaces causing dropout, requiring 3-tap maximum flows optimized for one-handed mobile use. These must be addressed in initial design, not patched later, as they determine whether tracking builds healthy awareness or creates unhealthy obsession.

## Key Findings

### Recommended Stack

React 19 + TypeScript 5.8 + Vite 7 provides the modern foundation with excellent PWA support via vite-plugin-pwa. Zustand handles state management with built-in localStorage persistence middleware (for UI preferences, not data). Dexie.js wraps IndexedDB with a React-hooks API (useLiveQuery) for reactive database queries. Recharts provides composable SVG charts for weight trends. Tailwind CSS enables mobile-first styling with zero runtime overhead.

**Core technologies:**
- **React 19.2.x**: UI framework — Current stable with Actions API for async operations, excellent TypeScript support, proven component model for mobile PWA
- **Vite 7.3.x**: Build tool — Lightning-fast HMR, excellent PWA plugin ecosystem, near-instant startup critical for developer experience
- **Dexie.js 4.x**: IndexedDB wrapper — Promise-based API with React hooks (useLiveQuery), handles schema migrations, essential for avoiding raw IndexedDB complexity
- **IndexedDB + localStorage**: Data persistence — IndexedDB for all tracking data (food logs, weight, reflections), localStorage only for UI preferences via Zustand persist middleware
- **vite-plugin-pwa 0.17+**: PWA capabilities — Zero-config service worker generation, offline support, manifest creation, autoUpdate mode for seamless updates
- **Zustand 5.x**: State management — Lightweight hooks-based API, built-in persistence, no Provider boilerplate, replacing Redux in 2025 for simpler apps
- **Recharts 2.x**: Charts — Composable React components for weight trend visualization, better React integration than Chart.js
- **Tailwind CSS 4.x**: Styling — Mobile-first by design, tree-shakable, minimal runtime, optimal for performance-critical mobile PWA

**Critical constraint:** Must use IndexedDB (not localStorage) for primary data storage. localStorage causes data loss on iOS Safari (7-day cap, deletion when backgrounded, disabled with "Block all cookies"). IndexedDB handles ~50% of disk vs 5MB limit, works in service workers, and provides proper async operations.

### Expected Features

The core value proposition is simplified handful tracking with behavioral awareness, not calorie obsession. Users expect daily logging to be frictionless (3 taps maximum), visual progress tracking via charts, and streak gamification. The differentiators are the handful methodology itself and qualitative tracking (hunger levels, weekly reflections) that build awareness rather than just collecting data.

**Must have (table stakes):**
- Daily logging interface (mobile-first, one-handed operation)
- Handful tracking system (normal=1, junk=2, healthy=0)
- Daily summary view (at-a-glance today's handfuls)
- Streak counter (drives 2.3x engagement after 7 days)
- Date navigation (view/edit past days)
- Weight logging (daily entry)
- Weight trend graph (visual progress over time)
- Local storage persistence (reliable data saving)
- Simple onboarding (explain handful concept)

**Should have (competitive advantage):**
- Hunger level tracking 1-10 (understand "why" not just "what")
- Weekly reflection prompts (drive self-awareness and behavior change)
- Local-first with export (privacy-focused, appeals to 68% preferring data control)
- No account required (reduces friction, respects privacy)
- Warm non-clinical design (earth tones, rounded cards, approachable vs medical aesthetic)
- Junk food penalty system (2x handfuls gamifies healthy choices)
- Healthy food reward (0 handfuls encourages vegetables)

**Defer (v2+):**
- Notes/journal fields (text input adds mobile friction, wait for demand)
- Photo attachments (optional visual diary without AI complexity)
- Reminders/notifications (requires permissions, can be annoying)
- Dark mode (nice-to-have, not essential)
- Import from other apps (edge case)

**Anti-features (explicitly avoid):**
- Calorie counting (contradicts mindful eating philosophy, creates anxiety)
- Macro tracking (adds complexity, scope creep for bodybuilding not mindfulness)
- Extensive food database (maintenance burden, analysis paralysis)
- Barcode scanner (reinforces packaged foods, complex implementation)
- Social features (privacy concerns, comparison anxiety)
- AI meal recognition (accuracy issues, requires cloud, over-engineered)

### Architecture Approach

The architecture follows a local-first progressive web app pattern with three layers: UI (React components), state management (Context + custom hooks), and persistence (IndexedDB via Dexie with localStorage fallback for preferences). The storage abstraction layer isolates data operations from components, enabling optimistic updates where UI responds immediately while persistence happens asynchronously in the background.

**Major components:**
1. **Storage Service Layer** — Abstracts IndexedDB operations behind clean interface, handles async complexity, provides fallback to localStorage for preferences, enables future sync capabilities
2. **Custom Hooks for Data Operations** — useHandfuls, useWeight, useStats encapsulate CRUD operations and local state management, provide single source of truth, automatic UI updates on data changes
3. **Container/Presentational Components** — Containers manage data/logic (useHandfuls, useStats), presentational components render pure UI, separation enables reusability and testing
4. **Memoized Chart Components** — Wrap Recharts in React.memo to prevent expensive re-renders, critical for maintaining 60fps on weight trend visualization with hundreds of data points
5. **Optimistic Update Pattern** — Update UI immediately on user action, persist in background, rollback on failure, provides instant feedback essential for mobile UX

**Project structure:**
```
src/
├── components/       # Feature-organized (tracker/, weight/, stats/, reflection/)
├── hooks/            # Custom hooks (useHandfuls, useWeight, useStats, useStorage)
├── services/         # Data access (storage.ts, export.ts, migration.ts)
├── context/          # React Context (AppContext, ThemeContext)
├── types/            # TypeScript definitions (models, index)
└── utils/            # Pure functions (calculations, date, validation)
```

**Build order:** Phase 1 (Storage + models) → Phase 2 (Handful tracking UI) → Phase 3 (Weight + charts) → Phase 4 (Stats/streaks) → Phase 5 (Reflections). Weight tracking (Phase 3) is independent of handful tracking (Phase 2) and could be parallelized.

### Critical Pitfalls

The research identified 10 critical pitfalls with detailed prevention strategies. The top 5 that must be addressed in initial architecture:

1. **localStorage Data Loss on iOS** — iOS Safari deletes localStorage after 7 days, when killed from background, or with "Block cookies" setting. Users lose all tracking data. **Prevention:** Use IndexedDB for all data from day one, implement backup detection, show warnings for privacy settings. Must fix in Phase 1 — migrating storage later causes data migration complexity.

2. **Streak Counter Causing Abandonment** — One missed day resets streak to zero, users feel they've failed, abandon app despite weeks of progress. Research shows rigid "never break chain" creates all-or-nothing thinking. **Prevention:** Track "total days logged" alongside streaks, implement grace periods or "streak freeze," show weekly patterns not just daily, display encouraging messages on misses. Must design in Phase 2 — redesigning streak psychology after launch can't recover lost users.

3. **Daily Weight Fluctuation Discouragement** — Normal 1-5lb daily fluctuations (water, digestion, hormones) discourage users who see increases despite healthy behavior. **Prevention:** Display 7-day moving averages prominently, show trend lines smoothing fluctuations, add educational context about normal variations, consider hiding raw daily weights. Must implement in Phase 3 — raw weight-only displays are psychologically harmful.

4. **Tracking Friction Causing Dropout** — 80% calorie tracker dropout is due to "too time-consuming." Every extra tap multiplies 3+ times daily. **Prevention:** Design 3-tap maximum logging (open → log handful → done), default to "now" and "normal," big touch targets for thumbs, no confirmation screens, save immediately. Must optimize in Phase 1 — redesigning core flows later requires retraining users.

5. **Mobile-First Compromised by Desktop Thinking** — Despite claiming mobile-first, apps work poorly one-handed on phones. Buttons too small (need 44px minimum touch targets), important actions require two hands, thumb reach zones ignored. **Prevention:** Test on actual phones not DevTools, design for bottom 2/3 screen (thumb zones), place primary actions at bottom, ensure one-handed operation. Must verify in Phase 1 — retrofitting desktop-first designs for true mobile requires complete UI rebuild.

**Additional critical pitfalls:**
- **No Data Export** = user hostage feeling, resistance to full commitment (Phase 2)
- **Behavioral Psychology Mismatch** = tracking becomes goal not behavior change (Phase 4)
- **PWA Assumptions** = doesn't work offline despite "mobile-first" claim (Phase 1)
- **Performance Degradation** = app slows after months of data accumulation (Phase 3)
- **Accessibility Overlooked** = unusable for 15-20% of users (Phase 1)

## Implications for Roadmap

Based on research, suggested phase structure prioritizes technical foundation, then core tracking loop, then enhanced features that build on established patterns.

### Phase 1: Core Foundation & Infrastructure
**Rationale:** Everything depends on reliable data persistence and mobile-optimized UI patterns. Getting storage wrong causes catastrophic data loss (Pitfall #1). Mobile UI patterns must be correct from start (Pitfall #5). Offline-first architecture requires foundational service worker setup (Pitfall #8).

**Delivers:**
- IndexedDB-based storage service with Dexie.js wrapper
- React 19 + Vite 7 + TypeScript project setup with PWA configuration
- Mobile-first UI foundation (44px touch targets, thumb zones, one-handed operation)
- Service worker with offline capabilities via vite-plugin-pwa
- Core data models and TypeScript interfaces
- Basic routing structure with React Router 7
- Tailwind CSS configured for mobile-first design
- Accessibility foundation (ARIA labels, screen reader support, WCAG AA contrast)

**Addresses features:**
- Data persistence (IndexedDB for logs, localStorage for UI preferences only)
- PWA offline functionality
- Mobile-first design system

**Avoids pitfalls:**
- #1: localStorage data loss (use IndexedDB from start)
- #4: Tracking friction (optimize core logging flow before adding features)
- #5: Desktop thinking (mobile patterns baked into foundation)
- #8: PWA assumptions (offline-first architecture from day one)
- #10: Accessibility (semantic HTML, screen reader support in base components)

**Research flag:** Standard patterns, skip research-phase. PWA + React 19 + IndexedDB are well-documented.

### Phase 2: Daily Logging & Streak System
**Rationale:** Primary user value is handful tracking. Must work perfectly before adding weight/stats. Streak psychology must be designed with grace periods from start (Pitfall #2) — rigid streaks cause abandonment and can't be fixed later. Export capability needed early (Pitfall #6) to build user trust.

**Delivers:**
- Handful entry interface (3-tap maximum: open → count → done)
- Daily log view with handful types (normal=1, junk=2, healthy=0)
- Daily summary (today's handful count)
- Date navigation (view/edit past days)
- Streak counter with grace periods and "total days logged"
- Simple onboarding explaining handful concept
- Data export (JSON and CSV formats)
- Optimistic updates with background persistence

**Addresses features:**
- Daily logging interface (core value prop)
- Handful tracking system (differentiator)
- Daily summary view (quick confirmation)
- Streak counter (engagement driver)
- Date navigation (edit history)
- Local-first with export (privacy differentiator)

**Avoids pitfalls:**
- #2: Streak abandonment (implement flexible streaks with grace periods)
- #4: Tracking friction (3-tap max, defaults to "now" and "normal")
- #6: No export (implement early for user trust)

**Uses stack:**
- Dexie.js for food log storage with date indexes
- Zustand persist middleware for UI state (current date, onboarding completion)
- date-fns for date formatting and streak calculations
- lucide-react for icons

**Implements architecture:**
- useHandfuls custom hook (CRUD + streak logic)
- HandfulEntry, DailyLog, StreakDisplay components
- Optimistic update pattern

**Research flag:** Skip research-phase. Standard CRUD + streak counting patterns.

### Phase 3: Weight Tracking & Trend Visualization
**Rationale:** Independent of handful tracking, can build in parallel. Weight psychology requires smoothing from start (Pitfall #3) — raw weights discourage users. Performance considerations emerge here (Pitfall #9) with charting hundreds of data points.

**Delivers:**
- Weight entry interface (daily logging)
- Weight trend chart with Recharts (7-day moving average prominent)
- Trend smoothing algorithm (de-emphasize daily fluctuations)
- Educational context ("Weight fluctuates 2-5lbs daily from water/digestion")
- Chart memoization for performance
- Date range selection for chart
- Empty state handling (0-2 data points)

**Addresses features:**
- Weight logging (table stakes)
- Visual progress tracking (table stakes)
- Warm design (non-clinical aesthetic)

**Avoids pitfalls:**
- #3: Weight fluctuation discouragement (moving averages, trend lines, education)
- #9: Performance degradation (memoize charts, sample data for long ranges, test with 365+ days)

**Uses stack:**
- Recharts for composable weight trend visualization
- Dexie.js for weight entry storage with date indexes
- date-fns for date range calculations
- React.memo for chart optimization

**Implements architecture:**
- useWeight custom hook (CRUD + moving average calculations)
- WeightEntry, WeightChart components
- Memoized chart pattern

**Research flag:** Standard patterns, skip research-phase. Weight tracking and charts are well-documented domain.

### Phase 4: Statistics & Behavioral Insights
**Rationale:** Requires historical data to be meaningful. Builds on existing tracking. Must address behavior change psychology (Pitfall #7) — tracking should reveal patterns, not just record data.

**Delivers:**
- Weekly statistics dashboard
- Hunger level tracking (1-10 scale per log entry)
- Pattern detection (correlate hunger levels with junk food consumption)
- Behavioral insights ("When hunger >7, you ate junk 80% of the time")
- Enhanced streak display (weekly patterns, not just daily)
- Total days logged vs. streak comparison

**Addresses features:**
- Hunger level tracking (differentiator)
- Enhanced streak counter (show weekly patterns)

**Avoids pitfalls:**
- #7: Behavioral psychology mismatch (connect data to insights, reveal patterns)

**Uses stack:**
- Dexie.js compound indexes for efficient queries (date + type + hunger)
- useMemo for expensive calculations
- Pure utility functions for pattern detection

**Implements architecture:**
- useStats custom hook (calculations, pattern detection)
- Pure functions in utils/calculations.ts
- StatsCard, PatternInsight components

**Research flag:** NEEDS RESEARCH. Behavior change psychology and effective insight generation require domain expertise. Likely needs `/gsd:research-phase` during planning for:
- Evidence-based behavior change techniques
- Effective pattern presentation
- CBT principles for food awareness

### Phase 5: Weekly Reflections & Habit Building
**Rationale:** Most advanced feature, builds on all previous phases. Requires thoughtful behavior change design (Pitfall #7). Lower priority than core tracking but high value for retention.

**Delivers:**
- Weekly reflection prompts personalized to user data
- Reflection history view
- Integration with statistics (show data alongside reflection questions)
- Prompts focusing on sensory awareness and behavioral patterns
- Export includes reflections

**Addresses features:**
- Weekly reflection prompts (differentiator for behavior change)

**Avoids pitfalls:**
- #7: Behavioral psychology mismatch (reflections drive behavior change, not just data collection)

**Uses stack:**
- Dexie.js for reflection storage
- date-fns for weekly boundary calculations
- Statistics hooks from Phase 4

**Implements architecture:**
- useReflections custom hook
- ReflectionForm, WeeklySummary components

**Research flag:** NEEDS RESEARCH. Same as Phase 4 — effective reflection prompts require behavior change expertise. May need additional research on:
- Mindful eating intervention techniques
- Effective reflection prompt design
- How to avoid triggering disordered eating patterns

### Phase Ordering Rationale

**Dependencies discovered:**
```
Phase 1 (Foundation)
    ├──> Phase 2 (Handful Tracking) ──> Phase 4 (Stats) ──> Phase 5 (Reflections)
    └──> Phase 3 (Weight Tracking) ──┘
```

- **Phase 1 must come first:** Storage, PWA, mobile UI patterns are foundational. Everything depends on this. Fixing storage architecture later causes data migrations and potential loss.

- **Phase 2 is core value prop:** Users come for handful tracking. Must work perfectly before adding weight/stats. Optimistic update patterns established here reuse in Phase 3.

- **Phase 3 independent of Phase 2:** Weight tracking doesn't depend on handful tracking. Could be built in parallel by different developers. Both feed into Phase 4 stats.

- **Phase 4 requires historical data:** Stats are meaningless without 1-2 weeks of tracking. Pattern detection needs data from Phases 2 and 3.

- **Phase 5 builds on Phase 4:** Reflections use statistics to personalize prompts. Must come last in sequence.

**Grouping based on architecture:**
- Phases 2-3 establish data collection patterns (CRUD hooks, optimistic updates)
- Phase 4 introduces calculation layer (pure functions, memoization)
- Phase 5 combines collection + calculation for behavior change

**Avoids pitfalls via phasing:**
- Phase 1 prevents technical pitfalls (#1, #4, #5, #8, #10) before building features
- Phase 2 addresses engagement pitfalls (#2, #6) in core tracking loop
- Phase 3 tackles psychological pitfall (#3) and performance (#9)
- Phases 4-5 handle behavior change pitfall (#7) after data patterns are established

### Research Flags

**Phases needing deeper research during planning:**

- **Phase 4 (Statistics & Insights):** Behavior change psychology and effective pattern presentation aren't covered by generic React tutorials. Need research on:
  - Evidence-based behavior change techniques (CBT, MI principles)
  - What statistics actually drive eating awareness
  - How to present patterns without judgment
  - Avoiding triggers for users with eating disorder history

- **Phase 5 (Weekly Reflections):** Effective reflection prompt design is specialized domain knowledge. Need research on:
  - Mindful eating intervention techniques
  - Reflection prompts that lead to behavior change
  - How to personalize prompts based on data
  - Red flags that indicate disordered eating patterns

**Phases with standard patterns (skip research-phase):**

- **Phase 1 (Foundation):** React 19 + Vite + PWA + IndexedDB are mainstream 2026 patterns with extensive documentation. Current research (STACK.md) is sufficient.

- **Phase 2 (Handful Tracking):** Standard CRUD operations with optimistic updates. Date navigation, streak counting, and CSV export are well-documented patterns.

- **Phase 3 (Weight Tracking):** Weight logging and chart visualization with moving averages are established patterns. Recharts documentation covers implementation details.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified with official docs (React, Vite, Dexie, Recharts), version compatibility confirmed, PWA patterns well-documented in 2026 |
| Features | MEDIUM | Feature analysis based on competitor review and food tracking app research, but actual user preferences need validation with target users |
| Architecture | HIGH | React patterns and PWA architecture are established in 2026, IndexedDB storage patterns proven, offline-first approaches well-documented |
| Pitfalls | HIGH | Based on academic research (PMC studies on tracker dropouts), domain-specific sources (iOS localStorage issues, habit psychology), and 2026 app failure analysis |

**Overall confidence:** HIGH

The technical stack and architecture recommendations are backed by official documentation and established 2026 patterns. The pitfall analysis draws from academic research on food tracker failure modes and domain-specific technical issues (iOS storage, weight psychology). The main uncertainty is in feature prioritization — competitor analysis suggests these features are table stakes, but actual target user validation would increase confidence from MEDIUM to HIGH.

### Gaps to Address

**Gap 1: Target user validation**
- Research identified features users "expect" based on competitor analysis, but haven't validated with actual target users (people interested in mindful eating vs calorie counting)
- **How to handle:** Conduct user interviews during Phase 2 planning to validate handful concept resonates and identify any missing expected features before building stats/reflection features

**Gap 2: Behavior change effectiveness**
- Research found evidence that calorie trackers fail and mindful eating apps lack systematic frameworks, but specific techniques for effective handful-based tracking aren't documented
- **How to handle:** `/gsd:research-phase` during Phase 4 planning to research CBT and MI techniques for eating awareness, possibly consult with nutritionist or eating disorder specialist

**Gap 3: Accessibility for eating disorder recovery**
- Research identified need to avoid triggering disordered eating, but specific red flags and mitigation strategies for handful tracking need expert validation
- **How to handle:** During Phase 4-5 planning, research eating disorder triggers in tracking apps, potentially consult with NEDA resources or ED recovery specialists, implement content warnings and "simplified mode"

**Gap 4: Performance at very large scale**
- Research identified performance issues around 500-1000 entries, but actual IndexedDB performance with Dexie at 2+ years of data (2000+ entries) needs validation
- **How to handle:** Create performance test suite with 2000+ mock entries during Phase 3, profile on low-end Android devices, implement archiving strategy if needed

**Gap 5: iOS Safari quirks beyond localStorage**
- Research confirmed localStorage issues, but other iOS Safari PWA quirks (viewport, safe areas, installation prompts) may exist
- **How to handle:** Test on actual iOS devices throughout Phase 1, join PWA developer communities for iOS-specific gotchas, allocate buffer for iOS compatibility fixes

## Sources

### Primary (HIGH confidence - verified with official documentation)

**Stack Technologies:**
- [React 19 Official Docs](https://react.dev/versions) — Current stable version with Actions API
- [Vite Official Releases](https://vite.dev/releases) — Vite 7 current version
- [TypeScript 5.8 Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html) — Latest features
- [Dexie.js Documentation](https://dexie.org/) — IndexedDB wrapper with React hooks
- [Vite PWA Plugin](https://vite-pwa-org.netlify.app/) — Official PWA integration
- [Zustand Documentation](https://zustand.docs.pmnd.rs/middlewares/persist) — Persist middleware

**PWA & Offline Storage:**
- [PWA Offline Storage (web.dev)](https://web.dev/learn/pwa/offline-data) — Official Google guide
- [IndexedDB Best Practices (web.dev)](https://web.dev/articles/indexeddb-best-practices-app-state) — Application state patterns

**React Patterns:**
- [React Stack Patterns 2026](https://www.patterns.dev/react/react-2026/) — Current best practices
- [Essential React Design Patterns](https://trio.dev/essential-react-design-patterns/) — Component architecture

### Secondary (MEDIUM confidence - community consensus, multiple sources)

**Food Tracking App Research:**
- [Best Food Tracking Apps Guide 2026](https://wellness.alibaba.com/fitlife/best-myfitnesspal-alternatives-in-2026) — Competitor analysis
- [Top 12 Nutrition Tracking Apps 2026](https://fitia.app/learn/article/top-12-nutrition-tracking-apps-2026/) — Feature comparison
- [Mindful Eating Apps Review](https://www.seattletimes.com/explore/shop-northwest/skip-the-calorie-tracker-and-try-these-5-mindful-eating-apps-instead/) — Mindful vs calorie tracking

**Pitfalls & User Behavior:**
- [People Dislike Calorie Counting Apps (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5332530/) — Academic research on dropout
- [User Perspectives on Diet Apps (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8103297/) — User experience study
- [Barriers to Nutrition Apps (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8409150/) — Usage barriers

**localStorage & iOS Issues:**
- [localStorage Data Deletion on iOS (Apple Forums)](https://developer.apple.com/forums/thread/125627) — iOS Safari behavior
- [Please Stop Using localStorage](https://dev.to/rdegges/please-stop-using-local-storage-1i04) — Technical risks
- [When Not to Use localStorage](https://meenumatharu.medium.com/when-not-to-use-local-storage-risks-examples-and-secure-alternatives-de541fed56d2) — Alternative recommendations

**Habit & Streak Psychology:**
- [Best Habit Tracking Apps 2026](https://successknocks.com/best-habit-tracking-apps-for-2026/) — Gamification patterns
- [Happy Scale Psychology](https://happyscale.com/) — Weight fluctuation smoothing approach
- [Streaks for Gamification](https://www.plotline.so/blog/streaks-for-gamification-in-mobile-apps) — Engagement tactics

**Weight Tracking & Behavioral Psychology:**
- [Comparing Self-Monitoring Strategies (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6416539/) — Weight tracking effectiveness
- [Mindful Eating Mobile Apps Review (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6727629/) — Behavioral approaches
- [Understanding Behavioral Influences (JMIR)](https://formative.jmir.org/2026/1/e79328) — Eating disorder context

### Tertiary (LOW confidence - needs validation during implementation)

**Chart Libraries:**
- [Best React Chart Libraries 2025](https://blog.logrocket.com/best-react-chart-libraries-2025/) — Recharts vs alternatives comparison (LogRocket blog)

**PWA Development:**
- [How to Build PWA with React 2025](https://beadaptify.com/blog/how-to-build-a-progressive-web-app-with-react/) — Comprehensive guide (medium confidence site)
- [PWA Offline Functionality Checklist](https://www.zeepalm.com/blog/pwa-offline-functionality-caching-strategies-checklist) — Caching strategies (medium confidence site)

**Mobile-First Design:**
- [Deadly Mobile App Mistakes 2026](https://iphtechnologies.com/deadly-mobile-app-development-mistakes-2026/) — Common failures (agency blog)
- [Mobile-First Web Design](https://btmarketing.ca/why-mobile-first-web-design-matters/) — Design principles (marketing blog)

---
*Research completed: 2026-02-04*
*Ready for roadmap: yes*
