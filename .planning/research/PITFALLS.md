# Pitfalls Research

**Domain:** Mobile-first food/health tracking web app (mindful eating)
**Researched:** 2026-02-04
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: localStorage Data Loss on iOS

**What goes wrong:**
Users lose all their tracking data without warning. On iOS 13+, localStorage can be completely deleted when apps are killed from the background task manager. Safari implements a 7-day cap on localStorage data, causing automatic deletion of older data. Additionally, users with "Block all cookies" enabled in Safari settings cannot access localStorage at all, as cookies and localStorage share the same settings.

**Why it happens:**
Developers assume localStorage is persistent and treat it like a database. They don't account for iOS-specific behaviors or test with strict Safari privacy settings. The convenience of localStorage's simple API masks its reliability issues.

**How to avoid:**
1. Implement IndexedDB instead of localStorage for primary data storage (handles ~50% of disk space vs. 5MB limit)
2. Add automatic backup detection and recovery on app launch
3. Show clear warnings when privacy settings prevent storage
4. Implement export reminders (e.g., "Back up your data weekly")
5. Consider background sync API for automatic cloud backup when available

**Warning signs:**
- User complaints about "lost data" specifically from iOS users
- Support tickets mentioning Safari or privacy mode
- No error handling around localStorage access
- Single storage mechanism with no fallback

**Phase to address:**
Phase 1 (Core Infrastructure) - Must use IndexedDB from the start. Migrating storage mechanisms later causes data migration complexity and potential data loss.

---

### Pitfall 2: Streak Counter Causing Abandonment

**What goes wrong:**
Users miss a single day, their streak resets to zero, they feel they've failed, and they abandon the app entirely. Research shows the "never break the chain" advice creates all-or-nothing thinking. One missed day destroys weeks of progress visually, even though the habit formation continues.

**Why it happens:**
Developers implement simple counters without understanding habit psychology. They optimize for motivation through streaks but don't account for how broken streaks demotivate. The rigid "perfect or nothing" system ignores that habit building is about long-term patterns, not perfection.

