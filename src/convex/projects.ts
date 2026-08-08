import { query } from "./_generated/server";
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

/*
 * Projects are created and edited from the admin panel only — see
 * adminProjects.ts, whose mutations all check for an admin session first.
 *
 * This file used to also export a public `create` mutation (backing an "Add
 * project" dialog on /projects) and a `seedIfEmpty` mutation that filled the
 * table with demo entries. Convex mutations are callable by anyone who knows
 * the name, so `create` let any visitor write to the projects table; both are
 * gone now that the site's content is entered through the admin panel.
 */
