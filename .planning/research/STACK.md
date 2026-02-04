# Stack Research

**Domain:** Mobile-first food/health tracking PWA
**Researched:** 2026-02-04
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **React** | 19.2.x | UI framework | React 19 is the current stable version (released Dec 2024) with Actions API for async operations, stable Server Components, and new hooks (useActionState, useFormStatus). Mobile-first PWAs benefit from React's component model and large ecosystem. |
| **TypeScript** | 5.8.x | Type safety | TypeScript 5.8 (released Feb 2025) is the latest stable with optimized build times and enhanced watch mode—critical for developer experience. React 19 has excellent TypeScript support. |
| **Vite** | 7.3.x | Build tool | Vite 7 (current stable) provides near-instant startup and lightning-fast HMR. Vite's react-ts template includes pre-configured ESLint and TypeScript. Perfect for PWA development with plugin ecosystem. |
| **vite-plugin-pwa** | 0.17+ | PWA capabilities | Zero-config PWA plugin for Vite. Handles service worker generation, manifest creation, and offline support. Integrates Workbox for caching strategies. Requires Vite 5+ and Node 16+. **Use registerType: 'autoUpdate'** for seamless updates. |
| **Zustand** | 5.x | State management | Lightweight (minimal bundle size), hook-based API with no Provider boilerplate. Built-in **persist middleware** for localStorage integration—perfect for local-first apps. In 2025, developers are ditching Redux for Zustand due to simplicity and performance. |
| **Tailwind CSS** | 4.x | Styling | Mobile-first by design—unprefixed utilities apply to all screens, prefixed utilities apply at breakpoints and up. Tree-shakable, minimal runtime. Consider **Konsta UI** for pre-built mobile components if needed. |

### Data & Storage

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **localStorage** | Native | Simple key-value storage | Via Zustand persist middleware. Perfect for app state (settings, streaks). Synchronous, works in service workers. Chrome allows 80% of disk space for PWAs. |
| **IndexedDB** | Native (via wrapper) | Structured data storage | For weight history, food logs, reflections. Use Cache Storage API for static assets. IndexedDB provides searchable NoSQL-like storage for time-series data. |
| **Dexie.js** | 4.x | IndexedDB wrapper | **Highly recommended** over raw IndexedDB. Promise-based API, schema migrations, versioning. **dexie-react-hooks** provides `useLiveQuery()` for reactive database queries. Used by 100,000+ projects. Kick-ass performance with bulk operations. |

**Alternative:** idb-keyval (ultra-minimal key-value store) if you don't need Dexie's query capabilities.

### Charts & Visualization

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Recharts** | 2.x | Weight trend graphs | Specifically designed for React with composable components. SVG rendering (10.5M weekly downloads vs Chart.js 5.9M). Better React integration than Chart.js. Ideal for line charts and trend visualization. Easy customization via composition. |

**Alternative:** Chart.js via react-chartjs-2 if you need Canvas rendering for performance with massive datasets (not likely for this use case).

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **date-fns** | 4.x | Date formatting | Lightweight, modular (tree-shakable), 200+ functions. Import only what you need. Use for daily log dates, streak calculations, reflection timestamps. 100% TypeScript. |
| **lucide-react** | 0.562+ | Icons | Lightweight SVG icons (1000+ icons), highly optimized. Accepts SVG attributes as props for easy customization. Active maintenance, 9000+ projects using it. |
| **React Router** | 7.x | Client-side routing | Standard for React SPA routing. Type-safe with TypeScript. Simple for PWA use case (home, logs, weight, reflections, settings). **Note:** TanStack Router is emerging but has PWA compatibility issues with vite-plugin-pwa. |

### Data Export

| Approach | Purpose | Implementation |
|----------|---------|----------------|
| **DIY Blob export** | CSV/JSON download | Use `Blob` + `URL.createObjectURL()` for zero-dependency export. Minimal bundle size. Perfect for exporting food logs and weight data. |

**Alternative libraries:** react-export-json-csv, react-json-to-csv if you prefer component-based approach (adds minimal dependencies).

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **ESLint** | Linting | ESLint 9 uses flat config (eslint.config.js). Vite react-ts template includes pre-configured ESLint. Use with TypeScript parser. |
| **Prettier** | Code formatting | Install `eslint-plugin-prettier` and `eslint-config-prettier` for ESLint 9 integration. Configure in eslint.config.js flat config format. |
| **Vitest** | Testing | Vite-native testing framework. Faster than Jest with HMR support. Use with @testing-library/react and jsdom for component testing. Browser mode for PWA-specific testing. |
| **@testing-library/react** | Component testing | Standard for React testing. Works seamlessly with Vitest. Use @testing-library/user-event for interaction testing. |
| **Lighthouse** | PWA auditing | Built into Chrome DevTools. Test PWA score, performance, accessibility. Critical for validating mobile-first design and offline functionality. |

