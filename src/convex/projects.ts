import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

type SeedProject = {
  title: string;
  tag: string;
  description: string;
  image?: string;
  featured?: boolean;
};

/** Starter projects seeded once so the /projects page is never empty. */
const SEED_PROJECTS: SeedProject[] = [
  {
    title: "کلیدبان — Windows Password Manager",
    tag: "Python / Windows",
    description:
      "A secure desktop password manager for Windows — encrypted vaults, autofill and a polished native UI, built from scratch with Python.",
    image: "/assets/kelidban_banner_16x9.png",
    featured: true,
  },
  {
    title: "Custom E-Commerce Platform",
    tag: "React / Node.js",
    description:
      "Custom storefront with advanced e-commerce features, built from the ground up for a retail brand — cart, payments, and a unique shopping experience.",
    image: "/assets/31af338d3ba8ad22ba8b15b51d139ae0__1_.webp",
  },
  {
    title: "Emotion Detection AI Bot",
    tag: "NLP / Python",
    description:
      "AI-powered text sentiment analysis bot — M.Sc. thesis project leveraging NLP models for accurate emotion recognition in text.",
  },
];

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

/** Insert the starter projects only when the table is empty. */
export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("projects").first();
    if (existing !== null) return { seeded: false };
    for (let i = 0; i < SEED_PROJECTS.length; i++) {
      const project = SEED_PROJECTS[i];
      await ctx.db.insert("projects", {
        title: project.title,
        tag: project.tag,
        description: project.description,
        image: project.image,
        link: undefined,
        featured: project.featured ?? false,
        sortOrder: i,
      });
    }
    return { seeded: true };
  },
});
