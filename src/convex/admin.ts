import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, QueryCtx } from "./_generated/server";
import { ROLES } from "./schema";

/**
 * Public identity helper used everywhere to gate the admin panel.
 *
 * Returns who the current user is and whether they hold admin access.
 * Admin access is granted when either:
 *  - the user's `role` is "admin", or
 *  - their email is listed in the `ADMIN_EMAILS` env var (comma separated),
 *    configured in the project's Keys / Convex environment variables.
 */
export const me = query({
  args: {},
  handler: async (ctx) => {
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
