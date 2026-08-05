import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toHtml(body: string): string {
  return body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

/**
 * Send a one-way email from the admin panel to a requester / subscriber.
 * Uses Resend when RESEND_API_KEY is configured; otherwise records the
 * attempt as failed so the panel still shows the trail. Every attempt is
 * written to the emailLogs table.
 */
export const send = action({
  args: {
    token: v.optional(v.string()),
    toEmail: v.string(),
    toName: v.optional(v.string()),
    subject: v.string(),
    body: v.string(),
    relatedType: v.optional(v.string()),
    relatedId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const me = await ctx.runQuery(api.admin.me, {
      token: args.token ?? undefined,
    });
    if (!me.isAdmin) return { sent: false, reason: "admin_only" };

    const email = args.toEmail.trim().toLowerCase();
    const subject = args.subject.trim();
    const body = args.body.trim();
    if (!EMAIL_RE.test(email)) return { sent: false, reason: "invalid_email" };
    if (!subject || !body) return { sent: false, reason: "empty" };
    if (subject.length > 200 || body.length > 20000) {
      return { sent: false, reason: "too_long" };
    }

    const log = (status: "sent" | "failed", error?: string) =>
      ctx.runMutation(api.emailLogs.record, {
        token: args.token ?? undefined,
        toEmail: email,
        toName: args.toName,
        subject,
        body,
        status,
        error,
        relatedType: args.relatedType,
        relatedId: args.relatedId,
      });

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      await log("failed", "RESEND_API_KEY not configured");
      return { sent: false, reason: "no_api_key" };
    }

    const from = process.env.RESEND_EMAIL_FROM ?? "onboarding@resend.dev";
    const recipientName = args.toName?.trim();
    const greeting = recipientName ? escapeHtml(recipientName) : escapeHtml(email);

    const html = `<div style="background:#09090b;color:#fafafa;font-family:ui-sans-serif,system-ui,sans-serif;padding:32px">
  <div style="max-width:520px;margin:0 auto">
    <p style="color:#fb923c;font-size:12px;font-weight:700;letter-spacing:2px;margin:0">VIDSON.DEV</p>
    <h1 style="font-size:20px;line-height:1.3;margin:12px 0">Hi ${greeting},</h1>
    <div style="color:#d4d4d8;font-size:15px;line-height:1.7">${toHtml(body)}</div>
    <p style="color:#71717a;font-size:13px;margin:24px 0 0">— VIDSON.DEV<br/>Full Stack Developer &amp; AI Engineer</p>
  </div>
</div>`;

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
          subject,
          html,
          text: body,
        }),
      });
      if (res.ok) {
        await log("sent");
        return { sent: true };
      }
      const err = (await res.text()).slice(0, 500);
      console.error(`[AdminEmail] failed (${res.status}):`, err);
      await log("failed", err);
      return { sent: false, reason: "resend_error" };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[AdminEmail] threw:", message);
      await log("failed", message);
      return { sent: false, reason: "error" };
    }
  },
});
