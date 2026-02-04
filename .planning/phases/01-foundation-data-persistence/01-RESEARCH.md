# Phase 1: Foundation & Data Persistence - Research

**Researched:** 2026-02-04
**Domain:** React + Capacitor mobile app with IndexedDB storage
**Confidence:** MEDIUM (critical iOS storage concern documented)

## Summary

This phase establishes a mobile-first React application distributed through iOS App Store and Google Play Store via Capacitor. The app uses shadcn/ui with Tailwind CSS for a warm, earthy design system, IndexedDB (via Dexie.js) for local data persistence, and supports both light and dark modes.

The research identified a **critical concern**: IndexedDB on iOS/Capacitor is NOT reliably persistent. iOS can evict IndexedDB data when storage pressure occurs or after 7 days of inactivity. The user decided on IndexedDB (avoiding localStorage which is worse), but the implementation MUST include backup/restore capabilities and persistent storage requests to mitigate data loss risk.

**Primary recommendation:** Use Dexie.js for IndexedDB with `navigator.storage.persist()` request on launch, implement dexie-export-import for user-initiated backup/restore, and design with the assumption that iOS may clear data under pressure.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 18.x | UI framework | User decision, industry standard |
| Vite | 5.x+ | Build tool | Fast HMR, native Capacitor support |
| Capacitor | 7.x | Native wrapper | iOS/Android distribution, official Ionic project |
| Dexie.js | 4.x | IndexedDB wrapper | User decision, best DX for IndexedDB |
| shadcn/ui | latest | Component library | User decision, Tailwind-based |
| Tailwind CSS | 4.x | Styling | User decision, pairs with shadcn |
| next-themes | 0.4.x | Theme management | Standard for shadcn dark mode |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| dexie-export-import | 4.x | Database backup/restore | CRITICAL: iOS data loss mitigation |
| vite-plugin-pwa | 0.17+ | Service worker/PWA | Offline support, caching |
| embla-carousel-react | 8.x | Onboarding carousel | Built into shadcn Carousel |
| lucide-react | latest | Icons | Pairs with shadcn |
| @capacitor/preferences | 7.x | Small persistent data | Backup flags, user settings |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Dexie.js | idb | idb is lighter but less ergonomic, no live queries |
| Dexie.js | SQLite (@capacitor-community/sqlite) | SQLite is truly persistent on iOS but requires native bridge, more complex |
| vite-plugin-pwa | workbox directly | vite-plugin-pwa wraps workbox with simpler config |

**Installation:**
```bash
# Create Vite React project
npm create vite@latest handful-food-tracker -- --template react-ts
cd handful-food-tracker

# Core dependencies
npm install @capacitor/core dexie dexie-export-import
npm install -D @capacitor/cli

# UI dependencies
npm install tailwindcss @tailwindcss/vite next-themes lucide-react
npm install -D @types/node

# PWA support
npm install -D vite-plugin-pwa

# Initialize shadcn
npx shadcn@latest init

# Add Capacitor platforms
npm install @capacitor/android @capacitor/ios @capacitor/preferences
npx cap init "Handful" "com.handful.app" --web-dir dist
npx cap add android
npx cap add ios
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── ui/              # shadcn components
│   ├── onboarding/      # Carousel screens
│   └── layout/          # App shell, navigation
├── db/
│   ├── schema.ts        # Dexie database schema
│   ├── operations.ts    # CRUD operations
│   └── backup.ts        # Export/import functions
├── hooks/
│   ├── useOnlineStatus.ts
│   ├── usePersistentStorage.ts
│   └── useDatabase.ts
├── lib/
│   ├── utils.ts         # shadcn utils
│   └── storage.ts       # Capacitor Preferences wrapper
├── providers/
│   └── theme-provider.tsx
├── styles/
│   └── globals.css      # Tailwind + CSS variables
└── App.tsx
```

