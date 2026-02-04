# Phase 2: Core Tracking Loop - Context

**Gathered:** 2026-02-04
**Status:** Ready for planning

<domain>
## Phase Boundary

User can log handfuls and hunger levels throughout the day with a quick-add interface and see streak progress. This phase delivers the core tracking loop: adding entries, viewing today's total with zone indicator, and maintaining streaks. Weight tracking is Phase 3. Insights/reflections are Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Quick-add interaction
- Entry point: Bottom navigation bar "Add" item (not floating button)
- Add flow: Bottom sheet slides up, dashboard visible behind
- After selecting type: Hunger slider appears, tap hunger level to auto-save
- Multi-log: Sheet stays open for rapid logging, user swipes down to close
- Full flow: Tap Add → Select type → Tap hunger → Logged (sheet stays open)

### Handful type selection
- Layout: Three large buttons in a horizontal row
- Colors: Color-coded per type (green for F&V, earthy for C&P, warm/orange for T&C)
- Point display: Don't show points on buttons — just type names
- Icons: Abstract shapes or colors only, no food emoji/illustrations

### Today's dashboard
- Total display: Large number as hero element (e.g., "7")
- Zone indicator: Text label below number, neutral/informational tone ("Under 6" / "6-8" / "Over 10")
- Type breakdown: Not shown on dashboard — just the total
- Hunger: Shown in timeline/history only, not on main dashboard
- Date display: Show prominently at top ("Today, Feb 4")
- Day navigation: Arrow buttons (< >) flanking the date
- Entry log: Not on dashboard — navigate to history to see entries

### Streak system
- Placement: Persistent badge in header/nav area, always visible
- Grace period: 1 day — miss one day keeps streak, miss 2+ breaks it
- Streak criteria: Log weight AND log 3+ handfuls to count as a streak day
- Visual: Fire emoji or similar, with day count

### History & editing
- Navigation: Arrow buttons on date to move between days
- Edit mechanism: Claude's discretion (tap, swipe, or long-press)
- Backfill: Today only — cannot add entries to past days

### Claude's Discretion
- Empty state treatment for 0 handfuls
- Exact edit/delete interaction pattern
- Bottom nav structure and other tabs
- Hunger level scale and input design
- Animation and transition details
- Color shade specifics within the earthy palette

</decisions>

<specifics>
## Specific Ideas

- "Streak = any logging" from project philosophy evolved to: streak requires BOTH weight logged AND 3+ handfuls
- Non-judgmental zone labels: "Under 6" / "6-8" / "Over 10" — just the facts
- Abstract shapes over food imagery keeps it clean and non-triggering
- Bottom sheet for add flow keeps context (dashboard visible) while focusing on action

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-core-tracking-loop*
*Context gathered: 2026-02-04*
