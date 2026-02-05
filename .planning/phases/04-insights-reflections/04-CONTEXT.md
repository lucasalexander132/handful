# Phase 4: Insights & Reflections - Context

**Gathered:** 2026-02-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Behavioral awareness through weekly statistics, pattern insights, and configurable push notifications. Users see aggregated data about their eating patterns and receive reminders to log. Reflections have been explicitly dropped from scope — the focus is on data-driven insights and notification reminders only.

</domain>

<decisions>
## Implementation Decisions

### Weekly summary presentation
- Lives inside the existing History screen (section above daily logs)
- Key stats: average daily handfuls, average hunger level, weight change, streak length — keep it simple
- Neutral informational tone — just the numbers, no commentary or encouragement
- Skip incomplete weeks: only show summary when 4+ days have data

### Pattern insights
- Simple averages by food type (F&V, C&P, T&C breakdown)
- Hunger-food correlation: visual chart showing hunger level vs food type distribution
- Insights folded into the weekly summary section — one unified stats view, not a separate section
- Require 2+ weeks of data before insights appear — avoids misleading early patterns

### Notifications & reminders
- Two daily reminders: morning (weight) and evening (food summary), both with configurable times
- Notification settings live in the existing Settings screen alongside backup/restore
- Prompt during onboarding: "Want daily reminders?" — user chooses upfront, not auto-enabled

### Claude's Discretion
- Notification message copy (fits the app's existing neutral tone)
- Exact chart type for hunger-food correlation (bar, scatter, etc.)
- Weekly summary card layout and spacing
- How to handle the onboarding prompt for notifications (slide, dialog, etc.)

</decisions>

<specifics>
## Specific Ideas

- No reflection prompts — explicitly dropped, not deferred. The app focuses on tracking and data presentation.
- Weekly summary is a stats-only view — numbers speak for themselves without motivational messaging.
- Hunger-food correlation is the one "smart" insight — everything else is straightforward averages.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. Reflections were dropped entirely (not deferred).

</deferred>

---

*Phase: 04-insights-reflections*
*Context gathered: 2026-02-05*
