import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { enforceRateLimit } from "./rateLimit";
import { v } from "convex/values";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Book a free consultation slot from the landing page. Spam-protected: a
 * hidden `honeypot` field silently swallows bots, inputs are length-capped,
 * and each client IP is capped at a handful of bookings per hour.
 */
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    date: v.string(),
    time: v.string(),
    honeypot: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.honeypot) return null; // bot trap — pretend success, store nothing

    await enforceRateLimit(ctx, "consultations:create");

    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    if (!name || !email) {
      throw new Error("Name and email are required.");
    }
    if (!EMAIL_RE.test(email)) {
      throw new Error("That email address doesn't look right.");
    }
    if (name.length > 120 || args.topic.length > 200) {
      throw new Error("Input too long.");
    }

    return await ctx.db.insert("consultations", {
      name,
      email,
      topic: args.topic.trim().slice(0, 200) || "General",
      date: args.date.trim().slice(0, 20),
      time: args.time.trim().slice(0, 20),
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

/**
 * List consultations booked with a given email (newest first).
 *
 * Privacy gate: bookings are only returned to the signed-in account that owns
 * that exact email — a random visitor can no longer guess an address and read
 * someone else's consultation slots.
 */
export const listByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (!email) return [];
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const user = await ctx.db.get(userId);
    if (!user?.email || user.email.toLowerCase() !== email) return [];
    return await ctx.db
      .query("consultations")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .collect();
  },
});
