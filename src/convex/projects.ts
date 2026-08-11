import { query } from "./_generated/server";
import { v } from "convex/values";

/** Ceiling on one page of public projects. */
const DEFAULT_LIMIT = 60;
const MAX_LIMIT = 120;

/**
 * List published projects in display order (sortOrder, then newest first).
 *
 * Reads through `by_status_sortOrder` so drafts never enter the read set, and
 * caps the page so the cost stays flat as the table grows. Rows written before
 * the status field existed have `status: undefined`, so they are read back
 * explicitly alongside the published ones.
 */
export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const take = Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    const [published, legacy] = await Promise.all([
      ctx.db
        .query("projects")
        .withIndex("by_status_sortOrder", (q) => q.eq("status", "published"))
        .take(take),
      ctx.db
        .query("projects")
        .withIndex("by_status_sortOrder", (q) => q.eq("status", undefined))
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
    if (!project) {
      // `db.get` throws on anything that isn't a real id, which would turn an
      // unknown slug into a crashed query instead of a "not found" page.
      const id = ctx.db.normalizeId("projects", slug);
      project = id ? await ctx.db.get(id) : null;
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
