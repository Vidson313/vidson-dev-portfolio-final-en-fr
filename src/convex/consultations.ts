import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/** Book a free consultation slot from the landing page. */
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    date: v.string(),
    time: v.string(),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    if (!name || !email) {
      throw new Error("Name and email are required.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("That email address doesn't look right.");
    }
    return await ctx.db.insert("consultations", {
      name,
      email,
      topic: args.topic.trim() || "General",
      date: args.date.trim(),
      time: args.time.trim(),
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

/** List consultations booked with a given email (newest first). */
export const listByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (!email) return [];
    return await ctx.db
      .query("consultations")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .collect();
  },
});
