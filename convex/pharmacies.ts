import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { geospatial } from "./geospatialIndex";

const MAX_DISTANCE_METERS = 10_000; // 10 km
const MAX_RESULTS = 20;

/** Approximate distance in meters between two WGS84 points (haversine). */
function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6_371_000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Find nearest open pharmacies within 10km of the given point.
 * Uses @convex-dev/geospatial for location-based search, then loads full pharmacy docs.
 */
export const getNearestOpen = query({
  args: {
    lat: v.number(),
    lng: v.number(),
  },
  handler: async (ctx, { lat, lng }) => {
    const nearest = await geospatial.nearest(ctx, {
      point: { latitude: lat, longitude: lng },
      limit: MAX_RESULTS,
      maxDistance: MAX_DISTANCE_METERS,
      filter: (q) => q.eq("isOnDuty", true),
    });

    const pharmacies = await Promise.all(
      nearest.map(async (result) => {
        const pharmacy = await ctx.db.get(result.key);
        if (!pharmacy) return null;
        const dist =
          typeof (result as { distance?: number }).distance === "number"
            ? (result as { distance: number }).distance
            : distanceMeters(lat, lng, pharmacy.lat, pharmacy.lng);
        return { ...pharmacy, _id: result.key, distanceMeters: dist };
      })
    );

    return pharmacies.filter((p): p is NonNullable<typeof p> => p !== null);
  },
});

/**
 * Internal mutation: insert or replace a pharmacy and its geospatial point.
 * Used by the scraper action to seed/update data.
 */
export const insertPharmacyFromScraper = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    phone: v.string(),
    isOnDuty: v.boolean(),
    lat: v.number(),
    lng: v.number(),
    closingTime: v.string(),
  },
  handler: async (ctx, doc) => {
    const id = await ctx.db.insert("pharmacies", doc);
    await geospatial.insert(
      ctx,
      id,
      { latitude: doc.lat, longitude: doc.lng },
      { isOnDuty: doc.isOnDuty },
      0 // sortKey unused for nearest search
    );
    return id;
  },
});
