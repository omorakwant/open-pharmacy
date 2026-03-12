"use node";

import * as cheerio from "cheerio";
import { internalAction } from "./_generated/server";
import { api } from "./_generated/api";

// =============================================================================
// CONFIGURATION — Change this to the actual Moroccan pharmacy directory URL
// =============================================================================
const TARGET_DIRECTORY_URL =
  "https://example.com/morocco-pharmacies-de-garde"; // TODO: Replace with real directory URL

/** User-Agent for Nominatim. Required: Nominatim blocks requests without one. */
const NOMINATIM_USER_AGENT = "PharmacieGardeMA/1.0";

/** Minimum delay in ms between Nominatim requests (they allow 1 request/second). */
const GEOCODE_DELAY_MS = 1000;

/** Default closing time when the scraped page doesn't provide it. */
const DEFAULT_CLOSING_TIME = "23:00";

// =============================================================================
// TYPES
// =============================================================================
type ScrapedPharmacy = {
  name: string;
  address: string;
  phone: string;
  /** Optional: extract from HTML (e.g. .city, .ville) for better geocoding. */
  city?: string;
  /** Optional: extract from HTML if the directory lists closing time. */
  closingTime?: string;
};

type GeocodedPharmacy = ScrapedPharmacy & {
  lat: number;
  lng: number;
};

// =============================================================================
// STEP 1: FETCH & PARSE
// =============================================================================

/**
 * Fetches the target directory page and parses it with Cheerio.
 * Returns an array of raw pharmacy entries (name, address, phone).
 *
 * IMPORTANT — SELECTOR CUSTOMIZATION:
 * The selectors below are placeholders. When you inspect the real HTML of your
 * chosen Moroccan directory site, you MUST update them to match the actual DOM.
 *
 * How to find the right selectors:
 * 1. Open the directory URL in a browser.
 * 2. Right-click a pharmacy listing → "Inspect" (or Inspect Element).
 * 3. Identify the repeating container (e.g. a <div>, <article>, or <li>) that
 *    wraps each pharmacy. That becomes the "card" selector (e.g. .pharmacy-card).
 * 4. Inside one container, find the elements for:
 *    - Pharmacy name (e.g. .name, h2, .title, or a data attribute).
 *    - Full address (e.g. .address, .adresse, [itemprop="address"], or a <p>).
 *    - Phone (e.g. .phone, .tel, a[href^="tel:"], or .numero).
 * 5. Replace the selectors in this function with the ones that match your HTML.
 *
 * Examples of alternative selector patterns you might need:
 *   - Card:  ".pharmacy-card"  or  ".listing-item"  or  "article.pharmacy"  or  "table tbody tr"
 *   - Name:  ".name"  or  "h2"  or  ".pharmacy-name"  or  "td:nth-child(1)"
 *   - Address: ".address"  or  ".adresse"  or  "[itemprop='address']"  or  "td:nth-child(2)"
 *   - Phone:   ".phone"  or  "a[href^='tel:']"  or  ".tel"  or  "td:nth-child(3)"
 *
 * If the site uses tables: use $('table tbody tr') and then $(row).find('td:nth-child(1)') etc.
 * If the site uses list items: use $('ul.pharmacies li') and then .find() for name/address/phone.
 */
