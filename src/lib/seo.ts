import { useEffect } from "react";

const SITE_NAME = "VIDSON.DEV";
const SITE_DESCRIPTION =
  "Full Stack Developer & AI Engineer. Custom web applications, e-commerce platforms, UI/UX design and AI-driven solutions.";

type SeoInput = {
  title?: string;
  description?: string;
  /** Absolute URL or site-rooted path (e.g. "/assets/x.png"); relative paths are absolutized. */
  image?: string;
  /** Canonical path, e.g. "/blog/building-kelidban". */
  path?: string;
  type?: "website" | "article";
  /** Active UI language — drives og:locale so scrapers know which copy they got. */
  lang?: "en" | "fa";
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

function absoluteUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${window.location.origin}${value}`;
  return value;
}

/**
 * Per-page SEO: keeps document.title, meta description, Open Graph / Twitter
 * tags and the canonical link in sync with the rendered page. Falls back to
 * sensible defaults (site name + generic description) when fields are missing,
 * so crawlers and link-preview scrapers always get useful metadata.
 */
export function useSeo({
  title,
  description,
  image,
  path,
  type = "website",
  lang = "en",
}: SeoInput) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
    const desc = description || SITE_DESCRIPTION;
    const url = absoluteUrl(path ?? window.location.pathname);

    document.title = fullTitle;
    upsertMeta("name", "description", desc);
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:locale", lang === "fa" ? "fa_IR" : "en_US");

    // Twitter/X falls back to OG tags, but naming the card explicitly is what
    // makes a shared link render as a large image rather than a bare line.
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", desc);

    // Clear the previous page's image when this one has none, otherwise a
    // blog article's cover would follow the visitor onto the landing page.
    if (image) {
      upsertMeta("property", "og:image", absoluteUrl(image));
      upsertMeta("name", "twitter:image", absoluteUrl(image));
    } else {
      removeMeta("property", "og:image");
      removeMeta("name", "twitter:image");
    }

    // Always rewrite the canonical: leaving the previous route's value behind
    // would tell crawlers this page is a duplicate of the last one visited.
    upsertCanonical(url);

    return () => {
      document.title = SITE_NAME;
    };
  }, [title, description, image, path, type, lang]);
}
