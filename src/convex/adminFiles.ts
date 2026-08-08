import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

type AdminCtx = QueryCtx | MutationCtx;

async function guard(ctx: AdminCtx, token?: string) {
  const me = await ctx.runQuery(api.admin.me, { token });
  if (!me.isAdmin) throw new Error("admin_only");
}

/**
 * Image uploads for the admin panel, backed by Convex file storage.
 *
 * The flow is the standard three-step one:
 *  1. the panel asks for an upload URL (this file, admin only),
 *  2. the browser POSTs the file straight to that URL — the bytes never pass
 *     through a Convex function, so there is no size limit to work around,
 *  3. the panel exchanges the returned storage id for a permanent URL and
 *     stores that string in the post's `coverImage` / project's `image` field.
 *
 * Storing the resolved URL (rather than the storage id) keeps every existing
 * reader unchanged: the public pages already render those fields as plain
 * image URLs, and pasting an external URL by hand still works.
 */

/**
 * A short-lived, single-use URL to POST one file to. Gated on the admin token
 * because anyone holding this URL can write a file into the deployment.
 */
export const generateUploadUrl = mutation({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    await guard(ctx, token);
    return await ctx.storage.generateUploadUrl();
  },
});

/** The permanent public URL of an uploaded file. */
export const getUrl = query({
  args: { storageId: v.id("_storage"), token: v.optional(v.string()) },
  handler: async (ctx, { storageId, token }) => {
    await guard(ctx, token);
    const url = await ctx.storage.getUrl(storageId);
    if (!url) throw new Error("upload_missing");
    return url;
  },
});
