import { getAuthUserId } from "@convex-dev/auth/server";
import { action, internalMutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { enforceRateLimit } from "./rateLimit";
import { verifyRecaptchaToken } from "./recaptcha";
import { v } from "convex/values";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Internal mutation to insert consultation slot into database.
 * Protected behind enforceRateLimit and server-side reCAPTCHA action validation.
 */
export const createInternal = internalMutation({
  args: {
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    date: v.string(),
    time: v.string(),
  },
  handler: async (ctx, args) => {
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
 * Book a free consultation slot from the landing page.
 *
 * Spam-protected: validates reCAPTCHA v3 server-side before writing, silently
 * traps bots with a hidden honeypot field, and caps client IP rates.
 */
export const create = action({
  args: {
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    date: v.string(),
    time: v.string(),
    honeypot: v.optional(v.string()),
    recaptchaToken: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<Id<"consultations"> | null> => {
    if (args.honeypot) return null; // bot trap — pretend success, store nothing

    const isHuman = await verifyRecaptchaToken(args.recaptchaToken);
    if (!isHuman) {
      throw new Error("Security check failed. Please try again.");
    }

    return await ctx.runMutation(internal.consultations.createInternal, {
      name: args.name,
      email: args.email,
      topic: args.topic,
      date: args.date,
      time: args.time,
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
