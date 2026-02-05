# Phase 3: Weight & Visualization - Context

**Gathered:** 2026-02-05
**Status:** Ready for planning

<domain>
## Phase Boundary

User can track daily weight and see trend visualization with smoothing to avoid fluctuation discouragement. Weight input is integrated into the existing add flow. Chart and history live in the History tab. Today screen remains focused on handfuls.

</domain>

<decisions>
## Implementation Decisions

### Weight input experience
- User chooses units (lbs/kg) in settings, one active at a time
- Custom numeric keypad overlay (not native keyboard or scroll picker)
- One decimal place precision (e.g., 185.4 lbs)
- Pre-fill last logged weight with increment/decrement buttons (±0.1), but allow tapping to rewrite the full number
- Weight input lives in the Add sheet: weight on the left, log food on the right
- If weight already logged for today, skip weight section and go straight to hunger level

### Chart & trend display
- Moving average line is the hero — bold and prominent
- Raw daily data points shown as subtle/faded dots behind the trend line
- Default time range: last 30 days
- Segmented tabs for range switching: 7d / 30d / 90d / All
- Tapping a data point shows simple tooltip: date + weight (no trend delta)

### Fluctuation education
- Contextual messages triggered when daily weight jumps >~2 lbs
- Casual and reassuring tone: "Totally normal — water, salt, and timing cause daily swings"
- No first-time onboarding message for weight — only triggered by fluctuations
- Messages are dismissable with a "don't show again" option to permanently opt out
- No persistent info icon or education section — contextual messages only

### Navigation & placement
- Weight input integrated into Add sheet (left side = weight, right side = food logging)
- Weight chart lives at top of History tab, with chronological logs below
- Today screen shows NO weight info — stays focused on handful tracking
- No new bottom nav tab needed

### Claude's Discretion
- Chart library choice and rendering approach
- Exact keypad layout and styling
- Moving average algorithm (7-day weighted, exponential, etc.)
- Fluctuation threshold exact value
- Animation and transitions on chart
- How left/right split in Add sheet is presented (tabs, swipe, side-by-side)

</decisions>

<specifics>
## Specific Ideas

- Add sheet becomes a two-part flow: weight first (if not logged today), then food/hunger
- The "skip weight if already logged" behavior creates a natural daily ritual — weight once, food many times
- Chart should feel clean and non-anxious — the trend line reassures, raw dots are just context

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-weight-visualization*
*Context gathered: 2026-02-05*