### Pattern 1: Dexie Database with Live Queries
**What:** Define IndexedDB schema with Dexie, use `useLiveQuery` for reactive UI updates
**When to use:** Any data that needs to persist and update UI reactively
**Example:**
```typescript
// Source: https://dexie.org/
// db/schema.ts
import Dexie, { Table } from 'dexie';

export interface FoodLog {
  id?: number;
  date: string;
  category: 'fruits-veggies' | 'carbs-protein' | 'treats-cheats';
  handfuls: number;
  timestamp: number;
}

export class HandfulDatabase extends Dexie {
  foodLogs!: Table<FoodLog>;

  constructor() {
    super('handful-db');
    this.version(1).stores({
      foodLogs: '++id, date, category, timestamp'
    });
  }
}

export const db = new HandfulDatabase();
```

```typescript
// Using in React component
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/schema';

function TodayLog() {
  const today = new Date().toISOString().split('T')[0];
  const logs = useLiveQuery(
    () => db.foodLogs.where('date').equals(today).toArray(),
    [today]
  );

  if (!logs) return <Skeleton />;
  return <LogList logs={logs} />;
}
```

### Pattern 2: Persistent Storage Request on Launch
**What:** Request persistent storage immediately to reduce iOS eviction risk
**When to use:** App initialization
**Example:**
```typescript
// Source: https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
// hooks/usePersistentStorage.ts
import { useEffect, useState } from 'react';

export function usePersistentStorage() {
  const [isPersisted, setIsPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    async function requestPersistence() {
      if (navigator.storage && navigator.storage.persist) {
        const persisted = await navigator.storage.persist();
        setIsPersisted(persisted);
        if (!persisted) {
          console.warn('Storage persistence not granted - data may be evicted');
        }
      }
    }
    requestPersistence();
  }, []);

  return isPersisted;
}
```

### Pattern 3: Theme Provider with System Detection
**What:** Dark mode using next-themes with shadcn/ui
**When to use:** Root layout
**Example:**
```typescript
// Source: https://ui.shadcn.com/docs/dark-mode
// providers/theme-provider.tsx
"use client"
import { ThemeProvider as NextThemesProvider } from "next-themes"

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
```

### Pattern 4: Database Backup/Restore for iOS Protection
**What:** Export/import database for user-initiated backup
**When to use:** Settings screen, before major operations
**Example:**
```typescript
// Source: https://dexie.org/docs/ExportImport/dexie-export-import
// db/backup.ts
import { exportDB, importDB } from 'dexie-export-import';
import { db } from './schema';

export async function exportDatabase(): Promise<Blob> {
  return await exportDB(db, { prettyJson: true });
}

export async function importDatabase(file: File): Promise<void> {
  // Close existing connection
  db.close();
  // Import creates new database
  const importedDb = await importDB(file);
  // Reopen our typed instance
  await db.open();
}

// Trigger download for user
export async function downloadBackup() {
  const blob = await exportDatabase();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `handful-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
