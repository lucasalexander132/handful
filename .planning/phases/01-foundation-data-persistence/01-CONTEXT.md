# Phase 1: Foundation & Data Persistence - Context

**Gathered:** 2026-02-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Mobile-first app foundation with reliable local storage (IndexedDB) that prevents data loss and works offline. Distributed through App Store and Play Store via Capacitor wrapper. Users experience fast loading, persistent data, and native-feeling interactions.

</domain>

<decisions>
## Implementation Decisions

### Tech Stack
- React with shadcn/ui and Tailwind CSS
- Capacitor for App Store / Play Store distribution (web wrapper approach)
- IndexedDB for local data persistence (not localStorage — iOS Safari deletes localStorage)

### First Launch Experience
- Onboarding carousel: 2-3 screens explaining the handful concept
- Skip option: subtle but available (small link, not prominent button)
- After onboarding: empty main screen with friendly "log your first handful" prompt
- Re-accessible: "View tutorial" option in settings for later reference

### Visual Foundation
- Overall feel: warm & friendly — supportive companion vibe, not clinical
- Color palette: earthy/natural tones (greens, warm browns, terracotta)
- Typography: rounded & soft (e.g., Nunito, Quicksand family)
- Dark mode: both light and dark from start, respects system preference with manual toggle

### Claude's Discretion
- Exact color values and palette details
- Specific font selection within rounded/soft category
- Loading states and skeleton designs
- Offline indicator treatment
- Install/update prompt timing and messaging
- Animation and transition choices

</decisions>

<specifics>
## Specific Ideas

- Food/nature connection through earthy colors — not sterile health app aesthetic
- Approachable, not intimidating — this is about awareness, not judgment
- Should feel like a supportive friend, not a drill sergeant

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation-data-persistence*
*Context gathered: 2026-02-04*
