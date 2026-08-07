import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

/** List published projects in display order (sortOrder, then newest first). */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("projects").collect();
    return all
      .filter((p) => p.status !== "draft")
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
          b._creationTime - a._creationTime,
      );
  },
});

/**
 * Fetch a single visible project by slug. Falls back to a raw id lookup so
 * legacy seeded projects (which predate slugs) still open their pages.
 */
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    let project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first();
    if (!project && slug.length >= 12) {
      project = (await ctx.db.get(slug as Id<"projects">)) ?? null;
    }
    if (!project || project.status === "draft") return null;
    return project;
  },
});

/** Add a new project (signed-in users). */
export const create = mutation({
  args: {
    title: v.string(),
    tag: v.string(),
    description: v.string(),
    image: v.optional(v.string()),
    link: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const title = args.title.trim();
    const description = args.description.trim();
    if (!title || !description) {
      throw new Error("Title and description are required.");
    }
    const count = await ctx.db.query("projects").collect();
    return await ctx.db.insert("projects", {
      title,
      tag: args.tag.trim() || "General",
      description,
      image: args.image?.trim() || undefined,
      link: args.link?.trim() || undefined,
      featured: false,
      sortOrder: count.length,
    });
  },
});
