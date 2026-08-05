import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

type AdminCtx = QueryCtx | MutationCtx;

async function guard(ctx: AdminCtx, token?: string) {
  const me = await ctx.runQuery(api.admin.me, { token: token ?? undefined });
  if (!me.isAdmin) throw new Error("admin_only");
}

/** All newsletter subscribers, newest first. Admin only. */
export const listSubscribers = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    return await ctx.db.query("subscribers").order("desc").collect();
  },
});

/** Remove a newsletter subscriber. Admin only. */
export const deleteSubscriber = mutation({
  args: { id: v.id("subscribers"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    await ctx.db.delete(id);
    return id;
  },
});

/** All consultation requests, newest first. Admin only. */
export const listConsultations = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    return await ctx.db.query("consultations").order("desc").collect();
  },
});

/** All project briefs / contact messages, newest first. Admin only. */
export const listInquiries = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    return await ctx.db.query("projectInquiries").order("desc").collect();
  },
});

const CONSULT_STATUSES = v.union(
  v.literal("pending"),
  v.literal("confirmed"),
  v.literal("done"),
  v.literal("answered"),
  v.literal("closed"),
);

const INQUIRY_STATUSES = v.union(
  v.literal("new"),
  v.literal("in_review"),
  v.literal("answered"),
  v.literal("closed"),
  v.literal("completed"),
);

/** Update a consultation's follow-up status. Admin only. */
export const setConsultationStatus = mutation({
  args: {
    id: v.id("consultations"),
    status: CONSULT_STATUSES,
    token: v.optional(v.string()),
  },
  handler: async (ctx, { id, status, token }) => {
    await guard(ctx, token);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("not_found");
    await ctx.db.patch(id, { status, updatedAt: Date.now() });
    return id;
  },
});

/** Update a project brief's follow-up status. Admin only. */
export const setInquiryStatus = mutation({
  args: {
    id: v.id("projectInquiries"),
    status: INQUIRY_STATUSES,
    token: v.optional(v.string()),
  },
  handler: async (ctx, { id, status, token }) => {
    await guard(ctx, token);
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("not_found");
    await ctx.db.patch(id, { status, updatedAt: Date.now() });
    return id;
  },
});
