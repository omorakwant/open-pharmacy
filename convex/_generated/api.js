/**
 * Minimal stub. Run `npx convex dev` to generate the real api.
 * Uses makeFunctionReference so useQuery/useMutation accept these at runtime.
 */
const { makeFunctionReference } = require("convex/server");

const api = {
  pharmacies: {
    getNearestOpen: makeFunctionReference("pharmacies:getNearestOpen"),
    insertPharmacyFromScraper: makeFunctionReference("pharmacies:insertPharmacyFromScraper"),
  },
};
const internal = {
  scraper: {
    runScraper: {}, // only used by crons on Convex backend (real codegen there)
  },
};
const components = { geospatial: {} };
module.exports = { api, internal, components };
