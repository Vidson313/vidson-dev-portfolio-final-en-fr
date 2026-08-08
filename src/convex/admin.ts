import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, MutationCtx, QueryCtx } from "./_generated/server";
import { Doc } from "./_generated/dataModel";
import { ROLES } from "./schema";
import { isLockedOut, nextAttemptState } from "./loginLockout";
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
 * Record one failed login against `key`, locking the username out once the
 * failure cap is reached. The counter arithmetic lives in ./loginLockout.
 */
async function recordLoginFailure(
  ctx: MutationCtx,
  record: Doc<"adminLoginAttempts"> | null,
  key: string,
  now: number,
): Promise<void> {
  const next = nextAttemptState(record, now);
  if (record) {
    await ctx.db.patch(record._id, next);
  } else {
    await ctx.db.insert("adminLoginAttempts", { key, ...next });
  }
}

/**
 * Username + password login for the admin panel.
 *
 * Credentials come from the ADMIN_USERNAME / ADMIN_PASSWORD Convex env vars
 * (configure in the project's Keys UI). Both are required: with either one
 * missing, password login is refused outright rather than falling back to a
 * built-in default, which would leave the panel open on any deployment where
 * the vars were never set.
 *
 * On success a random bearer token is returned and stored server-side; the
 * client keeps it in localStorage and sends it with every admin request. Any
 * previous session for the same admin is revoked (login rotates sessions).
 *
 * Repeated failures lock the attempted username for an escalating stretch of
 * time. The lockout is keyed on the username that was tried, so an attacker who
 * knows the admin username can deliberately lock them out — an accepted trade
 * for closing off unlimited guessing against this public mutation.
 */
export const loginWithPassword = mutation({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const expectedUser = process.env.ADMIN_USERNAME;
    const expectedPass = process.env.ADMIN_PASSWORD;
    if (!expectedUser || !expectedPass) throw new Error("admin_login_disabled");

    const now = Date.now();
    const key = username.trim().toLowerCase();
    const attempts = await ctx.db
      .query("adminLoginAttempts")
      .withIndex("by_key", (q) => q.eq("key", key))
      .first();

    // Reject before spending time on the password check.
    if (isLockedOut(attempts, now)) {
      throw new Error("too_many_attempts");
    }

    const userOk = await secureEqual(username.trim(), expectedUser);
    const passOk = await secureEqual(password, expectedPass);
    if (!userOk || !passOk) {
      await recordLoginFailure(ctx, attempts, key, now);
      throw new Error("invalid_credentials");
    }

    // Clean slate for this username now that it has authenticated.
    if (attempts) await ctx.db.delete(attempts._id);

    // Rotate: revoke any older sessions for this admin first.
    const old = await ctx.db
      .query("adminSessions")
      .withIndex("by_username", (q) => q.eq("username", expectedUser))
      .collect();
    for (const session of old) await ctx.db.delete(session._id);

    const token = crypto.randomUUID();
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

/*
 * There is deliberately no self-service way to become an admin.
 *
 * An earlier `bootstrapAdmin` mutation promoted the first non-anonymous user to
 * admin whenever no admin existed yet. Because /auth is a public sign-up page,
 * that made admin access a race any visitor could win on a fresh deployment, so
 * it was removed. Admin access now comes from exactly two places, both under
 * the deployment owner's control:
 *
 *  - ADMIN_USERNAME + ADMIN_PASSWORD env vars → admin.loginWithPassword,
 *  - the ADMIN_EMAILS env var, or a `role: "admin"` set by hand on a user
 *    document in the Convex dashboard → recognized by isAdminUser above.
 */
