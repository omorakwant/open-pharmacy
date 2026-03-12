# Pharmacie Garde MA – Setup

## Quick start (run the app)

```bash
# Use Node 20 if your system Node is old (e.g. on goinfre):
export NVM_DIR="/goinfre/odahriz/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" && nvm use 20

# Start the app (Turbopack avoids chunk load timeouts)
npm run dev:turbo
```

Then open **http://localhost:3000** (or the port shown in the terminal). To connect real data, run `npx convex dev` once to link a Convex project and seed via the dashboard.

---

## Prerequisites

- **Node.js 20+** (required for Convex CLI; Next.js needs 18+)
- npm (or pnpm/yarn)

If your system Node is too old (e.g. 12), use nvm **on a disk with space** (e.g. goinfre):

```bash
# Use nvm installed on goinfre (avoids full /home disk)
export NVM_DIR="/goinfre/odahriz/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm install 20
nvm use 20
```

## 1. Install dependencies

From the project root, run:

```bash
npm install
```

This installs:

- **Next.js 14+** – React framework (App Router)
- **Tailwind CSS** – Styling
- **lucide-react** – Icons
- **react-leaflet** & **leaflet** – Map (with `@types/leaflet` for TypeScript)
- **Convex** – Backend and database
- **@convex-dev/geospatial** – Location-based queries
- **cheerio** – Scraping (used in Convex actions)

To install packages individually:

```bash
npm install next@14 react react-dom
npm install tailwindcss postcss autoprefixer
npm install lucide-react
npm install leaflet react-leaflet
npm install -D @types/leaflet
npm install convex @convex-dev/geospatial
npm install cheerio
```

## 2. Convex setup (connect to your Convex account)

**You must use Node 18+** (e.g. `nvm use 20`) before running Convex CLI.

1. In a **terminal** (interactive, so you can complete login):

   ```bash
   # If your default Node is old (e.g. 12), use nvm first:
   export NVM_DIR="/goinfre/odahriz/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
   nvm use 20

   # Link this repo to your Convex account (opens browser to log in)
   npm run convex:link
   # or: npx convex dev --configure=new
   ```

2. When prompted:
   - **Log in or sign up** in the browser window that opens.
   - Choose **Create a new project** or **Link an existing project**.
   - Convex will write `NEXT_PUBLIC_CONVEX_URL` into `.env.local` and push your schema/functions.

3. If you didn’t use `convex dev`, create `.env.local` manually:

   ```bash
   cp .env.local.example .env.local
   ```

   Set `NEXT_PUBLIC_CONVEX_URL` to your deployment URL from the [Convex dashboard](https://dashboard.convex.dev) (e.g. `https://your-deployment.convex.cloud`).

## 3. Seed test data

The app uses **mock data** (3 pharmacies in Morocco) until real scraping is wired.

- **Option A – Convex Dashboard**  
  In the Convex dashboard, go to **Functions**, find `internal.scraper.runScraper`, and run it once (no arguments). This inserts the 3 dummy pharmacies and their geospatial points.

- **Option B – Cron**  
  The weekly cron will also run the scraper; for immediate data, use Option A.

## 4. Run the app

1. Start Convex (if not already):

   ```bash
   npx convex dev
   ```

2. In another terminal, start Next.js:

   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000), allow location when prompted, and use **“Find Nearest Open Pharmacy”** to see the map and list.

## Environment variables

| Variable                  | Description                          |
|---------------------------|--------------------------------------|
| `NEXT_PUBLIC_CONVEX_URL`  | Convex deployment URL (from dashboard) |

## Project structure (relevant files)

- **Backend (Convex)**  
  - `convex/convex.config.ts` – Geospatial component  
  - `convex/schema.ts` – `pharmacies` table  
  - `convex/geospatialIndex.ts` – Geospatial index wrapper  
  - `convex/pharmacies.ts` – `getNearestOpen` query, `insertPharmacyFromScraper` mutation  
  - `convex/scraper.ts` – Scraper action (mock upsert)  
  - `convex/crons.ts` – Weekly cron for scraper  

- **Frontend**  
  - `app/layout.tsx` – Root layout, Convex provider  
  - `app/page.tsx` – Main UI (hero + result with map and list)  
  - `components/Map.tsx` – Leaflet map (dynamic import, no SSR)  
  - `components/PharmacyCard.tsx` – Pharmacy card (distance, call, directions)  
  - `components/ConvexClientProvider.tsx` – Convex React client  

## Design system (Tailwind)

- **Primary:** deep teal (`bg-teal-700`, `text-teal-700`)  
- **Accent / CTA:** warm orange (`bg-orange-500`)  
- **Backgrounds:** `bg-gray-50`, `bg-gray-100`  
- **Cards:** `rounded-2xl`, `shadow-md`  
- **Buttons:** `rounded-full`, `shadow-md`  