```

### Anti-Patterns to Avoid
- **Using localStorage for important data:** iOS Safari deletes localStorage aggressively - user explicitly avoided this
- **Assuming IndexedDB is permanent on iOS:** It's not - always have backup/restore capability
- **Not requesting persistent storage:** Always call `navigator.storage.persist()` on startup
- **Blocking UI on database operations:** Use `useLiveQuery` for reactive updates, not manual re-fetching

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| IndexedDB wrapper | Custom Promise wrappers | Dexie.js | Complex transaction handling, cursor management, versioning |
| Dark mode toggle | localStorage + class toggling | next-themes | Handles SSR hydration, system preference, flash prevention |
| Carousel/swiper | Custom touch handlers | embla-carousel (via shadcn) | Cross-browser, accessibility, touch physics |
| Service worker | Manual fetch handlers | vite-plugin-pwa + Workbox | Caching strategies, updates, precaching manifest |
| Touch-friendly buttons | CSS-only sizing | shadcn Button with 44px min | Accessibility, visual consistency |
| Database backup | Custom serialization | dexie-export-import | Handles Blob, Date, ArrayBuffer types, streaming |

**Key insight:** Mobile/offline apps have deceptively complex edge cases. IndexedDB transactions can fail mid-operation, touch events have browser inconsistencies, and service worker updates need careful lifecycle management. Use battle-tested libraries.

## Common Pitfalls

### Pitfall 1: iOS IndexedDB Data Loss
**What goes wrong:** User's data disappears after not using app for 7+ days or when device storage is low
**Why it happens:** iOS Safari/WKWebView evicts IndexedDB data under storage pressure or after inactivity
**How to avoid:**
1. Call `navigator.storage.persist()` on app launch (request only, not guaranteed)
2. Implement backup/restore via dexie-export-import
3. Store critical flags (hasCompletedOnboarding, lastBackupDate) in Capacitor Preferences (native, truly persistent)
4. Prompt user to backup periodically
**Warning signs:** Users report "all my data is gone" on iOS after updates or period of non-use

### Pitfall 2: Touch Target Too Small
**What goes wrong:** Users struggle to tap buttons, especially with one hand
**Why it happens:** Web defaults are designed for mouse, not touch
**How to avoid:**
- Minimum 44x44px touch targets (Apple HIG, WCAG AAA)
- Prefer 48x48px for primary actions (Material Design, safer)
- Add padding to clickable areas, not just visible elements
- Test with thumb reach zones
**Warning signs:** "Rage taps" in analytics, user complaints about mis-taps

### Pitfall 3: Hydration Mismatch with Theme
**What goes wrong:** Flash of wrong theme on load, React hydration errors
**Why it happens:** Server/initial render doesn't know user's theme preference
**How to avoid:**
- Use `suppressHydrationWarning` on html tag
- Let next-themes handle the attribute injection
- Don't conditionally render based on theme during initial render
**Warning signs:** Console errors about hydration, visible theme flash

### Pitfall 4: Offline Without Feedback
**What goes wrong:** User doesn't know they're offline, thinks app is broken
**Why it happens:** No visual indicator of network state
**How to avoid:**
- Add subtle offline indicator (banner or icon)
- Use `navigator.onLine` + event listeners for detection
- Show "saved locally" confirmation after offline actions
**Warning signs:** Support tickets asking "why won't it sync?"

### Pitfall 5: Capacitor Build Without Web Build
**What goes wrong:** `npx cap sync` copies stale/missing files to native projects
**Why it happens:** Forgetting to run `npm run build` before `npx cap sync`
**How to avoid:**
- Add npm script: `"build:mobile": "npm run build && npx cap sync"`
- Always build before sync/run
**Warning signs:** Changes don't appear in simulator, old UI showing

## Code Examples

Verified patterns from official sources:

### Vite Configuration with PWA
```typescript
// vite.config.ts
// Source: https://vite-pwa-org.netlify.app/
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Handful Food Tracker',
        short_name: 'Handful',
        description: 'Track your food intake with handfuls',
        theme_color: '#4A635D', // Smokey Jade
        background_color: '#FAF9F6', // Off-white
        display: 'standalone',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}']
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
});
```

### Capacitor Configuration
```typescript
// capacitor.config.ts
// Source: https://capacitorjs.com/docs
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.handful.app',
  appName: 'Handful',
  webDir: 'dist',
  server: {
    // For development with live reload
    // url: 'http://192.168.x.x:5173',
    // cleartext: true
  },
  ios: {
    contentInset: 'automatic'
  },
  android: {
    // Android-specific config
  }
};

export default config;
```

### CSS Variables for Earthy Theme
```css
/* src/styles/globals.css */
/* Source: https://ui.shadcn.com/docs/theming */
@import "tailwindcss";

