import { query } from "./_generated/server";
import { v } from "convex/values";

/** A post is visible to the public when published, or scheduled and due. */
function isVisible(
  post: { status?: string | undefined; scheduledAt?: number | undefined },
  now: number,
): boolean {
  if (post.status === undefined || post.status === "published") return true;
  if (post.status === "scheduled" && (post.scheduledAt ?? 0) <= now) return true;
  return false;
}

/** List published (and due-scheduled) posts, newest first. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const all = await ctx.db.query("posts").order("desc").collect();
    return all
      .filter((p) => isVisible(p, now))
      .sort((a, b) => b.publishedAt - a.publishedAt);
  },
});

/** Fetch a single visible post by its URL slug. */
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const post = await ctx.db
      .query("posts")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first();
    if (!post) return null;
    return isVisible(post, Date.now()) ? post : null;
  },
});
