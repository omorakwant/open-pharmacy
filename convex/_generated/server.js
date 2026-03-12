/**
 * Minimal stub. Run `npx convex dev` to generate the real server module.
 */
const {
  queryGeneric,
  mutationGeneric,
  internalActionGeneric,
} = require("convex/server");

module.exports = {
  query: queryGeneric,
  mutation: mutationGeneric,
  internalAction: internalActionGeneric,
};
