import { action, internalMutation, internalQuery, mutation } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { enforceRateLimit } from "./rateLimit";
import { v } from "convex/values";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LEN = 320;

/**
 * All newsletter subscribers, newest first.
 *
 * INTERNAL ONLY — this is a list of personal email addresses and must never be
 * reachable from the client. The admin panel counts subscribers through
 * adminStats, and the email blasts read this list via the internal API.
 */
export const list = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("subscribers").order("desc").collect();
  },
});

/**
 * Internal mutation to persist a new subscriber.
 * Protected behind enforceRateLimit; the honeypot check lives in the action
 * above so a trapped bot never reaches this write.
 */
export const subscribeInternal = internalMutation({
  args: {
    email: v.string(),
    source: v.optional(v.string()),
  },
  handler: async (ctx, { email, source }) => {
    await enforceRateLimit(ctx, "subscribers:subscribe");
    const normalized = email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalized) || normalized.length > MAX_EMAIL_LEN) {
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

/**
 * Subscribe an email to the blog newsletter. Idempotent — subscribing an
 * existing address returns `{ status: "already" }` instead of a duplicate.
 *
 * Spam-protected: silently traps bots with a hidden honeypot field and caps
 * client IP rates. The form carries no CAPTCHA, so the honeypot and the rate
 * limit are the two layers standing between a bot and the subscriber list.
 */
export const subscribe = action({
  args: {
    email: v.string(),
    source: v.optional(v.string()),
    honeypot: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ status: "already" | "subscribed" }> => {
    if (args.honeypot) {
      // Bot trap — pretend success, store nothing.
      return { status: "already" as const };
    }

    return await ctx.runMutation(internal.subscribers.subscribeInternal, {
      email: args.email,
      source: args.source,
    });
  },
});

/**
 * Remove an email from the newsletter. Called from the one-click unsubscribe
 * link in every newsletter email (public, like the subscribe form).
 */
export const unsubscribe = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return { status: "not_found" as const };
    const existing = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .first();
    if (existing) await ctx.db.delete(existing._id);
    return {
      status: existing ? ("unsubscribed" as const) : ("not_found" as const),
    };
  },
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function unsubscribeLink(base: string, email: string): string {
  return `${base.replace(/\/$/, "")}/unsubscribe?email=${encodeURIComponent(email)}`;
}

/**
 * Public origin for the links inside outgoing email (unsubscribe, article URLs).
 *
 * SITE_URL is the setting that should carry this — set it on the deployment
 * (`npx convex env set SITE_URL https://aminseraj.eu.cc`). The fallback exists
 * only so a deployment that forgot the variable still links to a domain this
 * project is served from: pointing it at a domain the site does not answer on
 * sends the unsubscribe button to a stranger's site, which breaks the one link
 * a recipient is entitled to use.
 *
 * Resolved per call rather than captured at module load, so the value is never
 * frozen into a long-lived module instance.
 */
function siteOrigin(): string {
  return process.env.SITE_URL ?? "https://aminseraj.eu.cc";
}

/** Send a branded welcome email to a new subscriber via the Resend API. */
export const sendWelcome = action({
  args: { email: v.string() },
  handler: async (_ctx, { email }) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { sent: false, reason: "no_api_key" };

    const from = process.env.RESEND_EMAIL_FROM ?? "onboarding@resend.dev";
    const base = siteOrigin();
    const unsub = unsubscribeLink(base, email);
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
    <p style="color:#71717a;font-size:13px;margin:24px 0 0">
      Don't want these emails?
      <a href="${unsub}" style="color:#fb923c">Unsubscribe instantly</a>.
    </p>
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
 *
 * Sends in small parallel batches so a large list doesn't stall on one slow
 * request, while still staying under typical SMTP rate limits.
 */
export const notifyNewPost = action({
  args: {
    slug: v.string(),
    title: v.string(),
    excerpt: v.string(),
  },
  handler: async (ctx, { slug, title, excerpt }) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { sent: 0, reason: "no_api_key" };

    const subscribers = await ctx.runQuery(internal.subscribers.list);
    const from = process.env.RESEND_EMAIL_FROM ?? "onboarding@resend.dev";
    const base = siteOrigin();
    const link = `${base.replace(/\/$/, "")}/blog/${slug}`;
    const safeTitle = escapeHtml(title);
    const safeExcerpt = escapeHtml(excerpt);

    const sendOne = async (email: string): Promise<boolean> => {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [email],
            subject: `New post: ${safeTitle}`,
            html: `<div style="background:#09090b;color:#fafafa;font-family:ui-sans-serif,system-ui,sans-serif;padding:32px">
  <div style="max-width:520px;margin:0 auto">
    <p style="color:#fb923c;font-size:12px;font-weight:700;letter-spacing:2px;margin:0">VIDSON.DEV</p>
    <h1 style="font-size:22px;line-height:1.3;margin:12px 0">New post: ${safeTitle}</h1>
    <p style="color:#a1a1aa;font-size:15px;line-height:1.7;margin:0">${safeExcerpt}</p>
    <a href="${link}" style="display:inline-block;background:#ffffff;color:#000000;border-radius:9999px;padding:12px 24px;font-size:14px;font-weight:600;text-decoration:none;margin-top:20px">Read the article</a>
    <p style="color:#71717a;font-size:13px;margin:24px 0 0">
      Prefer not to get these?
      <a href="${unsubscribeLink(base, email)}" style="color:#fb923c">Unsubscribe instantly</a>.
    </p>
  </div>
</div>`,
          }),
        });
        if (res.ok) return true;
        const body = await res.text();
        console.error(
          `[Resend] notify failed for ${email} (${res.status}):`,
          body,
        );
        return false;
      } catch (err) {
        console.error(`[Resend] notify threw for ${email}:`, err);
        return false;
      }
    };

    let sent = 0;
    const BATCH = 10;
    for (let i = 0; i < subscribers.length; i += BATCH) {
      const results = await Promise.all(
        subscribers.slice(i, i + BATCH).map((s: { email: string }) => sendOne(s.email)),
      );
      sent += results.filter(Boolean).length;
    }
    return { sent };
  },
});
