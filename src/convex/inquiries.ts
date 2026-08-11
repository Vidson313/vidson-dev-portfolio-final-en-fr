import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { enforceRateLimit } from "./rateLimit";
import { v } from "convex/values";

export const SERVICES = [
  "Landing Page",
  "E-Commerce & Corporate",
  "Full Stack & AI Solutions",
  "Custom WordPress Theme",
  "UI/UX & Branding",
  "Other",
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Submit a project brief from the public contact form. Spam-protected: a
 * hidden `honeypot` field silently swallows bots, inputs are length-capped,
 * and each client IP is capped at a handful of briefs per hour.
 */
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    service: v.string(),
    message: v.string(),
    honeypot: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.honeypot) return null; // bot trap — pretend success, store nothing

    // After the honeypot (bots must not learn the limit) but before any
    // validation, so a flood of malformed requests is throttled too.
    await enforceRateLimit(ctx, "inquiries:create");

    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    const message = args.message.trim();

    if (!name || !email || !message) {
      throw new Error("Please fill in every field before sending.");
    }
    if (!EMAIL_RE.test(email)) {
      throw new Error("That email address doesn't look right.");
    }
    if (name.length > 120 || message.length > 5000) {
      throw new Error("Message too long.");
    }

    return await ctx.db.insert("projectInquiries", {
      name,
      email,
      service: args.service.trim().slice(0, 120) || "Other",
      message,
      status: "new",
      createdAt: Date.now(),
    });
  },
});

/**
 * List all briefs submitted with a given email (sorted newest first).
 *
 * Privacy gate: briefs are only returned to the signed-in account that owns
 * that exact email — a random visitor can no longer guess an address and read
 * someone else's project requests.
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
      .query("projectInquiries")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .collect();
  },
});
