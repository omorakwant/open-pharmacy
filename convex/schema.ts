import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Main application schema.
 * The @convex-dev/geospatial component manages its own tables internally.
 */
export default defineSchema({
  pharmacies: defineTable({
    name: v.string(),
    address: v.string(),
    phone: v.string(),
    isOnDuty: v.boolean(),
    lat: v.number(),
    lng: v.number(),
    closingTime: v.string(),
  }),
});
