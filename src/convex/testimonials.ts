import { query } from "./_generated/server";
import { v } from "convex/values";

/** Ceiling on one page of public testimonials. */
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/**
 * List published testimonials in display order (sortOrder, then newest first).
 *
 * Reads through `by_status` so drafts never enter the read set, and caps the
 * page so the landing page cost stays flat as the table grows. Rows written
 * before the status field existed have `status: undefined`, so they are read
 * back explicitly alongside the published ones.
 */
export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const take = Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    const [published, legacy] = await Promise.all([
      ctx.db
        .query("testimonials")
        .withIndex("by_status", (q) => q.eq("status", "published"))
        .take(take),
      ctx.db
        .query("testimonials")
        .withIndex("by_status", (q) => q.eq("status", undefined))
        .take(take),
    ]);
    return [...published, ...legacy]
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
          b._creationTime - a._creationTime,
      )
      .slice(0, take);
  },
});
