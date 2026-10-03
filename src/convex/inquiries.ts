import { getAuthUserId } from "@convex-dev/auth/server";
import { action, internalMutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { enforceRateLimit } from "./rateLimit";
import { verifyRecaptchaToken } from "./recaptcha";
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
 * Internal mutation to insert project brief into database.
 * Protected behind enforceRateLimit and server-side reCAPTCHA action validation.
 */
export const createInternal = internalMutation({
  args: {
    name: v.string(),
    email: v.string(),
    service: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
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
 * Submit a project brief from the public contact form.
 *
 * Spam-protected: validates reCAPTCHA v3 server-side before writing, silently
 * traps bots with a hidden honeypot field, and caps client IP rates.
 */
export const create = action({
  args: {
    name: v.string(),
    email: v.string(),
    service: v.string(),
    message: v.string(),
    honeypot: v.optional(v.string()),
    recaptchaToken: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<Id<"projectInquiries"> | null> => {
    if (args.honeypot) return null; // bot trap — pretend success, store nothing

    const isHuman = await verifyRecaptchaToken(args.recaptchaToken);
    if (!isHuman) {
      throw new Error("Security check failed. Please try again.");
    }

    return await ctx.runMutation(internal.inquiries.createInternal, {
      name: args.name,
      email: args.email,
      service: args.service,
      message: args.message,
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
