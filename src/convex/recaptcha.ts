import { action } from "./_generated/server";
import { v } from "convex/values";

/**
 * Verifies a Google reCAPTCHA v3 response token with Google's verification API.
 *
 * In environments where RECAPTCHA_SECRET_KEY is not configured, it gracefully passes
 * to avoid blocking development or environments without external secrets.
 */
export const verify = action({
  args: {
    token: v.string(),
  },
  handler: async (_ctx, { token }) => {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
      console.warn("[reCAPTCHA] RECAPTCHA_SECRET_KEY is not configured. Bypassing check.");
      return { success: true, score: 1.0 };
    }

    if (!token) {
      return { success: false, reason: "missing_token" };
    }

    try {
      const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: secretKey,
          response: token,
        }).toString(),
      });

      if (!response.ok) {
        return { success: false, reason: "http_error" };
      }

      const data = (await response.json()) as {
        success: boolean;
        score?: number;
        action?: string;
        "error-codes"?: string[];
      };

      const isHuman = Boolean(data.success && (data.score === undefined || data.score >= 0.5));

      return {
        success: isHuman,
        score: data.score,
        errors: data["error-codes"],
      };
    } catch (err) {
      console.error("[reCAPTCHA] Verification request error:", err);
      return { success: false, reason: "network_error" };
    }
  },
});
