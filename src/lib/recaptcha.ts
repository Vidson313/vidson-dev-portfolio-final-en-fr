/**
 * Google reCAPTCHA v2 ("I'm not a robot" Checkbox) integration.
 *
 * Provides script loading with automatic fallback from google.com to recaptcha.net
 * for regions with firewall restrictions, plus global type declarations.
 */

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      render: (
        container: HTMLElement | string,
        parameters: {
          sitekey: string;
          theme?: "dark" | "light";
          size?: "normal" | "compact";
          tabindex?: number;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          hl?: string;
        },
      ) => number;
      reset: (widgetId?: number) => void;
      getResponse: (widgetId?: number) => string;
    };
    __onRecaptchaV2Loaded?: () => void;
  }
}

export const RECAPTCHA_SITE_KEY =
  (import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined) ||
  "6LdRh-YtAAAAAEukTXtcEp2JtLvHanlzIpuGkxhe";

let scriptPromise: Promise<boolean> | null = null;

/**
 * Loads the reCAPTCHA v2 explicit script once.
 * Uses explicit render mode and fallback mirror for maximum global availability.
 */
export function loadRecaptchaV2Script(lang?: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (import.meta.env.MODE === "test") return Promise.resolve(false);

  if (window.grecaptcha && typeof window.grecaptcha.render === "function") {
    return Promise.resolve(true);
  }

  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const hlParam = lang ? `&hl=${encodeURIComponent(lang)}` : "";
    const callbackName = "__onRecaptchaV2Loaded";

    window[callbackName] = () => {
      resolve(true);
    };

    // If script is already in DOM, poll for render method
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="recaptcha/api.js"]',
    );
    if (existing) {
      if (window.grecaptcha && typeof window.grecaptcha.render === "function") {
        resolve(true);
      } else {
        const interval = setInterval(() => {
          if (window.grecaptcha && typeof window.grecaptcha.render === "function") {
            clearInterval(interval);
            resolve(true);
          }
        }, 100);
        setTimeout(() => {
          clearInterval(interval);
          resolve(Boolean(window.grecaptcha));
        }, 4000);
      }
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?onload=${callbackName}&render=explicit${hlParam}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      // Fallback to recaptcha.net mirror if google.com is unreachable
      const fallback = document.createElement("script");
      fallback.src = `https://www.recaptcha.net/recaptcha/api.js?onload=${callbackName}&render=explicit${hlParam}`;
      fallback.async = true;
      fallback.defer = true;
      fallback.onerror = () => {
        console.warn("[reCAPTCHA v2] Failed to load script from both mirrors.");
        resolve(false);
      };
      document.head.appendChild(fallback);
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}
