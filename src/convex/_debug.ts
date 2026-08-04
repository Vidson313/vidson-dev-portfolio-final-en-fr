import { action } from "./_generated/server";

/**
 * TEMPORARY debug helper — verifies the Resend configuration without
 * ever exposing the API key. Never returns the key itself.
 */
export const checkResend = action({
  args: {},
  handler: async (_ctx) => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_EMAIL_FROM;
    if (!apiKey) {
      return {
        configured: false,
        reason: "RESEND_API_KEY is NOT set in the Convex environment",
        emailFrom: from ?? null,
      };
    }
    const masked = `${apiKey.slice(0, 3)}…${apiKey.slice(-4)}`;
    try {
      const res = await fetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      const body = (await res.text()).slice(0, 400);
      if (res.status === 200) {
        return {
          configured: true,
          keyValid: true,
          keyMasked: masked,
          apiStatus: res.status,
          emailFrom: from ?? null,
          domains: body,
        };
      }
      return {
        configured: true,
        keyValid: false,
        keyMasked: masked,
        apiStatus: res.status,
        emailFrom: from ?? null,
        apiBody: body,
      };
    } catch (err) {
      return {
        configured: true,
        keyValid: "unknown",
        keyMasked: masked,
        error: err instanceof Error ? err.message : String(err),
        emailFrom: from ?? null,
      };
    }
  },
});
