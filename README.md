# AlshuKL — Interactive Malaysia Travel Dossier & Route Planner

A full-stack travel planning application built for a 9-day trip across **Kuala Lumpur**, **Genting Highlands**, and **Langkawi**. Designed to replace scattered spreadsheets and static PDFs with an interactive route map, live weather forecasts, dynamic location photo carousels, and a real-time dual-currency (`INR` / `MYR`) budget calculator.

**Live Deployment:** [alshu-kl.vercel.app](https://alshu-kl.vercel.app/)

---

## Preview

### Trip Overview & Live Destination Weather
![Trip Overview and Live Weather](./docs/screenshots/hero-overview.png)

### Interactive Day-by-Day Itinerary & Route Map
![Day-by-Day Itinerary and Google Map](./docs/screenshots/itinerary-map.png)

### Stay Comparison & Activity Explorer
![Explore Stays and Activities](./docs/screenshots/stays-transit.png)

### Dynamic Couple Budget & Itemized Ledger
![Trip Budget Calculator](./docs/screenshots/budget-planner.png)

---

## Key Features

- **Day-by-Day Route & Map Workspace (`@vis.gl/react-google-maps`)**
  - Renders numbered daily stops, curated stay markers, and route polylines per region (`All`, `KL`, `Genting`, `Langkawi`) with Roadmap/Satellite switching and direct Google Maps deep links.
- **Deduplicated Multi-Image Activity Carousels (`embla-carousel-react`)**
  - Lazy-loads 3–4 landscape photos per stop using `IntersectionObserver`, complete with full-screen lightbox navigation, keyboard support, and photographer attribution.
  - Enforces a scope-isolated deduplication registry so no image repeats within a carousel or across different days/activities.
- **Cost-Aware Photo & Weather Pipeline**
  - Prioritizes cacheable free photo sources (**Unsplash API** → **Wikimedia Commons**) before falling back to **Google Places API (New)** (`searchText` + `media`), capping Places media calls and short-circuiting on quota limits to stay strictly inside free-tier limits.
  - Fetches current conditions and 5-day forecasts via **Google Maps Platform Weather API**, with browser session caching (`15 min`), CDN edge caching (`s-maxage=900`), and seasonal climate fallbacks.
- **Interactive Budget Engine & Printable Dossier**
  - Dynamically recalculates per-person and couple totals in `INR` (with live `MYR` reference toggle) whenever hotels, theme park options, transfers, custom stops, or the daily dining buffer change.
  - Persists user customizations in `localStorage` and generates a clean print/export trip dossier.

---

## Architecture & Engineering Notes

- **Dual-Runtime Backend (`server.ts` + `api/*.ts`):**  
  Core request handlers live in `server/apiHandlers.ts` and are shared between the local Express + Vite middleware dev/production server (`server.ts`) and standalone Vercel Node.js serverless endpoints (`/api/maps/config`, `/api/location-photos`, `/api/weather/summary`).
- **Concurrency Queue & Cross-Card Deduplication (`src/hooks/useLocationPhotos.ts`):**  
  Limits concurrent photo fetches (`MAX_CONCURRENT_FETCHES = 3`), normalizes URLs across query variants, and shares an excluded-URL set per scope (`slot`, `stay`, `exp`) so concurrent card loads never claim duplicate photos.
- **Security & Key Isolation:**  
  `GOOGLE_MAPS_API_KEY` and `UNSPLASH_ACCESS_KEY` stay strictly on the server (`/api/*`), while `VITE_GOOGLE_MAPS_API_KEY` is scoped for browser map rendering with HTTP referrer restrictions.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Motion
- **Maps & Carousels:** `@vis.gl/react-google-maps`, `embla-carousel-react`
- **Backend / Serverless:** Node.js (v22 native TypeScript), Express, Vercel Serverless Functions
- **APIs:** Google Maps JavaScript API, Google Weather API, Google Places API (New), Unsplash API, Wikimedia Commons API
- **Testing:** Node native test runner (`node:test`) with `tsx`

---

## Project Structure

```text
├── api/                         # Vercel serverless route wrappers
│   ├── location-photos.ts
│   ├── maps/config.ts
│   └── weather/summary.ts
├── docs/screenshots/            # Application screenshots used in documentation
├── server/
│   └── apiHandlers.ts           # Shared photo, weather, and config handlers
├── server.ts                    # Express + Vite middleware server (dev & Node prod)
└── src/
    ├── components/              # Itinerary, Map, Embla Carousel, Stays, Budget & Checklist UI
    ├── data/                    # Trip itinerary, hotel alternatives, gallery specs & assets
    ├── hooks/                   # Photo deduplication, weather caching & map key loaders
    ├── types/                   # Shared TypeScript domain interfaces
    └── utils/                   # Pure budget calculator and weather parser + unit tests
```

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and add your keys:

```bash
cp .env.example .env
```

| Variable | Scope | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_GOOGLE_MAPS_API_KEY` | Client | Yes (for live map) | Renders interactive Google Map routes & pins |
| `GOOGLE_MAPS_API_KEY` | Server | Optional | Powers `/api/weather/summary` and Places fallback in `/api/location-photos` |
| `UNSPLASH_ACCESS_KEY` | Server | Optional | Adds Unsplash results ahead of Wikimedia Commons fallback |

> **Tip:** If you restrict `VITE_GOOGLE_MAPS_API_KEY` to HTTP referrers in Google Cloud, use a separate API-restricted server key (with no referrer restriction) for `GOOGLE_MAPS_API_KEY`.

### 3. Run the app

```bash
npm run dev
```

The app and `/api/*` endpoints will run on `http://localhost:3000`.

### 4. Build, typecheck, and run tests

```bash
# Typecheck
npm run lint

# Run unit tests (budget calculations, weather parsing, photo deduplication)
npx tsx --test src/hooks/useLocationPhotos.test.ts src/utils/budget.test.ts src/utils/weather.test.ts

# Production build & Node server
npm run build
NODE_ENV=production npm start
```