## Installation

```bash
# Create Vite project with React + TypeScript
npm create vite@latest handful-food-tracker -- --template react-ts
cd handful-food-tracker

# Core dependencies
npm install zustand dexie dexie-react-hooks recharts date-fns lucide-react react-router-dom

# PWA
npm install -D vite-plugin-pwa workbox-window

# Styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Dev dependencies (if not included)
npm install -D @types/node
npm install -D eslint-plugin-prettier eslint-config-prettier prettier
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @testing-library/user-event
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Zustand** | Redux Toolkit | Only if you have enterprise-grade predictability requirements or team already knows Redux. Redux adds significant boilerplate for this use case. |
| **Zustand** | React Context + useReducer | If you want zero dependencies for state. But you'll need to manually implement localStorage persistence. |
| **Dexie.js** | idb-keyval | If you only need simple key-value storage with no queries. idb-keyval is more minimal but less powerful. |
| **Recharts** | Chart.js (react-chartjs-2) | If you need Canvas rendering for extreme performance (millions of data points). Weight tracking doesn't need this. |
| **React Router** | TanStack Router | If you need cutting-edge type-safe routing with search params. **Avoid for now:** PWA compatibility issues with vite-plugin-pwa in Vite 6. |
| **localStorage** | IndexedDB for everything | If you have complex relational data. For this app, use localStorage for simple state, IndexedDB for structured logs. |
| **date-fns** | Moment.js | **Never.** Moment.js is deprecated and unmaintained. date-fns is modular and tree-shakable. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Create React App (CRA)** | Deprecated, slow builds, outdated tooling. CRA is no longer maintained. | **Vite** with react-ts template. Vite is 10-100x faster. |
| **Moment.js** | Unmaintained since 2020, massive bundle size (71KB), not tree-shakable. | **date-fns** (modular, maintained, 100% TypeScript). |
| **Redux (plain)** | Too much boilerplate for simple local-first PWA. Only Redux Toolkit is acceptable if you must use Redux. | **Zustand** with persist middleware. |
| **Emotion/Styled Components** | Runtime CSS-in-JS adds performance overhead. Mobile-first apps need minimal runtime costs. | **Tailwind CSS** (zero runtime, build-time styles). |
| **localStorage for large datasets** | Synchronous API blocks main thread. 5-10MB limit. Not suitable for querying. | **IndexedDB** (via Dexie.js) for food logs and weight history. |
| **Raw IndexedDB API** | Extremely verbose callback-based API. Hard to maintain. | **Dexie.js** for promise-based API and React hooks. |

## Stack Patterns by Variant

**If you need offline-first with sync later:**
- Add Dexie.Observable + backend sync layer
- Consider RxDB if you need complex multi-directional sync
- **This app doesn't need sync** (local-only with export)

**If you need native mobile app:**
- Add Capacitor to package PWA as iOS/Android app
- Access device features (file storage, push notifications)
- Same codebase as PWA—just adds native wrapper

**If you need server-side features:**
- Consider TanStack Start (full-stack React framework)
- **Not needed for this app** (local-only, no backend)

**If you need complex state machines:**
- Add XState for finite state machines
- **Not needed for this app** (simple CRUD operations)

## PWA-Specific Configurations

### vite-plugin-pwa Setup (vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'Handful Food Tracker',
        short_name: 'Handful',
        description: 'Mindful eating tracker using handfuls',
        theme_color: '#8B7355', // Warm earth tone
        background_color: '#F5F1ED',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        // Cache-first strategy for static assets
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ]
})
```

### Zustand with localStorage Persistence

```typescript
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface AppState {
  dailyHandfuls: number
  currentStreak: number
  incrementHandfuls: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      dailyHandfuls: 0,
      currentStreak: 0,
      incrementHandfuls: () => set({ dailyHandfuls: get().dailyHandfuls + 1 })
    }),
    {
      name: 'handful-app-storage', // localStorage key
      storage: createJSONStorage(() => localStorage) // explicit but this is default
    }
  )
)
```

### Dexie.js Database Schema

```typescript
import Dexie, { Table } from 'dexie'

export interface FoodLog {
  id?: number
  date: string
  handfuls: number
  type: 'normal' | 'junk' | 'healthy'
  hungerLevel: number
  timestamp: number
}

export interface WeightEntry {
  id?: number
  date: string
  weight: number
  timestamp: number
}

export class HandfulDB extends Dexie {
  foodLogs!: Table<FoodLog>
  weightEntries!: Table<WeightEntry>

  constructor() {
    super('HandfulDB')
    this.version(1).stores({
      foodLogs: '++id, date, timestamp',
      weightEntries: '++id, date, timestamp'
    })
  }
}

export const db = new HandfulDB()
```

