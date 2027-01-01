import { useEffect } from "react";
import { useJsonLd, type JsonLdDoc } from "./jsonld";
import { getRouteMeta } from "./route-meta";
import {
  absoluteUrl,
  langFromPath,
  localeAlternates,
  localizePath,
  stripLocale,
  type SeoLang,
} from "./urls";

const SITE_NAME = "VIDSON.DEV";

/** Used only when a page passes no copy and the route table has no entry. */
const FALLBACK_DESCRIPTION: Record<SeoLang, string> = {
  en: "Portfolio and services of VIDSON.DEV, an independent full-stack developer and AI engineer: custom web applications, e-commerce, UI/UX design and AI products.",
  fa: "پورتفولیو و خدمات VIDSON.DEV، توسعه‌دهنده مستقل فول‌استک و مهندس هوش مصنوعی: وب‌اپلیکیشن اختصاصی، فروشگاه اینترنتی، طراحی رابط کاربری و محصولات هوش مصنوعی.",
};

/** Default social preview when a page has no image of its own. */
const DEFAULT_OG_IMAGE = "/assets/profile.jpg";

const ALTERNATE_ATTR = "data-vidson-hreflang";

export type SeoInput = {
  /** Logical route without the /fa prefix, e.g. "/about" or "/projects/kelidban".
   *  Defaults to the current URL with its locale prefix stripped. */
  path?: string;
  /** Full title including the brand suffix. Overrides the route table. */
  title?: string;
  description?: string;
  /** Absolute URL or site-rooted path; relative paths are absolutized. */
  image?: string;
  type?: "website" | "article";
  /** Active UI language. Defaults to the language the URL belongs to. */
  lang?: SeoLang;
  /** Utility pages (unsubscribe, 404, admin): noindex, no canonical, no hreflang. */
  noindex?: boolean;
  /** Structured-data override, e.g. a blog post's BlogPosting graph. */
  jsonLd?: JsonLdDoc | JsonLdDoc[] | null;
};

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMeta(attr: "name" | "property", key: string) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

function upsertCanonical(href: string) {
  let el =
    document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function removeCanonical() {
  document.head.querySelector('link[rel="canonical"]')?.remove();
}

/** Replaces the hreflang alternate set with the one for the current page. */
function setAlternates(logicalPath: string | null) {
  document.head
    .querySelectorAll(`link[${ALTERNATE_ATTR}]`)
    .forEach((el) => el.remove());
  if (!logicalPath) return;
  for (const alternate of localeAlternates(logicalPath)) {
    const link = document.createElement("link");
    link.setAttribute("rel", "alternate");
    link.setAttribute("hreflang", alternate.hreflang);
    link.setAttribute("href", alternate.href);
    link.setAttribute(ALTERNATE_ATTR, "true");
    document.head.appendChild(link);
  }
}

/** Appends the brand suffix in the language's own style, unless it is already there. */
export function brandTitle(title: string, lang: SeoLang): string {
  const clean = title.trim();
  if (!clean || clean.includes(SITE_NAME)) return clean || SITE_NAME;
  return lang === "fa" ? `${clean} | ${SITE_NAME}` : `${clean} — ${SITE_NAME}`;
}

/** Cuts copy to a meta-description budget on a word boundary. */
export function truncate(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:،؛]$/, "")}…`;
}

/**
 * Per-page SEO. Keeps document.title, meta description, Open Graph / Twitter
 * tags, the canonical link, the hreflang alternates and the route's JSON-LD in
 * sync with the rendered page.
 *
 * Canonical URLs are built from the production origin and the localized path,
 * so `/about` and `/fa/about` each point at themselves, and the alternates
 * cross-reference the two.
 */
export function useSeo(input: SeoInput = {}) {
  const {
    path,
    title,
    description,
    image,
    type = "website",
    noindex = false,
    jsonLd = null,
  } = input;

  const currentPath =
    typeof window !== "undefined" ? window.location.pathname : "/";
  const lang: SeoLang = input.lang ?? langFromPath(currentPath);
  const logical = stripLocale(path ?? currentPath);
  const meta = getRouteMeta(logical, lang);
  const finalTitle = title ?? meta?.title ?? SITE_NAME;
  const finalDescription =
    description ?? meta?.description ?? FALLBACK_DESCRIPTION[lang];
  const canonical = noindex ? undefined : absoluteUrl(localizePath(logical, lang));
  const imageUrl = absoluteUrl(image || DEFAULT_OG_IMAGE);

  // Utility pages (404, unsubscribe, admin) never get route structured data;
  // an empty override list tells the hook to inject nothing at all.
  useJsonLd(logical, lang, noindex ? [] : (jsonLd ?? undefined));

  useEffect(() => {
    document.title = finalTitle;
    upsertMeta("name", "description", finalDescription);
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", finalTitle);
    upsertMeta("property", "og:description", finalDescription);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:locale", lang === "fa" ? "fa_IR" : "en_US");
    upsertMeta(
      "property",
      "og:locale:alternate",
      lang === "fa" ? "en_US" : "fa_IR",
    );

    // Twitter/X falls back to OG tags, but naming the card explicitly is what
    // makes a shared link render as a large image rather than a bare line.
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", finalTitle);
    upsertMeta("name", "twitter:description", finalDescription);
    upsertMeta("property", "og:image", imageUrl);
    upsertMeta("name", "twitter:image", imageUrl);

    if (noindex) {
      upsertMeta("name", "robots", "noindex, follow");
      removeMeta("property", "og:url");
      removeCanonical();
      setAlternates(null);
    } else if (canonical) {
      removeMeta("name", "robots");
      upsertMeta("property", "og:url", canonical);
      upsertCanonical(canonical);
      setAlternates(logical);
    }

    return () => {
      // Nothing to undo: the next page's effect rewrites every tag it owns.
    };
  }, [
    finalTitle,
    finalDescription,
    type,
    lang,
    logical,
    canonical,
    noindex,
    imageUrl,
  ]);
}

export { useJsonLd, fillJsonLdTemplate } from "./jsonld";
export type { JsonLdDoc, JsonLdLang } from "./jsonld";
export { buildBlogPostingJsonLd } from "./blog-jsonld";
export { ROUTE_META, getRouteMeta } from "./route-meta";
export type { RouteMeta } from "./route-meta";
export {
  FA_PREFIX,
  SITE_ORIGIN,
  absoluteUrl,
  isAdminPath,
  isFaPath,
  langFromPath,
  localeAlternates,
  localizeHref,
  localizePath,
  stripLocale,
} from "./urls";
export type { AlternateLink, SeoLang } from "./urls";
