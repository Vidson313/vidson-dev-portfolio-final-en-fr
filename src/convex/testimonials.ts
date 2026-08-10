import { query } from "./_generated/server";

/** List published testimonials in display order (sortOrder, then newest first). */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("testimonials").collect();
    return all
      .filter((t) => t.status !== "draft")
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
          b._creationTime - a._creationTime,
      );
  },
});
