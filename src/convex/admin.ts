import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, QueryCtx } from "./_generated/server";
import { ROLES } from "./schema";
import { v } from "convex/values";

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

/**
 * Hash both strings and compare the digests. Never short-circuits on a
 * mismatching character, so password comparisons don't leak timing info.
 */
async function secureEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const hex = (buf: ArrayBuffer) =>
    [...new Uint8Array(buf)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  return hex(da) === hex(db);
}

/**
 * Public identity helper used everywhere to gate the admin panel.
 *
 * Returns who the current user is and whether they hold admin access.
 * Two paths grant admin access:
 *  - a valid `token` from admin.loginWithPassword (username/password login), or
 *  - a signed-in Convex Auth user whose `role` is "admin" or whose email is
 *    listed in the ADMIN_EMAILS env var.
 */
export const me = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    // Password-session admins authenticate with a bearer token instead of a
    // Convex Auth identity — check it before falling back to auth.
    if (token) {
      const session = await ctx.db
        .query("adminSessions")
        .withIndex("by_token", (q) => q.eq("token", token))
        .first();
      if (session && session.expiresAt > Date.now()) {
        return {
          isAuthenticated: false,
          isAdmin: true,
          user: { name: session.username, email: null, role: ROLES.ADMIN },
        };
      }
    }

    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return { isAuthenticated: false, isAdmin: false, user: null };
    }
    const user = await ctx.db.get(userId);
    if (!user) {
      return { isAuthenticated: false, isAdmin: false, user: null };
    }
    return {
      isAuthenticated: true,
      isAdmin: await isAdminUser(ctx, user),
      user: {
        name: user.name ?? null,
        email: user.email ?? null,
        role: user.role ?? null,
      },
    };
  },
});

export async function isAdminUser(
  ctx: QueryCtx,
  user: { role?: string | null; email?: string | null },
): Promise<boolean> {
  if (user.role === ROLES.ADMIN) return true;
  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (user.email && adminEmails.includes(user.email.toLowerCase())) return true;
  return false;
}

/**
 * Username + password login for the admin panel.
 *
 * Credentials come from the ADMIN_USERNAME / ADMIN_PASSWORD Convex env vars
 * (configure in the project's Keys UI). Until those are set, the built-in
 * defaults keep the panel usable out of the box. On success a random bearer
 * token is returned and stored server-side; the client keeps it in
 * localStorage and sends it with every admin request. Any previous session
 * for the same admin is revoked (login rotates sessions).
 */
export const loginWithPassword = mutation({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const expectedUser = process.env.ADMIN_USERNAME ?? "admin";
    const expectedPass = process.env.ADMIN_PASSWORD ?? "Vidson051";
    const userOk = await secureEqual(username.trim(), expectedUser);
    const passOk = await secureEqual(password, expectedPass);
    if (!userOk || !passOk) throw new Error("invalid_credentials");

    // Rotate: revoke any older sessions for this admin first.
    const old = await ctx.db
      .query("adminSessions")
      .filter((q) => q.eq(q.field("username"), expectedUser))
      .collect();
    for (const session of old) await ctx.db.delete(session._id);

    const token = crypto.randomUUID();
    const now = Date.now();
    await ctx.db.insert("adminSessions", {
      token,
      username: expectedUser,
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
    });
    return { token, username: expectedUser, expiresAt: now + SESSION_TTL_MS };
  },
});

/** Revoke an admin session (sign out). */
export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const session = await ctx.db
      .query("adminSessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();
    if (session) await ctx.db.delete(session._id);
    return { loggedOut: true };
  },
});

/**
 * Zero-config bootstrap: promote the first signed-in, non-anonymous user to
 * admin. Only runs while no admin exists anywhere AND this user is the only
 * non-anonymous user, so strangers can never grant themselves admin.
 */
export const bootstrapAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { bootstrapped: false };

    const existingAdmin = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("role"), ROLES.ADMIN))
      .first();
    if (existingAdmin !== null) return { bootstrapped: false };

    const user = await ctx.db.get(userId);
    if (!user || user.isAnonymous) return { bootstrapped: false };

    const nonAnonymous = await ctx.db
      .query("users")
      .filter((q) => q.neq(q.field("isAnonymous"), true))
      .collect();
    if (nonAnonymous.length > 1) return { bootstrapped: false };

    await ctx.db.patch(userId, { role: ROLES.ADMIN });
    return { bootstrapped: true };
  },
});
