import { action, mutation, query } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Hardcoded Resend API key — provided by the user. */
const RESEND_KEY = "re_dShWwk3f_PVkgMoJkE7G6fa59oqZt8FKJ";
const RESEND_FROM = "onboarding@resend.dev";

/** All newsletter subscribers, newest first. Used by notifyNewPost. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("subscribers").order("desc").collect();
  },
});

/**
 * Subscribe an email to the blog newsletter. Idempotent — subscribing an
 * existing address returns `{ status: "already" }` instead of a duplicate.
 * A welcome email is scheduled via the sendWelcome action.
 */
export const subscribe = mutation({
  args: { email: v.string(), source: v.optional(v.string()) },
  handler: async (ctx, { email, source }) => {
    const normalized = email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalized)) {
      throw new Error("invalid_email");
    }
    const existing = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .first();
    if (existing !== null) {
      return { status: "already" as const };
    }
    await ctx.db.insert("subscribers", {
      email: normalized,
      source: source ?? "blog",
      createdAt: Date.now(),
    });
    // Fire-and-forget the welcome email so the form never waits on SMTP.
    await ctx.scheduler.runAfter(0, api.subscribers.sendWelcome, {
      email: normalized,
    });
    return { status: "subscribed" as const };
  },
});

/** Send a branded welcome email to a new subscriber via the Resend API. */
export const sendWelcome = action({
  args: { email: v.string() },
  handler: async (_ctx, { email }) => {
    const apiKey = process.env.RESEND_API_KEY ?? RESEND_KEY;
    if (!apiKey) return { sent: false, reason: "no_api_key" };

    const from = process.env.RESEND_EMAIL_FROM ?? RESEND_FROM;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Welcome to VIDSON.DEV — you're on the list!",
        html: `<div style="background:#09090b;color:#fafafa;font-family:ui-sans-serif,system-ui,sans-serif;padding:32px">
  <div style="max-width:520px;margin:0 auto">
    <p style="color:#fb923c;font-size:12px;font-weight:700;letter-spacing:2px;margin:0">VIDSON.DEV</p>
    <h1 style="font-size:22px;line-height:1.3;margin:12px 0">Welcome aboard 👋</h1>
    <p style="color:#a1a1aa;font-size:15px;line-height:1.7;margin:0">
      You're subscribed to the newsletter. I send one short email per post —
      project notes, AI experiments, and dev tips. No spam, ever.
    </p>
    <p style="color:#71717a;font-size:13px;margin:24px 0 0">Unsubscribe anytime by replying "unsubscribe".</p>
  </div>
</div>`,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(
        `[Resend] welcome email failed for ${email} (${res.status}):`,
        body,
      );
      return { sent: false, reason: "resend_error" };
    }
    return { sent: true };
  },
});

/**
 * Email every subscriber about a freshly published post. Call this when a new
 * article goes live, e.g. from the post-creation flow:
 *
 *   await ctx.scheduler.runAfter(0, api.subscribers.notifyNewPost, {
 *     slug, title, excerpt,
 *   });
 */
export const notifyNewPost = action({
  args: {
    slug: v.string(),
    title: v.string(),
    excerpt: v.string(),
  },
  handler: async (ctx, { slug, title, excerpt }) => {
    const apiKey = process.env.RESEND_API_KEY ?? RESEND_KEY;
    if (!apiKey) return { sent: 0, reason: "no_api_key" };

    const subscribers = await ctx.runQuery(api.subscribers.list);
    const from = process.env.RESEND_EMAIL_FROM ?? RESEND_FROM;
    const base = process.env.SITE_URL ?? "https://vidson.dev";
    const link = `${base.replace(/\/$/, "")}/blog/${slug}`;

    let sent = 0;
    for (const subscriber of subscribers) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [subscriber.email],
            subject: `New post: ${title}`,
            html: `<div style="background:#09090b;color:#fafafa;font-family:ui-sans-serif,system-ui,sans-serif;padding:32px">
  <div style="max-width:520px;margin:0 auto">
    <p style="color:#fb923c;font-size:12px;font-weight:700;letter-spacing:2px;margin:0">VIDSON.DEV</p>
    <h1 style="font-size:22px;line-height:1.3;margin:12px 0">New post: ${title}</h1>
    <p style="color:#a1a1aa;font-size:15px;line-height:1.7;margin:0">${excerpt}</p>
    <a href="${link}" style="display:inline-block;background:#ffffff;color:#000000;border-radius:9999px;padding:12px 24px;font-size:14px;font-weight:600;text-decoration:none;margin-top:20px">Read the article</a>
  </div>
</div>`,
          }),
        });
        if (res.ok) {
          sent += 1;
        } else {
          const body = await res.text();
          console.error(
            `[Resend] notify failed for ${subscriber.email} (${res.status}):`,
            body,
          );
        }
      } catch (err) {
        console.error(`[Resend] notify threw for ${subscriber.email}:`, err);
      }
    }
    return { sent };
  },
});