### Mobile-First Tailwind Config

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          50: '#FAF7F4',
          100: '#F5F1ED',
          200: '#E8DED4',
          300: '#D4C4B5',
          400: '#B8A089',
          500: '#8B7355', // Primary warm earth tone
          600: '#6D5940',
          700: '#4F412E',
          800: '#32291D',
          900: '#1A150F',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '16px', // Rounded cards per design spec
      }
    },
  },
  plugins: [],
}
```

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| vite-plugin-pwa@0.17+ | Vite 5+, Node 16+ | Requires Workbox v7 which needs Node 16+. Vite 7 is fully compatible. |
| React 19.2.x | TypeScript 5.8+ | Excellent TypeScript support in React 19. Use @types/react@19+ |
| Zustand 5.x | React 18+ and 19+ | Works seamlessly with React 19 hooks. |
| Dexie 4.x | React 19 | Use dexie-react-hooks with React 19. useLiveQuery works with React 19 concurrent features. |
| Recharts 2.x | React 18+ and 19+ | Fully compatible with React 19. |
| React Router 7.x | React 19 | React Router 7 is optimized for React 19. |
| Vitest 3.x | Vite 6+ | Vitest 3 works with Vite 6 and 7. Use with @testing-library/react@16+ for React 19. |

## Mobile-First Best Practices

1. **Touch targets:** Minimum 44x44px (Tailwind: p-3, min-h-[44px])
2. **Viewport meta:** `<meta name="viewport" content="width=device-width, initial-scale=1">`
3. **Font sizes:** Minimum 16px to prevent zoom on iOS (Tailwind: text-base)
4. **Safe areas:** Use `env(safe-area-inset-*)` for iOS notch
5. **Performance:** Lighthouse score 90+ (test with Chrome DevTools)
6. **Offline:** Cache-first for static assets, IndexedDB for data
7. **Install prompt:** Handle beforeinstallprompt event for A2HS (Add to Home Screen)

## PWA Manifest Requirements

- name, short_name, icons (192x192, 512x512)
- theme_color, background_color
- display: 'standalone' (for app-like experience)
- start_url: '/' (landing page)
- scope: '/' (all pages in PWA)

## Caching Strategy

| Resource Type | Strategy | Rationale |
|---------------|----------|-----------|
| **App shell** (HTML, CSS, JS) | Precache | Instant offline access to core app |
| **Images, fonts** | Cache-first | Rarely change, improve perceived performance |
| **API calls** | N/A | No backend for this app |
| **User data** | IndexedDB | Not in HTTP cache—use Dexie.js |

## Sources

### Core Technologies
- [React Versions](https://react.dev/versions) — React 19 current stable
- [TypeScript 5.8 Release Notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html) — Latest features
- [Vite Releases](https://vite.dev/releases) — Vite 7 current version
- [Vite PWA Plugin](https://vite-pwa-org.netlify.app/) — Official documentation

### State Management & Storage
- [Zustand Persist Documentation](https://zustand.docs.pmnd.rs/middlewares/persist) — Official persist middleware
- [React State Management 2025](https://www.developerway.com/posts/react-state-management-2025) — Zustand vs Redux trends
- [Dexie.js Documentation](https://dexie.org/) — Official docs with React hooks
- [PWA Offline Storage](https://web.dev/learn/pwa/offline-data) — Web.dev official guide

### Charts & UI
- [Best React Chart Libraries 2025](https://blog.logrocket.com/best-react-chart-libraries-2025/) — Recharts vs alternatives (MEDIUM confidence)
- [Lucide React](https://lucide.dev/guide/packages/lucide-react) — Official documentation
- [Tailwind CSS Responsive Design](https://tailwindcss.com/docs/responsive-design) — Mobile-first approach

### Development Tools
- [Setting Up ESLint 9 with React 19](https://javascript.plainenglish.io/setting-up-eslint-and-prettier-in-a-react-19-project-with-vite-using-eslint-9-326147501971) — Flat config guide
- [Vitest Component Testing](https://vitest.dev/guide/browser/component-testing) — Official guide

### PWA Best Practices
- [How to Build a PWA with React in 2025](https://beadaptify.com/blog/how-to-build-a-progressive-web-app-with-react/) — Comprehensive guide (MEDIUM confidence)
- [PWA Offline Functionality Checklist](https://www.zeepalm.com/blog/pwa-offline-functionality-caching-strategies-checklist) — Caching strategies (MEDIUM confidence)

---
*Stack research for: Handful Food Tracker (mobile-first PWA)*
*Researched: 2026-02-04*
*Confidence: HIGH (verified with official documentation and Context7 where available)*
