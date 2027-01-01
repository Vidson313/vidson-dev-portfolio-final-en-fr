/**
 * BlogPosting structured data for /blog/:slug, built from the pack templates
 * (blog-post-template.json for English, blog-post-template.fa.json for Persian).
 */
import enTemplate from "./blog-post-template.json";
import faTemplate from "./blog-post-template.fa.json";
import { fillJsonLdTemplate, type JsonLdDoc, type JsonLdLang } from "./jsonld";

export type BlogPostSeoInput = {
  slug: string;
  title: string;
  description: string;
  image?: string;
  publishedAt: number;
  updatedAt?: number;
};

function isoDate(ts: number): string {
  const date = new Date(ts);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

export function buildBlogPostingJsonLd(
  post: BlogPostSeoInput,
  lang: JsonLdLang,
): JsonLdDoc {
  const template = (lang === "fa" ? faTemplate : enTemplate) as JsonLdDoc;
  const graph = fillJsonLdTemplate(template, {
    SLUG: post.slug,
    TITLE: post.title,
    DESCRIPTION: post.description,
    IMAGE_URL: post.image ?? "",
    DATE_PUBLISHED: isoDate(post.publishedAt),
    DATE_MODIFIED: isoDate(post.updatedAt ?? post.publishedAt),
  });

  // A post without a cover has no image to declare; an empty URL would be an
  // invalid value, so the property is dropped rather than left blank.
  const nodes = (graph as { "@graph"?: JsonLdDoc[] })["@graph"];
  if (Array.isArray(nodes)) {
    for (const node of nodes) {
      if (!("image" in node)) continue;
      const images = Array.isArray(node.image) ? node.image : [node.image];
      const kept = images.filter((value) => typeof value === "string" && value);
      if (kept.length === 0) delete node.image;
      else node.image = kept;
    }
  }
  return graph;
}