async function fetchAndParsePharmacies(): Promise<ScrapedPharmacy[]> {
  const response = await fetch(TARGET_DIRECTORY_URL, {
    headers: {
      "User-Agent": NOMINATIM_USER_AGENT,
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Directory fetch failed: ${response.status} ${response.statusText} for ${TARGET_DIRECTORY_URL}`
    );
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  const pharmacies: ScrapedPharmacy[] = [];

  // -------------------------------------------------------------------------
  // CHANGE THIS: Replace ".pharmacy-card" with the selector that matches each
  // pharmacy listing container on your target site (e.g. ".listing-item",
  // "table tbody tr", "article.pharmacy", etc.).
  // -------------------------------------------------------------------------
  const cardSelector = ".pharmacy-card";
  $(cardSelector).each((_index, element) => {
    const $card = $(element);

    // -----------------------------------------------------------------------
    // CHANGE THIS: Replace ".name" with the selector for the pharmacy name
    // inside each card (e.g. "h2", ".pharmacy-name", "td:first-child", etc.).
    // -----------------------------------------------------------------------
    const name =
      $card.find(".name").first().text().trim() ||
      $card.find("h2").first().text().trim();
    if (!name) return; // skip empty entries

    // -----------------------------------------------------------------------
    // CHANGE THIS: Replace ".address" with the selector for the full address
    // (e.g. ".adresse", "[itemprop='address']", "td:nth-child(2)", etc.).
    // -----------------------------------------------------------------------
    const address =
      $card.find(".address").first().text().trim() ||
      $card.find(".adresse").first().text().trim();
    if (!address) return;

    // -----------------------------------------------------------------------
    // CHANGE THIS: Replace ".phone" with the selector for the phone number
    // (e.g. "a[href^='tel:']", ".tel", ".numero", "td:nth-child(3)", etc.).
    // If phone is inside an <a href="tel:...">, use .text() or .attr('href').
    // -----------------------------------------------------------------------
    const phoneEl = $card.find(".phone").first();
    const phone =
      phoneEl.attr("href")?.replace(/^tel:/i, "").trim() ||
      phoneEl.text().trim() ||
      $card.find("a[href^='tel:']").first().text().trim();

    // -----------------------------------------------------------------------
    // OPTIONAL: If the directory shows city/ville, add a selector (e.g. .city)
    // for better Nominatim results. Example: $card.find(".city").first().text().trim()
    // -----------------------------------------------------------------------
    const city: string | undefined = undefined;

    // -----------------------------------------------------------------------
    // OPTIONAL: If the directory shows closing time, add a selector here and
    // pass it through. Otherwise we use DEFAULT_CLOSING_TIME when upserting.
    // Example: const closingTime = $card.find(".closing-time").first().text().trim();
    // -----------------------------------------------------------------------
    const closingTime: string | undefined = undefined;

    pharmacies.push({
      name,
      address,
      phone: phone || "—", // allow missing phone with placeholder
      city,
      closingTime,
    });
  });

  return pharmacies;
}

// =============================================================================
// STEP 2: FREE GEOCODING (Nominatim)
// =============================================================================

/**
 * Geocodes an address in Morocco using OpenStreetMap Nominatim (free, no key).
 *
 * CRITICAL: We send a custom User-Agent. Nominatim's usage policy requires it
 * and blocks requests without one.
 *
 * Rate limit: Nominatim allows 1 request per second. The caller is responsible
 * for waiting GEOCODE_DELAY_MS between calls (see runScraper).
 */
async function geocodeAddress(
  address: string,
  city: string
): Promise<{ lat: number; lng: number } | null> {
  const encodedAddress = encodeURIComponent(address);
  const encodedCity = encodeURIComponent(city || "");
  const query = encodedCity ? `${encodedAddress}+${encodedCity}+Morocco` : `${encodedAddress}+Morocco`;
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "User-Agent": NOMINATIM_USER_AGENT,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    console.warn(`Nominatim error ${response.status} for: ${address}`);
    return null;
  }

  const data = (await response.json()) as Array<{
    lat?: string;
    lon?: string;
  }>;
  if (!Array.isArray(data) || data.length === 0) return null;

  const first = data[0];
  const lat = first.lat != null ? parseFloat(first.lat) : NaN;
  const lng = first.lon != null ? parseFloat(first.lon) : NaN;
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  return { lat, lng };
}

/** Delay for rate limiting (1 request per second to Nominatim). */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// =============================================================================
// STEP 3: DATABASE UPDATE (Scraper entry point)
// =============================================================================

/**
 * Internal action: run by cron only; not exposed to clients.
 * 1. Fetches and parses the directory HTML with Cheerio.
 * 2. Geocodes each pharmacy (with 1s delay between Nominatim calls).
 * 3. Filters out failed geocodes and upserts the rest via internal mutation.
 */
export const runScraper = internalAction({
  args: {},
  handler: async (ctx) => {
    const scraped = await fetchAndParsePharmacies();
    const geocoded: GeocodedPharmacy[] = [];
    let delayBeforeNext = 0;

    for (const pharmacy of scraped) {
      // Rate limit: wait 1 second between Nominatim requests
      if (delayBeforeNext > 0) await delay(delayBeforeNext);
      delayBeforeNext = GEOCODE_DELAY_MS;

      const coords = await geocodeAddress(
        pharmacy.address,
        pharmacy.city ?? ""
      );
      if (!coords) continue; // skip if geocoding failed

      geocoded.push({
        ...pharmacy,
        lat: coords.lat,
        lng: coords.lng,
      });
    }

    let upserted = 0;
    for (const pharmacy of geocoded) {
      await ctx.runMutation(api.pharmacies.insertPharmacyFromScraper, {
        name: pharmacy.name,
        address: pharmacy.address,
        phone: pharmacy.phone,
        isOnDuty: true,
        lat: pharmacy.lat,
        lng: pharmacy.lng,
        closingTime: pharmacy.closingTime ?? DEFAULT_CLOSING_TIME,
      });
      upserted += 1;
    }

    return {
      scraped: scraped.length,
      geocoded: geocoded.length,
      upserted,
    };
  },
});
