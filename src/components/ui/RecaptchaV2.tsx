import React, { useEffect, useRef, useState } from "react";
import { RECAPTCHA_SITE_KEY, loadRecaptchaV2Script } from "@/lib/recaptcha";
import { useLang } from "@/lib/i18n";

export interface RecaptchaV2Props {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
  resetKey?: number | string;
  theme?: "dark" | "light";
  size?: "normal" | "compact";
  className?: string;
}

/**
 * Reusable Google reCAPTCHA v2 Checkbox ("I'm not a robot") component.
 * Integrates dark theme matching the portfolio aesthetic, RTL/LTR localization,
 * and reliable script loading.
 */
export function RecaptchaV2({
  onVerify,
  onExpire,
  onError,
  resetKey,
  theme = "dark",
  size = "normal",
  className = "",
}: RecaptchaV2Props) {
  const { lang } = useLang();
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Callbacks are mirrored into a ref so the widget lifecycle never depends on
  // parent render identity — otherwise a new arrow function on every parent
  // render would tear down and rebuild the checkbox mid-interaction.
  const callbacksRef = useRef({ onVerify, onExpire, onError });

  useEffect(() => {
    callbacksRef.current = { onVerify, onExpire, onError };
  }, [onVerify, onExpire, onError]);

  useEffect(() => {
    // Skip in test environment
    if (import.meta.env.MODE === "test") return;

    let isCancelled = false;
    const currentContainer = containerRef.current;

    loadRecaptchaV2Script(lang).then((ready) => {
      if (isCancelled || !ready || !currentContainer) return;
      if (!window.grecaptcha || typeof window.grecaptcha.render !== "function") return;

      // Ensure container is empty before rendering
      if (currentContainer.childElementCount > 0) return;

      try {
        const id = window.grecaptcha.render(currentContainer, {
          sitekey: RECAPTCHA_SITE_KEY,
          theme,
          size,
          hl: lang,
          callback: (token: string) => {
            callbacksRef.current.onVerify(token);
          },
          "expired-callback": () => {
            callbacksRef.current.onExpire?.();
          },
          "error-callback": () => {
            callbacksRef.current.onError?.();
          },
        });
        widgetIdRef.current = id;
        setIsLoaded(true);
      } catch (err) {
        console.warn("[reCAPTCHA v2] Render error:", err);
      }
    });

    return () => {
      isCancelled = true;
      if (currentContainer) {
        currentContainer.replaceChildren();
      }
      widgetIdRef.current = null;
    };
  }, [lang, theme, size]);

  // Handle external reset triggers
  useEffect(() => {
    if (import.meta.env.MODE === "test") return;

    if (resetKey !== undefined && widgetIdRef.current !== null && window.grecaptcha) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
      } catch {
        // Ignore if widget is not ready
      }
    }
  }, [resetKey]);

  if (import.meta.env.MODE === "test") {
    return <div data-testid="recaptcha-v2-mock" className={className} />;
  }

  return (
    <div
      className={`recaptcha-v2-wrapper flex justify-center min-h-[78px] transition-opacity duration-300 ${
        isLoaded ? "opacity-100" : "opacity-70"
      } ${className}`}
    >
      <div ref={containerRef} />
    </div>
  );
}
