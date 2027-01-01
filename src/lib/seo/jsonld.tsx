/**
 * Structured data (JSON-LD) for the VIDSON.DEV site, English and Persian.
 *
 * The graphs live in jsonld-by-route.json, keyed by logical route. Persian
 * graphs point at /fa/... URLs, which the app now serves for real, so the
 * active language can be passed straight through.
 *
 * Usage: once for every route (see `SeoJsonLd` in main.tsx), and for blog
 * posts pass the filled BlogPosting graph as the third argument.
 */
import { useEffect } from "react";
import jsonLdByRoute from "./jsonld-by-route.json";

export type JsonLdLang = "en" | "fa";
export type JsonLdDoc = Record<string, unknown>;

type RouteEntry = { en: JsonLdDoc[]; fa: JsonLdDoc[] };

const ROUTES = jsonLdByRoute as unknown as Record<string, RouteEntry>;
const SCRIPT_ATTR = "data-vidson-jsonld";

/** "/projects/kelidban", "/fa/projects/kelidban" and "/fa" all resolve to the
 *  key used in jsonld-by-route.json. A /fa prefix always forces Persian. */
function resolveRoute(pathname: string, lang: JsonLdLang): { key: string; lang: JsonLdLang } {
  const clean = pathname.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (clean === "/fa" || clean.startsWith("/fa/")) {
    return { key: clean.slice(3) || "/", lang: "fa" };
  }
  return { key: clean, lang };
}

export function useJsonLd(
  pathname: string,
  lang: JsonLdLang = "en",
  override?: JsonLdDoc | JsonLdDoc[] | null,
): void {
  // Serialising the override keeps the effect stable when a caller builds a
  // fresh object on every render (blog posts from CMS data, for example).
  const overrideKey = override ? JSON.stringify(override) : "";

  useEffect(() => {
    if (typeof document === "undefined") return; // prerender / SSR: nothing to do

    const route = resolveRoute(pathname, lang);
    let docs: JsonLdDoc[] | undefined;
    if (overrideKey) {
      const parsed = JSON.parse(overrideKey) as JsonLdDoc | JsonLdDoc[];
      docs = Array.isArray(parsed) ? parsed : [parsed];
    } else {
      docs = ROUTES[route.key]?.[route.lang];
    }
    if (!docs || docs.length === 0) return;

    const injected: HTMLScriptElement[] = [];
    for (const doc of docs) {
      const text = JSON.stringify(doc);
      const alreadyThere = Array.from(
        document.head.querySelectorAll('script[type="application/ld+json"]'),
      ).some((el) => el.textContent === text);
      if (alreadyThere) continue; // already in prerendered HTML

      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute(SCRIPT_ATTR, "true");
      script.textContent = text;
      document.head.appendChild(script);
      injected.push(script);
    }

    return () => {
      for (const script of injected) script.remove();
    };
  }, [pathname, lang, overrideKey]);
}

/** Replaces {{TOKEN}} placeholders inside a template graph, at any depth. */
function fill(value: unknown, values: Record<string, string>): unknown {
  if (typeof value === "string") {
    return value.replace(/\{\{([A-Z_]+)\}\}/g, (match, key: string) => values[key] ?? match);
  }
  if (Array.isArray(value)) return value.map((item) => fill(item, values));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = fill(val, values);
    }
    return out;
  }
  return value;
}

export function fillJsonLdTemplate<T>(template: T, values: Record<string, string>): T {
  return fill(template, values) as T;
}

export default useJsonLd;
