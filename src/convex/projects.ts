import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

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

/** List all projects, newest first. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("projects").order("desc").collect();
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
    return await ctx.db.insert("projects", {
      title,
      tag: args.tag.trim() || "General",
      description,
      image: args.image?.trim() || undefined,
      link: args.link?.trim() || undefined,
      featured: false,
    });
  },
});

/** Insert the starter projects only when the table is empty. */
export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("projects").first();
    if (existing !== null) return { seeded: false };
    for (const project of SEED_PROJECTS) {
      await ctx.db.insert("projects", {
        title: project.title,
        tag: project.tag,
        description: project.description,
        image: project.image,
        link: undefined,
        featured: project.featured ?? false,
      });
    }
    return { seeded: true };
  },
});
