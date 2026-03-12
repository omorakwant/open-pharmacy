# Project Overview: Open Pharmacy Morocco

## The Problem
In Morocco, finding a "pharmacie de garde" (on-duty pharmacy) during nights, weekends, or holidays is difficult. Users usually have to rely on fragmented websites, static PDFs, or physically driving to a closed pharmacy to read a paper schedule taped to the door.

## The Solution
A fast, mobile-first web application where a user clicks one button ("Find Nearest Open Pharmacy"), the app grabs their current GPS location, and immediately displays the closest open pharmacies on an interactive map.

## Core Architecture
- **Frontend:** Next.js application providing the UI, requesting location permissions, and rendering a Leaflet map.
- **Backend/DB:** Convex handles the database and real-time client sync.
- **Data Ingestion:** Because there is no official API, a Convex Action runs as a weekly Cron Job. It uses Cheerio to scrape public Moroccan pharmacy directory websites, extracts the on-duty schedules, and upserts them into the Convex database.
- **Location Engine:** The `@convex-dev/geospatial` component indexes pharmacy coordinates and handles the distance calculations to find the nearest points to the user.

## Current Focus
Developing a robust data pipeline. The priority is ensuring the web scraper correctly parses Moroccan web directories (which may contain messy HTML, French/Arabic text, and inconsistent formatting) and accurately maps addresses to coordinates before inserting them into Convex.