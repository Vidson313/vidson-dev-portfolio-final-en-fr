import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

type AdminCtx = QueryCtx | MutationCtx;

async function guard(ctx: AdminCtx, token?: string) {
  const me = await ctx.runQuery(api.admin.me, { token: token ?? undefined });
  if (!me.isAdmin) throw new Error("admin_only");
}

/** Record an email that was sent (or failed) by the admin panel. */
export const record = mutation({
  args: {
    token: v.optional(v.string()),
    toEmail: v.string(),
    toName: v.optional(v.string()),
    subject: v.string(),
    body: v.string(),
    status: v.union(v.literal("sent"), v.literal("failed")),
    error: v.optional(v.string()),
    relatedType: v.optional(v.string()),
    relatedId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    return await ctx.db.insert("emailLogs", {
      toEmail: args.toEmail,
      toName: args.toName,
      subject: args.subject,
      body: args.body,
      status: args.status,
      error: args.error,
      relatedType: args.relatedType,
      relatedId: args.relatedId,
      sentAt: Date.now(),
    });
  },
});

/** All email logs, newest first. Admin only. */
export const list = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    return await ctx.db.query("emailLogs").order("desc").collect();
  },
});
