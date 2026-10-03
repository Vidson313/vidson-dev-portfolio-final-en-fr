import { action } from "./_generated/server";
import { v } from "convex/values";

/**
 * Server-side Google reCAPTCHA v3 verification helper.
 *
 * Used by backend actions to enforce human verification before writing data.
 * When RECAPTCHA_SECRET_KEY is not configured (e.g. dev or test), it gracefully passes.
 */
export async function verifyRecaptchaToken(
  token?: string | null,
): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    return true;
  }
  if (!token) {
    return false;
  }

  try {
    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: secretKey,
          response: token,
        }).toString(),
      },
    );

    if (!response.ok) {
      return false;
    }

    const data = (await response.json()) as {
      success: boolean;
      score?: number;
      action?: string;
      "error-codes"?: string[];
    };

    return Boolean(
      data.success && (data.score === undefined || data.score >= 0.5),
    );
  } catch (err) {
    console.error("[reCAPTCHA] Verification request error:", err);
    return false;
  }
}

/**
 * Optional standalone action to verify a Google reCAPTCHA v3 token.
 */
export const verify = action({
  args: {
    token: v.string(),
  },
  handler: async (_ctx, { token }) => {
    const isHuman = await verifyRecaptchaToken(token);
    return { success: isHuman };
  },
});
