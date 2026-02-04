# Handful Food Tracker

## What This Is

A mobile-first web app for mindful eating that tracks food intake by "handfuls" rather than calories. Users log hunger levels before eating, track handfuls throughout the day, and weigh in daily. The app emphasizes awareness and consistency over strict goals — showing where you land relative to weight zones without enforcing targets.

## Core Value

Simple, sustainable food awareness without the complexity or pressure of calorie counting. If nothing else works, the handful system (normal=1, junk=2, healthy=0) and the 6/8/10 thresholds must be clear and fast to use.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Log handfuls with three types: normal (1 point), junk (2 points), healthy (0 points)
- [ ] Quick-add buttons for each handful type on main screen
- [ ] Display today's running handful total prominently
- [ ] Show visual indicator of current zone (under 6 = losing, 6-8 = maintaining, over 10 = gaining)
- [ ] Log hunger level on 1-10 scale (1 = starving, 10 = stuffed)
- [ ] Display recent hunger readings on main screen
- [ ] Log daily weight
- [ ] Display weight history as simple line graph
- [ ] Track daily logging streaks (any log counts: food, hunger, or weight)
- [ ] Weekly reflection module with summary stats (avg handfuls, weight change)
- [ ] Weekly reflection prompts: what went well / what you struggled with
- [ ] Export data for backup
- [ ] All data stored locally (no account required)
- [ ] Mobile-first responsive design

### Out of Scope

- Cloud sync / accounts — keeping it simple, local-first
- Calorie tracking — the whole point is handfuls replace this
- Explicit goal modes — thresholds are informational only, no "I'm trying to lose" setting
- Desktop-first design — mobile is primary, desktop just needs to work
- Meal planning or recipes — just tracking, not planning
- Social features — this is personal

## Context

The handful system comes from personal experience: 6 handfuls/day correlates with weight loss, 8 with maintenance, 10 with gain. This removes the mental overhead of calorie counting while maintaining awareness.

The hunger tracking encourages mindful eating — noting how hungry you are before eating builds awareness of eating patterns.

Weekly reflections focus on process over outcomes. Long-term weight goals feel intangible; daily streaks and weekly check-ins on how the process *felt* are more sustainable.

**Design direction:** Warm earth tones (deep teal/green, sage, peachy orange), rounded cards, bold typography for key numbers, playful but clean. See inspiration images in project root.

## Constraints

- **Platform**: Mobile-first web app (responsive, but phone is primary)
- **Storage**: Local only (localStorage/IndexedDB), no backend
- **Complexity**: Must stay simple — the value is in the simplicity of handfuls vs calories

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Handfuls over calories | Simpler mental model, personally validated system | — Pending |
| Informational thresholds | Reduces pressure, focuses on awareness over goals | — Pending |
| Local storage only | No backend complexity, privacy-first | — Pending |
| Streak = any logging | Rewards showing up, not perfection | — Pending |

---
*Last updated: 2026-02-04 after initialization*
