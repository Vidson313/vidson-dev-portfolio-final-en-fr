import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const SERVICES = [
  "Landing Page",
  "E-Commerce & Corporate",
  "Full Stack & AI Solutions",
  "Custom WordPress Theme",
  "UI/UX & Branding",
  "Other",
] as const;

/** Submit a project brief from the public contact form. */
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    service: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    const email = args.email.trim().toLowerCase();
    const message = args.message.trim();

    if (!name || !email || !message) {
      throw new Error("Please fill in every field before sending.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("That email address doesn't look right.");
    }

    return await ctx.db.insert("projectInquiries", {
      name,
      email,
      service: args.service.trim() || "Other",
      message,
      status: "new",
      createdAt: Date.now(),
    });
  },
});

/** List all briefs submitted with a given email (sorted newest first). */
export const listByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (!email) return [];
    return await ctx.db
      .query("projectInquiries")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .collect();
  },
});
