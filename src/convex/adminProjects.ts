import {
  mutation,
  query,
  QueryCtx,
  MutationCtx,
} from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

type AdminCtx = QueryCtx | MutationCtx;

async function guard(ctx: AdminCtx, token?: string) {
  const me = await ctx.runQuery(api.admin.me, { token });
  if (!me.isAdmin) throw new Error("admin_only");
}

function slugify(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function ensureUniqueSlug(ctx: AdminCtx, slug: string, exceptId?: string) {
  const existing = await ctx.db
    .query("projects")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first();
  if (existing && existing._id !== exceptId) throw new Error("slug_taken");
}

/** All projects (including drafts) in display order. Admin only. */
export const list = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    const all = await ctx.db.query("projects").collect();
    return all.sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        a._creationTime - b._creationTime,
    );
  },
});

/** Single project by id. Admin only. */
export const get = query({
  args: { id: v.id("projects"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    return await ctx.db.get(id);
  },
});

/** Assign URL slugs to legacy projects that predate the slug field. */
export const backfillSlugs = mutation({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    const projects = await ctx.db.query("projects").collect();
    const taken = new Set<string>();
    let updated = 0;
    for (const project of projects) {
      if (project.slug) {
        taken.add(project.slug);
        continue;
      }
      const base = slugify(project.title) || "project";
      let slug = base;
      let n = 2;
      while (taken.has(slug)) {
        slug = `${base}-${n}`;
        n += 1;
      }
      taken.add(slug);
      await ctx.db.patch(project._id, { slug, updatedAt: Date.now() });
      updated += 1;
    }
    return { updated };
  },
});

const projectFields = {
  title: v.optional(v.string()),
  titleFa: v.optional(v.string()),
  tag: v.optional(v.string()),
  tagFa: v.optional(v.string()),
  description: v.optional(v.string()),
  descriptionFa: v.optional(v.string()),
  image: v.optional(v.string()),
  link: v.optional(v.string()),
  featured: v.optional(v.boolean()),
  slug: v.optional(v.string()),
  status: v.optional(v.union(v.literal("draft"), v.literal("published"))),
  category: v.optional(v.string()),
  technologies: v.optional(v.array(v.string())),
  gallery: v.optional(v.array(v.string())),
  repoUrl: v.optional(v.string()),
  overview: v.optional(v.string()),
  goal: v.optional(v.string()),
  challenges: v.optional(v.string()),
  solution: v.optional(v.string()),
  features: v.optional(v.array(v.string())),
  results: v.optional(v.string()),
  role: v.optional(v.string()),
  roleFa: v.optional(v.string()),
  problem: v.optional(v.string()),
  problemFa: v.optional(v.string()),
  built: v.optional(v.array(v.string())),
  builtFa: v.optional(v.array(v.string())),
  outcome: v.optional(v.string()),
  outcomeFa: v.optional(v.string()),
  year: v.optional(v.string()),
  seoTitle: v.optional(v.string()),
  seoDescription: v.optional(v.string()),
  ogImage: v.optional(v.string()),
  canonicalUrl: v.optional(v.string()),
};

/** Create a project. Admin only. */
export const create = mutation({
  args: {
    ...projectFields,
    title: v.string(),
    token: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    const all = await ctx.db.query("projects").collect();
    const sortOrder = all.length === 0 ? 0 : Math.max(...all.map((p) => p.sortOrder ?? 0)) + 1;
    const slug = args.slug !== undefined ? slugify(args.slug) : undefined;
    if (slug) await ensureUniqueSlug(ctx, slug);

    return await ctx.db.insert("projects", {
      title: args.title.trim(),
      titleFa: args.titleFa?.trim() || undefined,
      tag: args.tag?.trim() || "General",
      tagFa: args.tagFa?.trim() || undefined,
      description: args.description?.trim() ?? "",
      descriptionFa: args.descriptionFa?.trim() || undefined,
      image: args.image?.trim() || undefined,
      link: args.link?.trim() || undefined,
      featured: args.featured ?? false,
      slug,
      status: args.status ?? "published",
      sortOrder,
      category: args.category?.trim() || undefined,
      technologies: args.technologies ?? [],
      gallery: args.gallery ?? [],
      repoUrl: args.repoUrl?.trim() || undefined,
      overview: args.overview?.trim() || undefined,
      goal: args.goal?.trim() || undefined,
      challenges: args.challenges?.trim() || undefined,
      solution: args.solution?.trim() || undefined,
      features: args.features ?? [],
      results: args.results?.trim() || undefined,
      role: args.role?.trim() || undefined,
      roleFa: args.roleFa?.trim() || undefined,
      problem: args.problem?.trim() || undefined,
      problemFa: args.problemFa?.trim() || undefined,
      built: args.built ?? [],
      builtFa: args.builtFa ?? [],
      outcome: args.outcome?.trim() || undefined,
      outcomeFa: args.outcomeFa?.trim() || undefined,
      year: args.year?.trim() || undefined,
      seoTitle: args.seoTitle?.trim() || undefined,
      seoDescription: args.seoDescription?.trim() || undefined,
      ogImage: args.ogImage?.trim() || undefined,
      canonicalUrl: args.canonicalUrl?.trim() || undefined,
      updatedAt: Date.now(),
    });
  },
});

