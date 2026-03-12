/**
 * Minimal stub so the project compiles before running `npx convex dev`.
 * Replace with real generated output by running `npx convex dev`.
 */
import type { FunctionReference } from "convex/server";

export declare const api: {
  pharmacies: {
    getNearestOpen: FunctionReference<"query", "public", { lat: number; lng: number }>;
    insertPharmacyFromScraper: FunctionReference<"mutation", "public", Record<string, unknown>>;
  };
};

export declare const internal: {
  scraper: {
    runScraper: FunctionReference<"action", "internal">;
  };
};

export declare const components: {
  geospatial: any;
};
