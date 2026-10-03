/**
 * Google reCAPTCHA v3 integration.
 *
 * Runs invisibly in the background on form submissions to score user interactions
 * and prevent bot spam without requiring interactive challenge puzzles.
 */

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
    };
  }
}

export const RECAPTCHA_SITE_KEY =
  (import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined) ||
  "6LctT8wtAAAAAMQXEqiiwNlgsG6OSij2LoV-aU1Z";

let scriptPromise: Promise<boolean> | null = null;

/**
 * Loads the reCAPTCHA v3 script once asynchronously.
 * Uses recaptcha.net for maximum global accessibility.
 */
export function loadRecaptchaScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (import.meta.env.MODE === "test") return Promise.resolve(false);

  if (window.grecaptcha) return Promise.resolve(true);

  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const existing = document.querySelector(
      `script[src*="recaptcha"]`,
    );
    if (existing) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      // Fallback to recaptcha.net if google.com is unreachable
      const fallback = document.createElement("script");
      fallback.src = `https://www.recaptcha.net/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`;
      fallback.async = true;
      fallback.defer = true;
      fallback.onload = () => resolve(true);
      fallback.onerror = () => {
        console.warn("[reCAPTCHA] Failed to load script.");
        resolve(false);
      };
      document.head.appendChild(fallback);
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Executes reCAPTCHA v3 for a specific form action.
 * Returns the generated token, or null if reCAPTCHA is unavailable/disabled.
 */
export async function executeRecaptcha(action: string): Promise<string | null> {
  if (typeof window === "undefined" || import.meta.env.MODE === "test") {
    return null;
  }

  const loaded = await loadRecaptchaScript();
  if (!loaded || !window.grecaptcha) {
    return null;
  }

  return new Promise((resolve) => {
    try {
      window.grecaptcha?.ready(async () => {
        try {
          const token = await window.grecaptcha?.execute(RECAPTCHA_SITE_KEY, {
            action,
          });
          resolve(token ?? null);
        } catch (err) {
          console.warn("[reCAPTCHA] Execution failed:", err);
          resolve(null);
        }
      });
    } catch {
      resolve(null);
    }
  });
}
