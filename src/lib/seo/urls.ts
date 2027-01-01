/**
 * Locale-aware URL helpers.
 *
 * English lives at the root (`/about`) and Persian under `/fa` (`/fa/about`).
 * Every public page therefore has one canonical URL per language, which is
 * what hreflang and the sitemap point at. The router is mounted with
 * `basename="/fa"` inside the Persian tree, so page components keep using
 * logical paths ("/about") and never need to know which language is active.
 */
export type SeoLang = "en" | "fa";

/** Production origin. Canonicals, hreflang and JSON-LD must always point here,
 *  never at a preview deployment or localhost. */
export const SITE_ORIGIN = "https://aminseraj.eu.cc";

/** Path prefix of the Persian tree. */
export const FA_PREFIX = "/fa";

/** True for "/fa", "/fa/" and anything below "/fa/". */
export function isFaPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return path === FA_PREFIX || path.startsWith(`${FA_PREFIX}/`);
}

/** True for the password-gated admin area, which is not localized by URL. */
export function isAdminPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return path === "/admin" || path.startsWith("/admin/");
}

/** Language a URL belongs to. Admin pages are the one place where language is
 *  a stored preference instead of a URL, so the caller supplies that state. */
export function langFromPath(pathname: string, adminLang: SeoLang = "en"): SeoLang {
  if (isFaPath(pathname)) return "fa";
  if (isAdminPath(pathname)) return adminLang;
  return "en";
}

/**
 * Logical (English) path for any localized path: "/fa/about" → "/about",
 * "/fa" or "/fa/" → "/". Query strings and hashes are dropped and trailing
 * slashes are trimmed, so the result can be used as a lookup key.
 */
export function stripLocale(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0].replace(/\/+$/, "");
  if (clean === FA_PREFIX) return "/";
  if (clean.startsWith(`${FA_PREFIX}/`)) return clean.slice(FA_PREFIX.length) || "/";
  return clean || "/";
}

/**
 * Localized path for a logical path, keeping any query string and hash.
 * localizePath("/about", "fa") → "/fa/about"; localizePath("/", "fa") → "/fa/".
 */
export function localizePath(path: string, lang: SeoLang): string {
  const match = path.match(/^([^?#]*)(.*)$/);
  const base = (match?.[1] || "/").replace(/\/+$/, "") || "/";
  const rest = match?.[2] ?? "";
  if (lang !== "fa") return `${base}${rest}`;
  if (base === "/") return `${FA_PREFIX}/${rest}`;
  return `${FA_PREFIX}${base.startsWith("/") ? base : `/${base}`}${rest}`;
}

/** Absolute URL on the production origin. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Localizes an internal href for the active language. Anything that is not a
 * site-rooted path (external URLs, "#anchors"), the admin area and paths that
 * already carry the /fa prefix are returned untouched.
 */
export function localizeHref(path: string, lang: SeoLang): string {
  if (!path.startsWith("/") || isAdminPath(path)) return path;
  if (path === FA_PREFIX || path.startsWith(`${FA_PREFIX}/`)) return path;
  return localizePath(path, lang);
}

export type AlternateLink = { hreflang: string; href: string };

/** Reciprocal hreflang set for a logical path: English, Persian and x-default. */
export function localeAlternates(logicalPath: string): AlternateLink[] {
  const en = absoluteUrl(localizePath(logicalPath, "en"));
  const fa = absoluteUrl(localizePath(logicalPath, "fa"));
  return [
    { hreflang: "en", href: en },
    { hreflang: "fa-IR", href: fa },
    { hreflang: "x-default", href: en },
  ];
}
