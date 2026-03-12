/**
 * Minimal stub so the project compiles before running `npx convex dev`.
 * Re-exports from convex/server for development; real codegen replaces this.
 */
export {
  queryGeneric as query,
  mutationGeneric as mutation,
  internalActionGeneric as internalAction,
} from "convex/server";
