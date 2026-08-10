import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

type AdminCtx = QueryCtx | MutationCtx;

async function guard(ctx: AdminCtx, token?: string) {
  const me = await ctx.runQuery(api.admin.me, { token });
  if (!me.isAdmin) throw new Error("admin_only");
}

/** Optional fields shared by create and update. */
const testimonialFields = {
  name: v.optional(v.string()),
  role: v.optional(v.string()),
  avatar: v.optional(v.string()),
  quote: v.optional(v.string()),
  rating: v.optional(v.number()),
  projectUrl: v.optional(v.string()),
  status: v.optional(v.union(v.literal("draft"), v.literal("published"))),
};

/** Ratings come from a form, so clamp rather than trusting the client. */
function normalizeRating(value?: number): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isFinite(value)) return undefined;
  return Math.min(5, Math.max(1, Math.round(value)));
}

/** All testimonials (including drafts) in display order. Admin only. */
export const list = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    const all = await ctx.db.query("testimonials").collect();
    return all.sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        a._creationTime - b._creationTime,
    );
  },
});

/** Single testimonial by id. Admin only. */
export const get = query({
  args: { id: v.id("testimonials"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    return await ctx.db.get(id);
  },
});

/** Create a testimonial. Admin only. */
export const create = mutation({
  args: {
    ...testimonialFields,
    name: v.string(),
    quote: v.string(),
    token: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    const all = await ctx.db.query("testimonials").collect();
    const sortOrder =
      all.length === 0 ? 0 : Math.max(...all.map((t) => t.sortOrder ?? 0)) + 1;

    return await ctx.db.insert("testimonials", {
      name: args.name.trim(),
      role: args.role?.trim() || undefined,
      avatar: args.avatar?.trim() || undefined,
      quote: args.quote.trim(),
      rating: normalizeRating(args.rating) ?? 5,
      projectUrl: args.projectUrl?.trim() || undefined,
      status: args.status ?? "published",
      sortOrder,
      updatedAt: Date.now(),
    });
  },
});

/** Update a testimonial. Admin only. */
export const update = mutation({
  args: {
    id: v.id("testimonials"),
    ...testimonialFields,
    token: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("not_found");

    const patch: Record<string, unknown> = {
      name: args.name?.trim() || existing.name,
      quote: args.quote?.trim() || existing.quote,
      updatedAt: Date.now(),
    };
    // Only touch fields the caller actually sent, so a partial edit never
    // silently blanks the rest of the record.
    if (args.role !== undefined) patch.role = args.role.trim() || undefined;
    if (args.avatar !== undefined)
      patch.avatar = args.avatar.trim() || undefined;
    if (args.projectUrl !== undefined)
      patch.projectUrl = args.projectUrl.trim() || undefined;
    if (args.rating !== undefined) patch.rating = normalizeRating(args.rating);
    if (args.status !== undefined) patch.status = args.status;

    await ctx.db.patch(args.id, patch);
    return args.id;
  },
});

/** Delete a testimonial. Admin only. */
export const remove = mutation({
  args: { id: v.id("testimonials"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    await ctx.db.delete(id);
    return id;
  },
});

/** Move a testimonial up or down in display order and renumber the list. */
export const move = mutation({
  args: {
    id: v.id("testimonials"),
    direction: v.union(v.literal("up"), v.literal("down")),
    token: v.optional(v.string()),
  },
  handler: async (ctx, { id, direction, token }) => {
    await guard(ctx, token);
    const all = await ctx.db.query("testimonials").collect();
    const sorted = all
      .map((t) => ({ doc: t, order: t.sortOrder ?? 0 }))
      .sort(
        (a, b) => a.order - b.order || a.doc._creationTime - b.doc._creationTime,
      );
    const idx = sorted.findIndex((s) => s.doc._id === id);
    if (idx < 0) throw new Error("not_found");
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= sorted.length) return id;

    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    // Renumber everything: legacy rows may share a sortOrder of 0, so swapping
    // two values alone would not produce a stable order.
    await Promise.all(
      sorted.map((s, i) => ctx.db.patch(s.doc._id, { sortOrder: i })),
    );
    return id;
  },
});