**How to avoid:**
1. Track "total days logged" alongside streaks (shows cumulative progress)
2. Implement "grace periods" or "streak freeze" features (one miss doesn't reset)
3. Show weekly/monthly patterns instead of only daily streaks
4. Consider "flexible streaks" (e.g., "5 out of 7 days")
5. Display encouraging messages on missed days ("One day doesn't erase your progress")
6. Show trend graphs that visualize consistency over time

**Warning signs:**
- User retention drops sharply 1-2 days after their first missed log
- Support messages saying "I ruined my streak, what's the point?"
- High churn rate among users with 7-30 day streaks (right when first miss occurs)
- Analytics showing users who miss once rarely return

**Phase to address:**
Phase 2 (Daily Logging & Streaks) - Design the streak system with psychological safety from the start. Redesigning streak psychology after launch requires re-educating users and can't recover lost users.

---

### Pitfall 3: Daily Weight Fluctuation Discouragement

**What goes wrong:**
Users weigh themselves daily, see the number increase despite healthy behavior, become discouraged, and either obsessively restrict food or abandon tracking entirely. Normal weight fluctuations (1-5 lbs from water, digestion, hormones) are misinterpreted as lack of progress. Research shows this frustration - users "work hard, hop on the scale, and see a number that's higher than yesterday" and feel "it's just not fair."

**Why it happens:**
Apps display raw daily weights without context. Developers treat weight as a simple number to chart, ignoring the psychological impact of normal fluctuations. Users don't understand that progress trends over weeks matter more than daily measurements.

**How to avoid:**
1. Display rolling averages (7-day, 14-day) prominently alongside raw weight
2. Show trend lines that smooth fluctuations (like Happy Scale's mathematical analysis)
3. Add educational content explaining normal fluctuations
4. Consider showing "trend weight" as the primary number
5. Provide context: "Weight can fluctuate 2-5 lbs daily due to water, digestion"
6. Option to hide daily weights and only show weekly averages
7. Warn against weigh-ins after high-salt meals or during menstrual cycles

**Warning signs:**
- Users logging weight daily at first, then stopping abruptly
- Support questions about "why am I gaining weight?"
- Analytics showing weight log frequency decreasing after initial use
- User feedback mentioning discouragement or frustration

**Phase to address:**
Phase 3 (Weight Tracking & Trends) - Must implement smoothing algorithms and educational context from launch. Raw weight-only displays are harmful and hard to fix after users have developed negative associations.

---

### Pitfall 4: Tracking Friction Causing Dropout

**What goes wrong:**
Users abandon the app because logging food takes too long. The 80% dropout rate for calorie trackers is primarily due to "too time-consuming" and "confusing layout." Every extra tap, screen, or decision creates friction. Research shows apps that take 20 seconds lose to apps that take 2 seconds.

**Why it happens:**
Developers add "helpful" features (meal photos, notes, ratings, categories) without measuring friction cost. They assume users want detailed tracking when users actually want minimal overhead. Features that work in demos add seconds in real-world use, multiplied by 3+ times daily.

**How to avoid:**
1. Design for 3-tap logging maximum (open → log handful count → done)
2. Default to "now" for time, "normal handful" for type
3. Use big touch targets optimized for thumbs (mobile-first)
4. Avoid modals that require dismissal
5. Save immediately without confirmation screens
6. Test actual time-to-log with stopwatch
7. Measure abandonment rate at each step of logging flow

**Warning signs:**
- Drop-offs between starting to log and completing log
- Session analytics showing users opening app briefly then closing
- Average session time increasing (users struggling to find actions)
- User feedback mentioning "takes too long" or "too many steps"

**Phase to address:**
Phase 1 (Core Infrastructure) - Optimize the primary action (logging) from day one. Redesigning core flows after launch requires retraining users and risks alienating existing users.

---

### Pitfall 5: Mobile-First Compromised by Desktop Thinking

**What goes wrong:**
Despite claiming "mobile-first," the app works poorly on actual phones held in one hand. Buttons are too small, important actions require two hands, tap targets are sized for mouse cursors (44px minimum for touch), and layouts waste screen space with desktop-appropriate whitespace. Users on phones struggle while desktop users see empty space.

**Why it happens:**
Developers test in desktop browsers with mobile viewports or use emulators, which don't reveal thumb-reach zones, one-handed usability, or real touch target issues. They design for viewport width but not for actual human hand ergonomics.

**How to avoid:**
1. Test on actual phones, not just browser DevTools
2. Design for thumb zones (bottom 2/3 of screen, avoid top corners)
3. Use 48px minimum touch targets (Apple HIG) or 44px (Material Design)
4. Place primary actions at bottom of screen
5. Ensure critical actions work one-handed
6. Test while walking, lying down, in bright sunlight
7. Avoid hamburger menus for primary navigation (requires two taps)

**Warning signs:**
- Analytics showing high mobile traffic but low mobile engagement
- User complaints about "hard to tap" or "can't reach"
- High error rates on mobile (accidental taps, missed targets)
- Session duration significantly shorter on mobile vs. desktop

**Phase to address:**
Phase 1 (Core Infrastructure) - Mobile layout patterns must be correct from the start. Retrofitting desktop-first designs for true mobile-first usability requires complete UI rebuilds.

---

### Pitfall 6: No Data Export = User Hostage Feeling

**What goes wrong:**
Users feel trapped by the app. They want to switch apps, do custom analysis, back up locally, or simply own their data, but can't export it in a usable format. This creates anxiety and resistance to fully committing to the app. When users eventually want to leave, they lose all their history, creating resentment and negative reviews.

**Why it happens:**
Data export is seen as "nice to have" and deprioritized for core features. Developers don't realize that data portability is a trust signal that increases commitment rather than encouraging churn. Without export, users hedge their investment in tracking.

**How to avoid:**
1. Implement JSON and CSV export from day one
2. Make export prominent (not buried in settings)
3. Include all data: logs, weights, reflections, metadata
4. Export format should be human-readable and machine-parseable
5. Consider auto-export options (weekly email backups)
6. Follow data portability best practices (ISO/IEC 27001 security)
7. Add import functionality for future re-engagement

**Warning signs:**
- User questions about "how do I get my data?"
- Feature requests for export functionality
- Reviews mentioning "can't export" or "locked in"
- Users manually copying data into spreadsheets
- Privacy-conscious users avoiding sign-up

**Phase to address:**
Phase 2 (Daily Logging & Streaks) - Implement once data model is stable. Earlier = simpler data structure. Later = complex migrations and more data formats to support.

---

### Pitfall 7: Behavioral Psychology Mismatch

**What goes wrong:**
The app reinforces the wrong behaviors. Tracking becomes the goal instead of behavior change. Users log food meticulously but don't reflect on patterns. The app measures but doesn't teach. Research shows many mindful eating apps provide "limited support for sensory modalities, despite the importance of bodily sensations" and "rarely been guided by systematic behavior change frameworks."

**Why it happens:**
Developers focus on data collection features without behavior change theory. They assume tracking = awareness = change, but skip the crucial connection between data and insight. Apps become digital notebooks instead of behavior change tools.

**How to avoid:**
1. Design reflections to reveal patterns (e.g., "When you ate junk, hunger was usually [X]")
2. Connect current behavior to past trends
3. Use prompts that encourage sensory awareness ("What did you taste?")
4. Avoid rigid food rules or judgment language
5. Focus on hunger awareness and satisfaction, not just calories
6. Implement evidence-based behavior change techniques (CBT principles)
7. Show progress in terms of awareness, not just compliance

**Warning signs:**
- Users log consistently but don't change behavior
- Low engagement with reflection features
- User feedback: "Now what?" or "What do I do with this data?"
- No correlation between tracking duration and user-reported outcomes

**Phase to address:**
Phase 4 (Weekly Reflections) - The reflection design determines whether tracking leads to insight. Must be grounded in behavior change theory, not just data visualization.

---

### Pitfall 8: Progressive Web App Assumptions

**What goes wrong:**
The app doesn't work offline despite being marketed as mobile-first. Users can't log food on subway, airplane, or in areas with poor signal. The "Add to Home Screen" feature is hidden or doesn't work properly. Service workers aren't implemented, causing the app to feel like a website rather than an app. Users lose data when connections drop mid-log.

**Why it happens:**
Developers build a responsive website and call it a PWA without implementing true PWA features. They assume users always have connectivity or underestimate offline usage patterns. Service worker complexity seems optional rather than core.

**How to avoid:**
1. Implement service worker from day one (offline-first architecture)
2. Use IndexedDB for offline data persistence (works in service workers)
3. Queue sync for pending uploads when connectivity returns
4. Show clear offline/online status
5. Test in airplane mode regularly
6. Implement proper PWA manifest for "Add to Home Screen"
7. Cache static assets aggressively
8. Handle partial connectivity (slow networks)

**Warning signs:**
- User complaints about "not working without internet"
- Support tickets from commuters or travelers
- High error rates during network transitions
- Users not installing PWA despite mobile traffic
- Abandoned logs during connectivity issues

**Phase to address:**
Phase 1 (Core Infrastructure) - Offline-first architecture must be foundational. Adding service workers and offline support after building online-first requires significant refactoring.

---

### Pitfall 9: Performance Degradation with Historical Data

**What goes wrong:**
The app slows down after weeks/months of use. Loading all historical data on startup creates delays. Charts with hundreds of data points lag. Users with 6+ months of daily logs experience freezing, especially on older phones. The app worked fine during development with 10 test entries but crawls with 500+ real entries.

**Why it happens:**
Developers test with minimal data and don't simulate long-term usage. They load all data upfront instead of paginating or lazy-loading. Chart libraries render all points instead of sampling. No performance profiling with realistic datasets.

**How to avoid:**
1. Test with 365+ days of mock data during development
2. Implement virtual scrolling for long lists
3. Paginate historical data (load recent first)
4. Sample data points for charts (show weekly averages for 6+ month views)
5. Index frequently queried fields in IndexedDB
6. Implement data archiving for very old logs
7. Profile performance on low-end Android devices
8. Set performance budgets (e.g., "app must start in <2s with 1 year of data")

**Warning signs:**
- Bug reports from long-term users about slowness
- Startup time increasing with user tenure
- Memory usage growing unbounded
- Complaints specific to "old phones" or Android
- Analytics showing session abandonment during loading

**Phase to address:**
Phase 3 (Weight Tracking & Trends) - Before adding complex visualizations that compound performance issues. Must architect for scale before historical data accumulates.

---

### Pitfall 10: Accessibility Overlooked on Mobile

**What goes wrong:**
Users with vision impairments can't use the app because touch targets lack labels, color is the only differentiator (red for junk, green for healthy), text is too small, contrast is insufficient, and screen readers announce nonsense. The "warm earth tones" design looks good but fails WCAG contrast ratios. The app is unusable for 15-20% of potential users.

**Why it happens:**
Developers design for their own abilities and don't test with accessibility tools. They assume mobile accessibility is automatic or less important than desktop. Visual design takes priority over functional accessibility. Testing only covers happy path with perfect vision.

**How to avoid:**
1. Test with screen readers (iOS VoiceOver, Android TalkBack)
2. Ensure 4.5:1 contrast ratio for all text (WCAG AA)
3. Add aria-labels to icon buttons
4. Don't rely on color alone (use icons + labels)
5. Support dynamic type sizing (respect user's text size preferences)
6. Test with 200% zoom enabled
7. Ensure keyboard navigation works (for switch control users)
8. Add skip links for navigation

**Warning signs:**
- No accessibility testing in QA process
- User feedback mentioning "can't read" or "doesn't work with VoiceOver"
- Zero consideration of screen reader experience
- Color-only indicators without text/icon alternatives
- Small text sizes with no scaling support

**Phase to address:**
Phase 1 (Core Infrastructure) - Accessibility must be baked into component design from the start. Retrofitting semantic HTML and ARIA labels is time-consuming and often incomplete.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Using localStorage instead of IndexedDB | Simpler API, faster initial development | Data loss on iOS, 5MB limit, sync performance issues, service worker incompatibility | Never for primary data storage; acceptable only for UI preferences |
| Loading all data on startup | Simpler state management, no pagination logic | Performance degrades with usage time, 2-5s+ startup after 6 months | Never; implement pagination from start |
| Skipping service worker | Faster initial development, no offline complexity | No offline functionality, not a true PWA, users can't log without internet | Never for mobile-first tracking app |
| Raw daily weights without smoothing | Simpler display logic | User discouragement, dropoff, negative psychology | Never; users will misinterpret data |
| Simple streak counter without grace periods | Easy to implement, clear metric | All-or-nothing psychology causes abandonment | Never; implement flexible streaks from start |
| Hardcoded colors for food types | Fast to style, no state management | Accessibility issues, users can't customize for color blindness | Only in MVP if accessibility audit follows in Phase 2 |
| Manual time entry for logs | Complete user control, no assumptions | Extra friction, users abandon mid-log | Never; default to "now" with optional edit |
| Storing dates as strings | Simpler to read in database | Timezone bugs, sorting issues, calculation complexity | Never; use timestamps from start |
| Skipping data export | Focus on core features first | User trust issues, lock-in perception, bad reviews | Only in Phase 1; must add by Phase 2 |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Browser storage quotas | Assuming IndexedDB has unlimited space | Check storage quota API, request persistent storage, warn users at 80% capacity |
| Service worker caching | Caching everything aggressively | Cache static assets, network-first for API data, versioned cache names for updates |
| Date/time handling | Using local time without timezone awareness | Store UTC timestamps, convert to local for display, handle DST transitions |
| CSV export | Using commas in data breaks CSV parsing | Use proper CSV library with escape handling, or prefer JSON export |
| PWA installation | Assuming "Add to Home Screen" is obvious | Prompt users at right moment (after 3+ days of use), explain benefits |
| Offline sync | Syncing immediately when online | Use Background Sync API, batch updates, handle conflicts gracefully |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Loading all logs on mount | Initial load time increases linearly with data | Lazy load, paginate, virtual scrolling | 100+ log entries (1 month of 3x daily logs) |
| Rerendering charts on every update | UI stutters when adding new data points | Memoize chart data, debounce updates, sample data for display | 50+ data points on chart |
| Querying IndexedDB without indexes | Queries slow down over time | Add indexes for frequent query fields (date, type), use cursors efficiently | 500+ records |
| Storing full data in React state | Memory usage grows, rerenders slow | Keep minimal UI state, query from IndexedDB as needed | 200+ entries in state |
| Unoptimized images in export | Export generation takes minutes | Compress images, offer export without photos option | 50+ photos in data |
| Synchronous localStorage reads | Main thread blocks increase with data size | N/A - use IndexedDB instead which is async | Even small datasets cause jank |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Storing health data in localStorage | XSS can steal all user health data, medical history, weight | Use IndexedDB with encryption for sensitive fields, implement CSP headers |
| No encryption for exported data | Exported CSV/JSON contains sensitive health info in plaintext | Offer encrypted export option, warn users about file security, suggest password protection |
| Sharing export files via insecure channels | Users email themselves unencrypted health data | Educate users, provide secure sharing options, add export password feature |
| Not warning about shared devices | Multiple people use same browser profile, see each other's tracking | Add optional PIN protection, warn on first use, offer multiple profiles |
| Logging eating disorder triggers | For users with ED history, detailed tracking can trigger relapse | Add content warnings, offer "simplified mode," link to NEDA resources |
| No data retention policy | Data persists forever, increasing breach surface area | Implement auto-archive for 2+ year old data, offer deletion options |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Requiring account creation to try | High bounce rate, users want to test first | Start with local storage, offer optional backup/sync later |
| Showing empty state without onboarding | Users don't know what to do first | Guide first handful log, show example reflection, progressive disclosure |
| Judgmental language for food choices | Users feel shamed, abandon app | Use neutral language: "junk" → "treat," focus on awareness not rules |
| Complex handful calculation rules | Users confused about what counts as "handful" | Show visual examples, err on side of simplicity, allow notes for edge cases |
| Hidden reflections feature | Users don't discover weekly insights | Prompt for first reflection after 7 days, badge indicator for new insights |
| No offline indicator | Users think app is broken when offline | Clear "offline mode" indicator, explain what works offline |
| Overwhelming first screen | Decision paralysis on what to track first | Start with just handful tracking, introduce hunger/weight progressively |
| No undo for logs | Accidental taps frustrate users | Swipe to delete, undo toast, confirm before bulk operations |
| Streak shown without context | Number is meaningless to new users | Add subtitle: "days logged this month" or "% of days tracked" |
| Auto-refreshing resets scroll position | Users lose place while reviewing history | Maintain scroll position, new items add to top with indicator |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Weight tracking:** Often missing timezone handling — verify weights logged at 11 PM vs. 1 AM cross day boundaries correctly
- [ ] **Streak counter:** Often missing grace period logic — verify single miss doesn't permanently reset long streaks
- [ ] **Data export:** Often missing metadata (timezones, app version) — verify exported data is truly portable and re-importable
- [ ] **Offline mode:** Often missing conflict resolution — verify simultaneous edits on multiple devices sync correctly
- [ ] **Chart rendering:** Often missing empty state handling — verify charts show helpful message with 0-2 data points
- [ ] **Hunger level tracking:** Often missing "not recorded" state — verify absence of hunger log doesn't break stats
- [ ] **Reflection prompts:** Often missing personalization — verify prompts use actual user data, not generic questions
- [ ] **Touch targets:** Often missing tap feedback — verify all interactive elements show visual response to touch
- [ ] **Loading states:** Often missing skeleton screens — verify smooth transition from empty to data-loaded state
- [ ] **Error handling:** Often missing offline error messages — verify meaningful errors replace generic "fetch failed"
- [ ] **Date pickers:** Often missing keyboard shortcuts — verify dates can be entered quickly without scrolling through months
- [ ] **Form validation:** Often missing edge cases — verify empty strings, whitespace, special characters handled gracefully

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| localStorage data loss | HIGH | Implement IndexedDB migration tool, attempt localStorage recovery, email affected users, offer manual data re-entry tools |
| Broken streaks causing churn | MEDIUM | Add "streak recovery" feature retroactively, email inactive users with "your progress still matters" message, show total days metric |
| Weight fluctuation discouragement | LOW | Add smoothing algorithm in update, create educational popup on next weight log, backfill trend calculations |
| High friction logging | MEDIUM | Simplify flow in update, add quick-log widget, survey users on pain points, A/B test improvements |
| Poor mobile usability | HIGH | Conduct touch target audit, redesign for thumb zones, test on real devices, phased rollout to catch regressions |
| No data export | LOW | Build export feature, announce in update, offer bulk export tool, document data format |
| Wrong behavior psychology | HIGH | Redesign reflection system, add behavior change framework, may need user re-education campaign |
| Online-only PWA | HIGH | Add service worker, implement offline queue, migrate to IndexedDB if using localStorage, thorough offline testing |
| Performance with historical data | MEDIUM | Implement pagination, optimize queries, add indexes, offer data archiving, warn users to export before update |
| Accessibility failures | MEDIUM | Audit with screen reader, fix contrast issues, add ARIA labels, user testing with disabled community |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| localStorage data loss | Phase 1: Core Infrastructure | Test on iOS Safari with Private Browsing, verify persistence after 7+ days |
| Streak counter abandonment | Phase 2: Daily Logging & Streaks | User test with simulated missed days, measure retention after first miss |
| Weight fluctuation discouragement | Phase 3: Weight Tracking & Trends | Show test users daily + smoothed weights, measure confusion/satisfaction |
| Tracking friction | Phase 1: Core Infrastructure | Time 10 users logging a meal, target <5 seconds average |
| Mobile-first compromised | Phase 1: Core Infrastructure | Test on real phones one-handed, verify thumb reach for all actions |
| No data export | Phase 2: Daily Logging & Streaks | Export data, reimport into fresh instance, verify identical state |
| Behavioral psychology mismatch | Phase 4: Weekly Reflections | User interviews: "What did you learn?" Verify insights lead to behavior change |
| PWA assumptions | Phase 1: Core Infrastructure | Test in airplane mode, verify all core functions work offline |
| Performance degradation | Phase 3: Weight Tracking & Trends | Load test with 365+ days of mock data, verify <2s startup time |
| Accessibility overlooked | Phase 1: Core Infrastructure | Screen reader test on iOS and Android, verify WCAG AA compliance |

## Sources

### Food Tracking App Mistakes & Failures
- [Best Food and Activity Tracker App Guide 2026](https://wellness.alibaba.com/fitlife/best-myfitnesspal-alternatives-in-2026)
- [Garmin Food Logging Review - Failed Short Review](https://the5krunner.com/2026/01/06/garmin-connect-plus-food-logging-review-fails/)
- [Top 12 Nutrition Tracking Apps (2026)](https://fitia.app/learn/article/top-12-nutrition-tracking-apps-2026/)
- [7 Common Food Tracking Mistakes](https://www.thepridenz.com/post/food-tracking-mistakes)
- [Why Calorie Counting Apps May Be Wrong](https://www.healthstandnutrition.com/calorie-counting-apps-devices-wrong/)
- [Top Mistakes Using Food Tracking Apps](https://macrosinc.net/blog/top-mistakes-people-make-using-food-tracking-apps)

### User Experience Problems
- [Understanding Calorie Tracking Apps Through Customer Feedback](https://kimola.com/blog/understanding-calorie-tracking-and-nutrition-apps-through-customer-feedback-analysis)
- [People Trying to Lose Weight Dislike Calorie Counting Apps (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5332530/)
- [User Perspectives of Diet-Tracking Apps (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8103297/)
- [Barriers to Using Nutrition Apps (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8409150/)

### Data Loss & Privacy
- [Health Apps Data Privacy Lawsuit](https://thelyonfirm.com/class-action/data-privacy/health-apps/)
- [Healthcare Data Breach Statistics](https://www.hipaajournal.com/healthcare-data-breach-statistics/)
- [2025's Biggest Healthcare Data Breaches](https://centrexit.com/biggest-healthcare-data-breaches-2025/)
- [Health App Privacy Concerns](https://us.norton.com/blog/privacy/are-health-apps-harmful-to-your-privacy)

### localStorage & Storage Issues
- [Local Storage Data Getting Deleted (Apple Forums)](https://developer.apple.com/forums/thread/125627)
- [Using localStorage in Modern Applications](https://rxdb.info/articles/localstorage.html)
- [Please Stop Using Local Storage](https://dev.to/rdegges/please-stop-using-local-storage-1i04)
- [localStorage in iOS13 Resetting (Apple Forums)](https://developer.apple.com/forums/thread/125041)
- [When Not to Use Local Storage](https://meenumatharu.medium.com/when-not-to-use-local-storage-risks-examples-and-secure-alternatives-de541fed56d2)

### Habit Tracking & Streak Psychology
- [Best Habit Tracking Apps 2026](https://successknocks.com/best-habit-tracking-apps-for-2026/)
- [Best Habit Tracker: Why Streaks Beat 20 Apps](https://medium.com/activated-thinker/i-tried-every-habit-tracker-for-5-years-one-survived-9bfd41ac9d24)
- [Happy Scale - Tame the Scale](https://happyscale.com/)

### Mobile-First Design Mistakes
- [Negative Impact of Mobile-First on Desktop (Nielsen Norman Group)](https://www.nngroup.com/articles/content-dispersion/)
- [Responsive Design Mistakes: Avoid Mobile Mayhem](https://globetechsoft.com/blog/mobile-mayhem-mistakes-to-avoid-when-designing-responsive-websites/)
- [Mobile-First Web Design: Why It's No Longer Optional](https://btmarketing.ca/why-mobile-first-web-design-matters/)
- [Deadly Mobile App Development Mistakes 2026](https://iphtechnologies.com/deadly-mobile-app-development-mistakes-2026/)

### Mindful Eating & Behavioral Psychology
- [Understanding Behavioral Influences on Eating Disorders (JMIR 2026)](https://formative.jmir.org/2026/1/e79328)
- [Mindful Eating Mobile Health Apps Review (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6727629/)
- [Can Mindfulness Address Maladaptive Eating Behaviors?](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.01418/full)
- [Functionality and User Review Analysis of Mobile Apps for Mindfulness Eating](https://dl.acm.org/doi/10.1145/3643834.3661521)

### Weight Tracking Psychology
- [Comparing Self-Monitoring Strategies for Weight Loss (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6416539/)
- [Best Weight Loss Programs 2026](https://fortune.com/article/best-weight-loss-programs/)

### Data Portability
- [Tips and Best Practices for Data Portability](https://www.linkedin.com/advice/0/how-can-you-ensure-data-portability-skills-data-management-5daff)
- [Understanding Data Portability in 2025](https://www.fanruan.com/en/glossary/big-data/data-portability)
- [Predictions for 2026 Edition of Data Portability](https://dtinit.org/blog/2026/01/13/portability-predictions-2026)

### Progressive Web Apps & Offline Storage
- [Store Data on the Device (Microsoft Edge)](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/offline)
- [How to Use IndexedDB for Data Storage in PWAs](https://blog.pixelfreestudio.com/how-to-use-indexeddb-for-data-storage-in-pwas/)
- [Offline Storage for PWAs](https://blog.logrocket.com/offline-storage-for-pwas/)
- [Offline-first Frontend Apps 2025: IndexedDB and SQLite](https://blog.logrocket.com/offline-first-frontend-apps-2025-indexeddb-sqlite/)
- [IndexedDB vs localStorage: When to Use Which?](https://dev.to/oghenetega_adiri/indexeddb-vs-localstorage-when-to-use-which-2blf)

---
*Pitfalls research for: Mobile-first mindful eating tracker ("handful" method)*
*Researched: 2026-02-04*
*Confidence: HIGH - Based on 2026 sources, academic research, and domain-specific studies*
