import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  ROUTE_META,
  SITE_ORIGIN,
  absoluteUrl,
  brandTitle,
  buildBlogPostingJsonLd,
  getRouteMeta,
  isAdminPath,
  isFaPath,
  langFromPath,
  localeAlternates,
  localizeHref,
  localizePath,
  stripLocale,
  truncate,
  useSeo,
} from "./index";

afterEach(() => {
  document.head.innerHTML = "";
  document.title = "";
});

describe("locale URL helpers", () => {
  it("recognises Persian paths", () => {
    expect(isFaPath("/fa")).toBe(true);
    expect(isFaPath("/fa/")).toBe(true);
    expect(isFaPath("/fa/about")).toBe(true);
    expect(isFaPath("/faq")).toBe(false);
    expect(isFaPath("/about")).toBe(false);
  });

  it("recognises admin paths", () => {
    expect(isAdminPath("/admin")).toBe(true);
    expect(isAdminPath("/admin/login")).toBe(true);
    expect(isAdminPath("/administrator")).toBe(false);
  });

  it("derives the language from the URL", () => {
    expect(langFromPath("/about")).toBe("en");
    expect(langFromPath("/fa/about")).toBe("fa");
    expect(langFromPath("/fa/")).toBe("fa");
    expect(langFromPath("/admin", "fa")).toBe("fa");
  });

  it("strips the Persian prefix and trailing slashes", () => {
    expect(stripLocale("/fa")).toBe("/");
    expect(stripLocale("/fa/")).toBe("/");
    expect(stripLocale("/fa/about/")).toBe("/about");
    expect(stripLocale("/fa/projects/kelidban?x=1#top")).toBe(
      "/projects/kelidban",
    );
    expect(stripLocale("/about")).toBe("/about");
    expect(stripLocale("")).toBe("/");
  });

  it("localizes logical paths", () => {
    expect(localizePath("/", "en")).toBe("/");
    expect(localizePath("/", "fa")).toBe("/fa/");
    expect(localizePath("/about", "en")).toBe("/about");
    expect(localizePath("/about", "fa")).toBe("/fa/about");
    expect(localizePath("/projects/kelidban", "fa")).toBe(
      "/fa/projects/kelidban",
    );
    expect(localizePath("/?x=1#top", "fa")).toBe("/fa/?x=1#top");
  });

  it("leaves external, anchor and admin hrefs alone", () => {
    expect(localizeHref("/", "fa")).toBe("/fa/");
    expect(localizeHref("/about", "fa")).toBe("/fa/about");
    expect(localizeHref("/about", "en")).toBe("/about");
    expect(localizeHref("#contact", "fa")).toBe("#contact");
    expect(localizeHref("https://example.com/x", "fa")).toBe(
      "https://example.com/x",
    );
    expect(localizeHref("/admin", "fa")).toBe("/admin");
    expect(localizeHref("/fa/about", "fa")).toBe("/fa/about");
  });

  it("builds the production-origin hreflang set", () => {
    expect(localeAlternates("/about")).toEqual([
      { hreflang: "en", href: `${SITE_ORIGIN}/about` },
      { hreflang: "fa-IR", href: `${SITE_ORIGIN}/fa/about` },
      { hreflang: "x-default", href: `${SITE_ORIGIN}/about` },
    ]);
    expect(absoluteUrl("/assets/x.png")).toBe(`${SITE_ORIGIN}/assets/x.png`);
    expect(absoluteUrl("https://cdn.example/x.png")).toBe(
      "https://cdn.example/x.png",
    );
  });
});

describe("route meta table", () => {
  const entries = Object.entries(ROUTE_META);

  it("covers every public page in both languages", () => {
    expect(entries.map(([path]) => path)).toEqual([
      "/",
      "/about",
      "/projects",
      "/blog",
      "/projects/emotion-detection",
      "/projects/sorena-marketplace",
      "/projects/kelidban",
      "/projects/local-saved-messages",
      "/projects/subcleaner",
    ]);
  });

  it.each(entries.flatMap(([path, meta]) => [["en", path, meta.en], ["fa", path, meta.fa]] as const))(
    "keeps %s %s within the title and description budgets",
    (_lang, _path, meta) => {
      expect(meta.title.length).toBeGreaterThanOrEqual(50);
      expect(meta.title.length).toBeLessThanOrEqual(60);
      expect(meta.title).toContain("VIDSON.DEV");
      expect(meta.description.length).toBeGreaterThanOrEqual(140);
      expect(meta.description.length).toBeLessThanOrEqual(158);
      expect(meta.h1.length).toBeGreaterThan(0);
    },
  );

  it("resolves /fa paths to the same logical entry", () => {
    expect(getRouteMeta("/fa/about", "fa")).toEqual(ROUTE_META["/about"].fa);
    expect(getRouteMeta("/projects/kelidban", "en")).toEqual(
      ROUTE_META["/projects/kelidban"].en,
    );
    expect(getRouteMeta("/projects/unknown", "en")).toBeUndefined();
  });
});