@layer base {
  :root {
    /* Earthy Light Theme */
    --background: 40 20% 98%;        /* Off-white with warm undertone */
    --foreground: 25 15% 15%;        /* Warm dark brown */

    --card: 35 25% 95%;
    --card-foreground: 25 15% 15%;

    --primary: 150 20% 35%;          /* Smokey Jade #4A635D */
    --primary-foreground: 40 20% 98%;

    --secondary: 25 35% 45%;         /* Terracotta #CB6843 */
    --secondary-foreground: 40 20% 98%;

    --accent: 45 60% 55%;            /* Complex Ochre #E6B35A */
    --accent-foreground: 25 15% 15%;

    --muted: 35 15% 90%;
    --muted-foreground: 25 10% 45%;

    --destructive: 0 65% 50%;
    --destructive-foreground: 40 20% 98%;

    --border: 35 15% 85%;
    --input: 35 15% 85%;
    --ring: 150 20% 35%;

    --radius: 0.75rem;               /* Rounded, friendly */
  }

  .dark {
    /* Earthy Dark Theme */
    --background: 25 15% 10%;        /* Deep warm brown */
    --foreground: 35 20% 90%;        /* Warm off-white */

    --card: 25 15% 15%;
    --card-foreground: 35 20% 90%;

    --primary: 150 25% 45%;          /* Lighter Jade for dark mode */
    --primary-foreground: 25 15% 10%;

    --secondary: 20 40% 50%;         /* Lighter Terracotta */
    --secondary-foreground: 25 15% 10%;

    --accent: 45 55% 50%;            /* Slightly muted Ochre */
    --accent-foreground: 25 15% 10%;

    --muted: 25 12% 20%;
    --muted-foreground: 35 15% 65%;

    --destructive: 0 55% 45%;
    --destructive-foreground: 35 20% 90%;

    --border: 25 12% 25%;
    --input: 25 12% 25%;
    --ring: 150 25% 45%;
  }
}

/* Ensure 44px minimum touch targets */
@layer components {
  .touch-target {
    min-height: 44px;
    min-width: 44px;
  }

  .touch-target-lg {
    min-height: 48px;
    min-width: 48px;
  }
}

@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
}
```

### Online Status Hook
```typescript
// hooks/useOnlineStatus.ts
import { useState, useEffect } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
```

### shadcn Carousel for Onboarding
```typescript
// components/onboarding/OnboardingCarousel.tsx
// Source: https://ui.shadcn.com/docs/components/carousel
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

interface OnboardingSlide {
  title: string;
  description: string;
  illustration: React.ReactNode;
}

const slides: OnboardingSlide[] = [
  {
    title: "Welcome to Handful",
    description: "Track your food intake using a simple, intuitive system based on handfuls.",
    illustration: <HandfulIllustration />
  },
  {
    title: "Three Categories",
    description: "Fruits & Veggies, Carbs & Protein, Treats & Cheats. No calorie counting needed.",
    illustration: <CategoriesIllustration />
  },
  {
    title: "Stay Aware",
    description: "Build awareness of what you eat. No judgment, just gentle tracking.",
    illustration: <AwarenessIllustration />
  }
];