/** Update a project. Admin only. */
export const update = mutation({
  args: {
    id: v.id("projects"),
    ...projectFields,
    token: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("not_found");

    let slug = existing.slug;
    if (args.slug !== undefined) {
      slug = slugify(args.slug);
      if (slug) await ensureUniqueSlug(ctx, slug, args.id);
    }

    const patch: Record<string, unknown> = {
      title: args.title?.trim() ?? existing.title,
      tag: args.tag?.trim() || existing.tag,
      description: args.description?.trim() ?? existing.description,
      updatedAt: Date.now(),
    };
    const copyOptional = (
      key: keyof typeof projectFields,
      trim = true,
    ) => {
      const value = (args as Record<string, unknown>)[key];
      if (value !== undefined) {
        patch[key] =
          trim && typeof value === "string"
            ? value.trim() || undefined
            : value;
      }
    };
    copyOptional("image");
    copyOptional("titleFa");
    copyOptional("tagFa");
    copyOptional("descriptionFa");
    copyOptional("link");
    copyOptional("slug", false);
    copyOptional("status", false);
    copyOptional("featured", false);
    copyOptional("category");
    copyOptional("technologies", false);
    copyOptional("gallery", false);
    copyOptional("repoUrl");
    copyOptional("overview");
    copyOptional("goal");
    copyOptional("challenges");
    copyOptional("solution");
    copyOptional("features", false);
    copyOptional("results");
    copyOptional("role");
    copyOptional("roleFa");
    copyOptional("problem");
    copyOptional("problemFa");
    copyOptional("built", false);
    copyOptional("builtFa", false);
    copyOptional("outcome");
    copyOptional("outcomeFa");
    copyOptional("year");
    copyOptional("seoTitle");
    copyOptional("seoDescription");
    copyOptional("ogImage");
    copyOptional("canonicalUrl");
    patch.slug = slug;

    await ctx.db.patch(args.id, patch);
    return args.id;
  },
});

/** Delete a project. Admin only. */
export const remove = mutation({
  args: { id: v.id("projects"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    await ctx.db.delete(id);
    return id;
  },
});

/** Move a project up or down in display order and renumber the whole list. */
export const move = mutation({
  args: {
    id: v.id("projects"),
    direction: v.union(v.literal("up"), v.literal("down")),
    token: v.optional(v.string()),
  },
  handler: async (ctx, { id, direction, token }) => {
    await guard(ctx, token);
    const all = await ctx.db.query("projects").collect();
    const sorted = all
      .map((p) => ({ project: p, order: p.sortOrder ?? 0 }))
      .sort(
        (a, b) =>
          a.order - b.order || a.project._creationTime - b.project._creationTime,
      );
    const idx = sorted.findIndex((s) => s.project._id === id);
    if (idx < 0) throw new Error("not_found");
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= sorted.length) return id;

    const reordered = [...sorted];
    const [item] = reordered.splice(idx, 1);
    reordered.splice(target, 0, item);

    const now = Date.now();
    for (let i = 0; i < reordered.length; i++) {
      if (reordered[i].order !== i) {
        await ctx.db.patch(reordered[i].project._id, {
          sortOrder: i,
          updatedAt: now,
        });
      }
    }
    return id;
  },
});
