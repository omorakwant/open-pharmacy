# Pharmacie Garde MA

A mobile-first web app to find the nearest **pharmacie de garde** (on-duty pharmacy) in Morocco. One tap gets your location and shows the closest open pharmacies on an interactive map.

## The Problem

In Morocco, finding an on-duty pharmacy at night, on weekends, or on holidays is difficult. People often rely on scattered websites, static PDFs, or driving to a closed pharmacy to read a paper schedule on the door.

## The Solution

- User taps **“Find Nearest Open Pharmacy”** and grants location access.
- The app uses GPS to find open pharmacies within 10 km.
- Results appear on a **Leaflet map** (your position + pharmacy pins) and in a **scrollable list** with distance, address, phone, and buttons to **Call** or **Get directions**.

## Tech Stack

| Layer           | Technology |
|----------------|------------|
| **Frontend**   | Next.js 14 (App Router), React, Tailwind CSS, React-Leaflet |
| **Backend**    | [Convex](https://convex.dev) (database, real-time, serverless functions) |
| **Location**   | `@convex-dev/geospatial` for nearest-neighbor search |
| **Data**       | Convex Action (Node) scrapes Moroccan pharmacy directories with Cheerio, geocodes with Nominatim, upserts into Convex |

## Features

- **One-tap search** – Get your location and see nearest open pharmacies.
- **Map view** – Your position (blue pulsing pin) and pharmacy locations (green pins); map auto-fits bounds.
- **List view** – Cards with distance, address, closing time, **Call** and **Get directions** (Google Maps).
- **Scraper** – Weekly cron (or manual run) scrapes a directory, geocodes addresses, and updates the database. See `convex/scraper.ts` and adjust selectors for your target site.

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout, Convex provider
│   ├── page.tsx            # Main UI (hero → map + list)
│   └── globals.css          # Tailwind + map marker styles
├── components/
│   ├── ConvexClientProvider.tsx
│   ├── Map.tsx             # Leaflet map (dynamic, no SSR)
│   └── PharmacyCard.tsx     # Pharmacy card (distance, call, directions)
├── convex/
│   ├── schema.ts           # pharmacies table
│   ├── pharmacies.ts       # getNearestOpen query, insertPharmacyFromScraper
│   ├── scraper.ts           # Scrape directory + geocode + upsert
│   ├── geospatialIndex.ts  # Geospatial index for Convex
│   └── crons.ts            # Weekly scraper cron
├── scripts/
│   └── convex-link.sh      # Link project to Convex (interactive)
├── SETUP.md                 # Full setup and run instructions
└── CONNECT-CONVEX.md        # How to connect to your Convex account
```

## Quick Start

1. **Clone and install**
   ```bash
   git clone https://github.com/omorakwant/open-pharmacy.git
   cd open-pharmacy
   npm install
   ```

2. **Connect Convex** (one-time)  
   See **[CONNECT-CONVEX.md](./CONNECT-CONVEX.md)**. Either run `npm run convex:link` in an interactive terminal or connect via the [Convex dashboard](https://dashboard.convex.dev) and set `NEXT_PUBLIC_CONVEX_URL` in `.env.local`.

3. **Seed data**  
   In the Convex dashboard, run the function `internal.scraper.runScraper` once to insert test pharmacies (or wait for the weekly cron).

4. **Run the app**
   ```bash
   npm run dev:turbo
   ```
   Open [http://localhost:3000](http://localhost:3000), allow location, and tap **Find Nearest Open Pharmacy**.

For detailed setup (Node version, Convex, env vars), see **[SETUP.md](./SETUP.md)**.

## Scripts

| Command              | Description |
|----------------------|-------------|
| `npm run dev:turbo`  | Start Next.js with Turbopack |
| `npm run convex:link`| Link this repo to your Convex account (interactive) |
| `npm run convex:dev` | Run Convex dev server (watch + push) |
| `npm run convex:push`| Deploy Convex backend (use with `CONVEX_DEPLOY_KEY`) |
| `npm run build`      | Production build |
| `npm run start`      | Run production server |

## Environment

- **`NEXT_PUBLIC_CONVEX_URL`** – Convex deployment URL (required). Get it from the [Convex dashboard](https://dashboard.convex.dev) after creating or linking a project.
- **`CONVEX_DEPLOY_KEY`** – Optional; used for non-interactive deploys (e.g. CI or `npm run convex:push`).

Copy `.env.local.example` to `.env.local` and fill in your values. Do not commit `.env.local`.

## License

Private / unlicensed. Use and modify as needed for the project.
