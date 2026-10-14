import { action } from "./_generated/server";
import { v } from "convex/values";

/**
 * Server-side Google reCAPTCHA v2 verification helper.
 *
 * Verifies the "I'm not a robot" response token against Google's verification API.
 * Uses recaptcha.net mirror fallback for global accessibility.
 * When RECAPTCHA_SECRET_KEY is not configured (e.g. dev or test), it gracefully passes.
 */
export async function verifyRecaptchaToken(
  token?: string | null,
): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    // Graceful bypass in development or environments without configured keys
    return true;
  }
  if (!token) {
    return false;
  }

  const payload = new URLSearchParams({
    secret: secretKey,
    response: token,
  }).toString();

  // Try google.com first, then fallback to recaptcha.net mirror
  const endpoints = [
    "https://www.google.com/recaptcha/api/siteverify",
    "https://www.recaptcha.net/recaptcha/api/siteverify",
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload,
      });

      if (!response.ok) {
        continue;
      }

      const data = (await response.json()) as {
        success: boolean;
        challenge_ts?: string;
        hostname?: string;
        "error-codes"?: string[];
      };

      // reCAPTCHA v2 indicates success as a boolean flag
      return Boolean(data.success);
    } catch {
      // Try next endpoint on network error
    }
  }

  console.error("[reCAPTCHA v2] Both verification endpoints failed.");
  return false;
}

/**
 * Standalone action to verify a Google reCAPTCHA v2 token.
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
