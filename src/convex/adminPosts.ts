import {
  mutation,
  query,
  QueryCtx,
  MutationCtx,
} from "./_generated/server";
import { api } from "./_generated/api";
import { postStatusValidator } from "./schema";
import { v } from "convex/values";

type AdminCtx = QueryCtx | MutationCtx;

async function guard(ctx: AdminCtx, token?: string) {
  const me = await ctx.runQuery(api.admin.me, { token: token ?? undefined });
  if (!me.isAdmin) throw new Error("admin_only");
}

function slugify(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function ensureUniqueSlug(ctx: AdminCtx, slug: string, exceptId?: string) {
  const existing = await ctx.db
    .query("posts")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first();
  if (existing && existing._id !== exceptId) throw new Error("slug_taken");
}

/** All posts including drafts, newest first. Admin only. */
export const list = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    return await ctx.db.query("posts").order("desc").collect();
  },
});

/** Single post by id. Admin only. */
export const get = query({
  args: { id: v.id("posts"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    return await ctx.db.get(id);
  },
});

const postFields = {
  title: v.optional(v.string()),
  titleFa: v.optional(v.string()),
  slug: v.optional(v.string()),
  excerpt: v.optional(v.string()),
  excerptFa: v.optional(v.string()),
  content: v.optional(v.string()),
  contentFa: v.optional(v.string()),
  tag: v.optional(v.string()),
  status: v.optional(postStatusValidator),
  scheduledAt: v.optional(v.number()),
  coverImage: v.optional(v.string()),
  tags: v.optional(v.array(v.string())),
  seoTitle: v.optional(v.string()),
  seoDescription: v.optional(v.string()),
  focusKeyword: v.optional(v.string()),
  ogTitle: v.optional(v.string()),
  ogDescription: v.optional(v.string()),
  ogImage: v.optional(v.string()),
  canonicalUrl: v.optional(v.string()),
};

/** Create a blog post. Admin only. Notifies subscribers on publish. */
export const create = mutation({
  args: {
    token: v.optional(v.string()),
    ...postFields,
    title: v.string(),
    titleFa: v.string(),
  },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    const slug = slugify(args.slug ?? args.title);
    if (!slug) throw new Error("slug_required");
    await ensureUniqueSlug(ctx, slug);

    const now = Date.now();
    const status = args.status ?? "draft";
    const scheduledAt = args.scheduledAt;
    const publishedAt =
      status === "scheduled" && scheduledAt ? scheduledAt : now;

    const id = await ctx.db.insert("posts", {
      title: args.title.trim(),
      titleFa: args.titleFa.trim(),
      slug,
      excerpt: args.excerpt?.trim() ?? "",
      excerptFa: args.excerptFa?.trim() ?? "",
      content: args.content?.trim() ?? "",
      contentFa: args.contentFa?.trim() ?? "",
      tag: args.tag?.trim() || "General",
      author: "VIDSON",
      publishedAt,
      status,
      scheduledAt: status === "scheduled" ? scheduledAt : undefined,
      coverImage: args.coverImage?.trim() || undefined,
      tags: args.tags ?? [],
      seoTitle: args.seoTitle?.trim() || undefined,
      seoDescription: args.seoDescription?.trim() || undefined,
      focusKeyword: args.focusKeyword?.trim() || undefined,
      ogTitle: args.ogTitle?.trim() || undefined,
      ogDescription: args.ogDescription?.trim() || undefined,
      ogImage: args.ogImage?.trim() || undefined,
      canonicalUrl: args.canonicalUrl?.trim() || undefined,
      updatedAt: now,
    });

    if (status === "published") {
      await ctx.scheduler.runAfter(0, api.subscribers.notifyNewPost, {
        slug,
        title: args.title.trim(),
        excerpt: args.excerpt?.trim() ?? "",
      });
    }
    return id;
  },
});

