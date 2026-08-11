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

/** Ceiling on one page of public posts. */
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/**
 * List published (and due-scheduled) posts, newest first.
 *
 * Reads through `by_status_publishedAt` so drafts never enter the read set and
 * the page cost stays flat as the blog grows. Three reads rather than one
 * because the visible set spans three status values: `published`, legacy rows
 * written before the field existed (`undefined`), and `scheduled` rows whose
 * time has come.
 */
export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const now = Date.now();
    const take = Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    const byStatus = (status: "published" | "scheduled" | undefined) =>
      ctx.db
        .query("posts")
        .withIndex("by_status_publishedAt", (q) => q.eq("status", status))
        .order("desc")
        .take(take);

    const [published, legacy, scheduled] = await Promise.all([
      byStatus("published"),
      byStatus(undefined),
      byStatus("scheduled"),
    ]);

    return [...published, ...legacy, ...scheduled]
      .filter((p) => isVisible(p, now))
      .sort((a, b) => b.publishedAt - a.publishedAt)
      .slice(0, take);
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