export function OnboardingCarousel({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <Carousel className="flex-1">
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem key={index} className="flex flex-col items-center justify-center p-6 text-center">
              <div className="mb-8">{slide.illustration}</div>
              <h2 className="text-2xl font-semibold mb-4">{slide.title}</h2>
              <p className="text-muted-foreground">{slide.description}</p>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="flex justify-center gap-2 mt-4">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </Carousel>

      <div className="p-6">
        <Button onClick={onComplete} className="w-full touch-target-lg">
          Get Started
        </Button>
        <button
          onClick={onComplete}
          className="w-full mt-3 text-sm text-muted-foreground touch-target"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| localStorage for persistence | IndexedDB with Dexie | 2020+ | localStorage limited to 5MB, evicted aggressively on iOS |
| CRA for React apps | Vite | 2022+ | Faster builds, better HMR, native ESM |
| Cordova for mobile | Capacitor | 2019+ | Modern, maintained, better web standard support |
| Custom dark mode | next-themes | 2021+ | Handles SSR hydration, system preference |
| Tailwind v3 | Tailwind v4 | 2024 | @tailwindcss/vite plugin, simplified config |
| Manual service workers | vite-plugin-pwa | 2021+ | Workbox integration, automatic manifest |

**Deprecated/outdated:**
- `localStorage` for anything important: Use IndexedDB (or SQLite for true iOS persistence)
- `bundledWebRuntime` in Capacitor: Removed in Capacitor 7
- Create React App: Vite is faster and more actively developed
- Manual manifest.json: vite-plugin-pwa generates it

## Open Questions

Things that couldn't be fully resolved:

1. **iOS IndexedDB Reliability with `persist()`**
   - What we know: `navigator.storage.persist()` can be called, but Safari auto-approves based on user interaction history
   - What's unclear: Exact conditions where iOS grants vs denies persistent storage in Capacitor apps
   - Recommendation: Always call it, but don't rely on it - implement backup/restore

2. **Capacitor 7 + @capacitor-community/sqlite**
   - What we know: Plugin v7.0.0 exists targeting Capacitor 7
   - What's unclear: Full stability and any remaining migration issues from v6
   - Recommendation: User decided IndexedDB - if data loss becomes problem, SQLite is the escape hatch

3. **Font Loading Performance**
   - What we know: Nunito is recommended for body text readability on mobile
   - What's unclear: Best loading strategy for Google Fonts in Capacitor (preload vs font-display)
   - Recommendation: Use `font-display: swap`, consider self-hosting fonts for offline

## Sources

### Primary (HIGH confidence)
- [Capacitor Documentation](https://capacitorjs.com/docs) - v7 requirements, iOS/Android config
- [Dexie.js Documentation](https://dexie.org/) - Database schema, live queries
- [shadcn/ui Theming](https://ui.shadcn.com/docs/theming) - CSS variables, dark mode
- [WCAG 2.5.5 Target Size](https://www.w3.org/WAI/WCAG21/Understanding/target-size.html) - 44px minimum
- [MDN StorageManager.persist()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) - Persistence API

### Secondary (MEDIUM confidence)
- [WebKit Storage Policy Updates](https://webkit.org/blog/14403/updates-to-storage-policy/) - Safari 17+ storage quotas
- [vite-plugin-pwa Guide](https://vite-pwa-org.netlify.app/guide/) - PWA configuration
- [Capacitor Storage Guide](https://capacitorjs.com/docs/guides/storage) - Storage recommendations
- [dexie-export-import](https://dexie.org/docs/ExportImport/dexie-export-import) - Backup/restore

### Tertiary (LOW confidence)
- WebSearch results for color palettes, font comparisons - used for recommendations only
- GitHub issues (#7594) for Capacitor persistent storage - shows current limitations

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Official documentation verified for all core libraries
- Architecture: HIGH - Patterns from official docs, widely used
- iOS persistence concerns: HIGH - Multiple official sources confirm the limitation
- Pitfalls: MEDIUM - Based on official docs + community experience
- Color palette: MEDIUM - Design recommendations, user decision constrains to earthy tones

**Research date:** 2026-02-04
**Valid until:** 2026-03-04 (30 days - stack is relatively stable)

---

## Critical Implementation Note

**The user decided on IndexedDB, and this is still the right choice over localStorage** (which iOS deletes even more aggressively). However, the planner MUST include:

1. A task for `navigator.storage.persist()` request on app launch
2. A task for database backup/restore functionality using dexie-export-import
3. Using Capacitor Preferences for truly persistent flags (hasCompletedOnboarding, etc.)
4. User education about backup importance (can be subtle, in settings)

This is not "nice to have" - it's essential for iOS users not losing their data.