/** Update a blog post. Admin only. Notifies subscribers when newly published. */
export const update = mutation({
  args: { token: v.optional(v.string()), id: v.id("posts"), ...postFields },
  handler: async (ctx, args) => {
    await guard(ctx, args.token);
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("not_found");

    let slug = existing.slug;
    if (args.slug !== undefined) {
      slug = slugify(args.slug);
      if (!slug) throw new Error("slug_required");
      await ensureUniqueSlug(ctx, slug, args.id);
    }

    const status = args.status ?? existing.status;
    const scheduledAt = args.scheduledAt ?? existing.scheduledAt;
    const publishedAt =
      status === "scheduled" && scheduledAt
        ? scheduledAt
        : existing.publishedAt;

    await ctx.db.patch(args.id, {
      title: args.title?.trim() ?? existing.title,
      titleFa: args.titleFa?.trim() ?? existing.titleFa,
      slug,
      excerpt: args.excerpt?.trim() ?? existing.excerpt,
      excerptFa: args.excerptFa?.trim() ?? existing.excerptFa,
      content: args.content?.trim() ?? existing.content,
      contentFa: args.contentFa?.trim() ?? existing.contentFa,
      tag: args.tag?.trim() || existing.tag,
      status,
      publishedAt,
      scheduledAt:
        status === "scheduled" ? (scheduledAt ?? undefined) : undefined,
      coverImage:
        args.coverImage !== undefined
          ? args.coverImage.trim() || undefined
          : existing.coverImage,
      tags: args.tags !== undefined ? args.tags : existing.tags,
      seoTitle:
        args.seoTitle !== undefined
          ? args.seoTitle.trim() || undefined
          : existing.seoTitle,
      seoDescription:
        args.seoDescription !== undefined
          ? args.seoDescription.trim() || undefined
          : existing.seoDescription,
      focusKeyword:
        args.focusKeyword !== undefined
          ? args.focusKeyword.trim() || undefined
          : existing.focusKeyword,
      ogTitle:
        args.ogTitle !== undefined
          ? args.ogTitle.trim() || undefined
          : existing.ogTitle,
      ogDescription:
        args.ogDescription !== undefined
          ? args.ogDescription.trim() || undefined
          : existing.ogDescription,
      ogImage:
        args.ogImage !== undefined
          ? args.ogImage.trim() || undefined
          : existing.ogImage,
      canonicalUrl:
        args.canonicalUrl !== undefined
          ? args.canonicalUrl.trim() || undefined
          : existing.canonicalUrl,
      updatedAt: Date.now(),
    });

    if (status === "published" && existing.status !== "published") {
      await ctx.scheduler.runAfter(0, api.subscribers.notifyNewPost, {
        slug,
        title: args.title?.trim() ?? existing.title,
        excerpt: args.excerpt?.trim() ?? existing.excerpt,
      });
    }
    return args.id;
  },
});

/** Delete a blog post. Admin only. */
export const remove = mutation({
  args: { id: v.id("posts"), token: v.optional(v.string()) },
  handler: async (ctx, { id, token }) => {
    await guard(ctx, token);
    await ctx.db.delete(id);
    return id;
  },
});

/** Change a post's publish status (draft / published / scheduled). */
export const setStatus = mutation({
  args: {
    id: v.id("posts"),
    status: postStatusValidator,
    scheduledAt: v.optional(v.number()),
    token: v.optional(v.string()),
  },
  handler: async (ctx, { id, status, scheduledAt, token }) => {
    await guard(ctx, token);
    const post = await ctx.db.get(id);
    if (!post) throw new Error("not_found");

    const nextScheduledAt =
      status === "scheduled"
        ? scheduledAt ?? post.scheduledAt ?? Date.now()
        : undefined;
    await ctx.db.patch(id, {
      status,
      scheduledAt: nextScheduledAt,
      publishedAt:
        status === "scheduled" && nextScheduledAt
          ? nextScheduledAt
          : status === "published"
            ? Date.now()
            : post.publishedAt,
      updatedAt: Date.now(),
    });

    if (status === "published" && post.status !== "published") {
      await ctx.scheduler.runAfter(0, api.subscribers.notifyNewPost, {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
      });
    }
    return id;
  },
});