describe("copy helpers", () => {
  it("adds the brand suffix in each language's style", () => {
    expect(brandTitle("About", "en")).toBe("About — VIDSON.DEV");
    expect(brandTitle("درباره من", "fa")).toBe("درباره من | VIDSON.DEV");
    expect(brandTitle("About — VIDSON.DEV", "en")).toBe("About — VIDSON.DEV");
  });

  it("truncates long copy on a word boundary", () => {
    const long = "word ".repeat(60).trim();
    const out = truncate(long, 100);
    expect(out.length).toBeLessThanOrEqual(100);
    expect(out.endsWith("…")).toBe(true);
    expect(truncate("  short   text ", 100)).toBe("short text");
  });
});

describe("BlogPosting structured data", () => {
  const post = {
    slug: "building-kelidban",
    title: "Building Kelidban",
    description: "How the password manager was built.",
    image: "https://aminseraj.eu.cc/assets/cover.png",
    publishedAt: Date.UTC(2026, 11, 1),
  };

  it("points the English graph at the root URL", () => {
    const doc = buildBlogPostingJsonLd(post, "en");
    const node = (doc["@graph"] as Record<string, unknown>[])[0];
    expect(node["@type"]).toBe("BlogPosting");
    expect(node.url).toBe(`${SITE_ORIGIN}/blog/building-kelidban`);
    expect(node.inLanguage).toBe("en");
    expect(node.headline).toBe(post.title);
    expect(node.datePublished).toBe("2026-12-01T00:00:00.000Z");
    expect(node.image).toEqual([post.image]);
  });

  it("points the Persian graph at /fa and drops a missing image", () => {
    const doc = buildBlogPostingJsonLd({ ...post, image: undefined }, "fa");
    const node = (doc["@graph"] as Record<string, unknown>[])[0];
    expect(node.url).toBe(`${SITE_ORIGIN}/fa/blog/building-kelidban`);
    expect(node.inLanguage).toBe("fa-IR");
    expect(node).not.toHaveProperty("image");
    expect(JSON.stringify(doc)).not.toContain("{{");
  });
});

describe("useSeo", () => {
  const alternates = () =>
    Array.from(document.head.querySelectorAll("link[data-vidson-hreflang]")).map(
      (el) => [el.getAttribute("hreflang"), el.getAttribute("href")],
    );

  it("writes a self-referencing canonical and hreflang set for Persian pages", () => {
    renderHook(() => useSeo({ path: "/about", lang: "fa" }));
    expect(document.title).toBe(ROUTE_META["/about"].fa.title);
    expect(
      document.head.querySelector('meta[name="description"]')?.getAttribute("content"),
    ).toBe(ROUTE_META["/about"].fa.description);
    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    ).toBe(`${SITE_ORIGIN}/fa/about`);
    expect(
      document.head.querySelector('meta[property="og:locale"]')?.getAttribute("content"),
    ).toBe("fa_IR");
    expect(alternates()).toEqual([
      ["en", `${SITE_ORIGIN}/about`],
      ["fa-IR", `${SITE_ORIGIN}/fa/about`],
      ["x-default", `${SITE_ORIGIN}/about`],
    ]);
    const scripts = Array.from(
      document.head.querySelectorAll('script[type="application/ld+json"]'),
    );
    expect(scripts.length).toBeGreaterThan(0);
    expect(scripts.some((s) => (s.textContent ?? "").includes("/fa/about"))).toBe(true);
  });

  it("marks utility pages noindex and removes the canonical", () => {
    renderHook(() =>
      useSeo({ title: "Unsubscribe", description: "Bye", noindex: true }),
    );
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content"),
    ).toBe("noindex, follow");
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(alternates()).toEqual([]);
    expect(document.title).toBe("Unsubscribe");
    expect(
      document.head.querySelectorAll('script[type="application/ld+json"]').length,
    ).toBe(0);
  });

  it("prefers an explicit title and description over the route table", () => {
    renderHook(() =>
      useSeo({
        path: "/blog/building-kelidban",
        type: "article",
        title: "Building Kelidban — VIDSON.DEV",
        description: "How the password manager was built.",
        image: "/assets/cover.png",
      }),
    );
    expect(document.title).toBe("Building Kelidban — VIDSON.DEV");
    expect(
      document.head.querySelector('meta[property="og:type"]')?.getAttribute("content"),
    ).toBe("article");
    expect(
      document.head.querySelector('meta[property="og:image"]')?.getAttribute("content"),
    ).toBe(`${SITE_ORIGIN}/assets/cover.png`);
  });
});
