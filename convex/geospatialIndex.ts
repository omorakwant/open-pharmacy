import { GeospatialIndex } from "@convex-dev/geospatial";
import { Id } from "./_generated/dataModel";
import { components } from "./_generated/api";

/**
 * Geospatial index for pharmacy locations.
 * Keys are pharmacy document IDs; filter by isOnDuty at query time.
 */
export const geospatial = new GeospatialIndex<
  Id<"pharmacies">,
  { isOnDuty: boolean }
>(components.geospatial);
