import { query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Debug helper — API key was configured directly in subscribers.ts.
 * This file kept with a single no-op export so Convex bundles it safely.
 */
export const ping = query({
  args: {},
  handler: async () => "ok",
});