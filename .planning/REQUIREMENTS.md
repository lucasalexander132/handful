# Requirements: Handful Food Tracker

**Defined:** 2026-02-04
**Core Value:** Simple, sustainable food awareness using handfuls instead of calories

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Handful Tracking

- [x] **HAND-01**: User can log handfuls with three types: Fruits & Veggies (0 points), Carbs & Protein (1 point), Treats & Cheats (2 points)
- [x] **HAND-02**: User can tap quick-add buttons for each handful type on main screen
- [x] **HAND-03**: User can see today's running handful total prominently displayed
- [x] **HAND-04**: User can see visual indicator of current zone (under 6 = losing, 6-8 = maintaining, over 10 = gaining)
- [x] **HAND-05**: User can navigate to view and edit past days

### Hunger Tracking

- [x] **HUNG-01**: User can log hunger level on 1-10 scale (1 = starving, 10 = stuffed)
- [x] **HUNG-02**: User can see recent hunger readings on main screen

### Weight Tracking

- [x] **WGHT-01**: User can log daily weight
- [x] **WGHT-02**: User can see weight history as simple line graph with trend smoothing

### Progress & Motivation

- [x] **PROG-01**: User can see daily logging streak count (any log counts: food, hunger, or weight)
- [x] **PROG-02**: User's streak persists across days when they log anything

### Weekly Reflections

- [x] **WEEK-01**: User can see weekly summary stats (avg handfuls, weight change)
- [N/A] **WEEK-02**: ~~User can respond to weekly prompts~~ (dropped — reflections removed from scope)

### Notifications

- [x] **NOTF-01**: User can set up push notification reminders at configurable times
- [x] **NOTF-02**: User receives reminder notifications to log handfuls

### Data & Privacy

- [ ] **DATA-01**: User's data is stored locally in IndexedDB (no account required)
- [x] **DATA-02**: User can export their data for backup (JSON/CSV)

### Onboarding & UX

- [x] **UX-01**: User sees simple onboarding explaining handful concept on first launch
- [ ] **UX-02**: App is mobile-first with responsive design
- [x] **UX-03**: User sees daily summary view (today's handfuls, recent hunger, streak)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Enhancements

- **ENH-01**: User can attach photos to log entries (visual food diary)
- **ENH-02**: User can add notes to individual entries
- **ENH-03**: User can use dark mode
- **ENH-04**: User can customize reminder frequency and messages
- **ENH-05**: User can install app to home screen (full PWA with offline support)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Calorie counting | Contradicts core value — handfuls replace this |
| Macro tracking | Adds complexity, targets different user (bodybuilders) |
| Food database / barcode scanning | Over-engineering; handfuls are simpler than searching |
| Social features / sharing | Privacy-first; creates comparison anxiety |
| Cloud sync / accounts | Keeping it simple, local-first |
| AI meal recognition | Accuracy issues, requires cloud, over-engineered |
| Explicit goal modes | Thresholds are informational only — no pressure |
| Meal planning / recipes | Out of scope — tracking only |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| HAND-01 | Phase 2 | Complete |
| HAND-02 | Phase 2 | Complete |
| HAND-03 | Phase 2 | Complete |
| HAND-04 | Phase 2 | Complete |
| HAND-05 | Phase 2 | Complete |
| HUNG-01 | Phase 2 | Complete |
| HUNG-02 | Phase 2 | Complete |
| WGHT-01 | Phase 3 | Complete |
| WGHT-02 | Phase 3 | Complete |
| PROG-01 | Phase 2 | Complete |
| PROG-02 | Phase 2 | Complete |
| WEEK-01 | Phase 4 | Complete |
| WEEK-02 | Phase 4 | N/A (dropped) |
| NOTF-01 | Phase 4 | Complete |
| NOTF-02 | Phase 4 | Complete |
| DATA-01 | Phase 1 | Complete |
| DATA-02 | Phase 2 | Complete |
| UX-01 | Phase 2 | Complete |
| UX-02 | Phase 1 | Complete |
| UX-03 | Phase 2 | Complete |

**Coverage:**
- v1 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0

---
*Requirements defined: 2026-02-04*
*Last updated: 2026-02-04 after roadmap creation*
