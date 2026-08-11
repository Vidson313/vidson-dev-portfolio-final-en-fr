/**
 * Rate limiting for the public, unauthenticated mutations.
 *
 * The arithmetic is kept pure (like loginLockout.ts) so the rule that actually
 * protects the forms can be unit-tested directly; `enforceRateLimit` is the
 * only part that touches the database.
 */

import type { MutationCtx } from "./_generated/server";

/** A fixed-window allowance: at most `limit` calls per `windowMs`. */
export type RateLimitRule = { limit: number; windowMs: number };

const HOUR_MS = 60 * 60 * 1000;

/**
 * One rule per public mutation. The numbers are set well above what a human
 * filling in a form does (nobody sends six project briefs in an hour) and far
 * below what a script needs to be worth writing.
 */
export const RATE_LIMITS = {
  "inquiries:create": { limit: 5, windowMs: HOUR_MS },
  "consultations:create": { limit: 5, windowMs: HOUR_MS },
  "subscribers:subscribe": { limit: 5, windowMs: HOUR_MS },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitBucket = keyof typeof RATE_LIMITS;

/** The parts of a rateLimitCounters row the rule depends on. */
export type CounterState = { windowStart: number; count: number };

/** Rows older than this are swept away opportunistically. */
export const COUNTER_TTL_MS = 24 * HOUR_MS;
/** How many stale rows one call may clean up, so a sweep never blocks a form. */
export const SWEEP_BATCH = 5;

/**
 * The counter state after one more call at `now`.
 *
 * A window that has fully elapsed is replaced rather than extended, so the
 * allowance refills in one step instead of sliding — cheap to store (a single
 * row per key) and easy to explain to whoever hits the limit.
 */
export function nextCounterState(
  record: CounterState | null,
  now: number,
  rule: RateLimitRule,
): CounterState {
  if (!record || now - record.windowStart >= rule.windowMs) {
    return { windowStart: now, count: 1 };
  }
  return { windowStart: record.windowStart, count: record.count + 1 };
}

/** True when `state` (already counting the current call) is over the rule. */
export function isRateLimited(state: CounterState, rule: RateLimitRule): boolean {
  return state.count > rule.limit;
}

/** Milliseconds until the window holding `state` reopens. Never negative. */
export function retryAfterMs(
  state: CounterState,
  now: number,
  rule: RateLimitRule,
): number {
  return Math.max(0, state.windowStart + rule.windowMs - now);
}

/** A limit message the form can show as-is, rounded up to whole minutes. */
export function rateLimitMessage(retryMs: number): string {
  const minutes = Math.max(1, Math.ceil(retryMs / 60_000));
  return `rate_limited:${minutes}`;
}

/**
 * Count this call against `bucket` and throw once the caller is over the rule.
 *
 * Keyed on the client IP from `ctx.meta.getRequestMetadata()`. Calls with no IP
 * (scheduled jobs, and any deployment that does not report one) are let
 * through: an unattributable call shares its key with every other one, so
 * counting them would let a single bot lock out the whole site.
 */
export async function enforceRateLimit(
  ctx: MutationCtx,
  bucket: RateLimitBucket,
): Promise<void> {
  const rule = RATE_LIMITS[bucket];
  const now = Date.now();

  let ip: string | null = null;
  try {
    ip = (await ctx.meta.getRequestMetadata()).ip;
  } catch {
    // Older deployments do not expose request metadata; fall through unlimited
    // rather than break the form.
    return;
  }
  if (!ip) return;

  const existing = await ctx.db
    .query("rateLimitCounters")
    .withIndex("by_bucket_key", (q) => q.eq("bucket", bucket).eq("key", ip))
    .first();

  const next = nextCounterState(existing, now, rule);

  if (existing) {
    await ctx.db.patch(existing._id, next);
  } else {
    await ctx.db.insert("rateLimitCounters", { bucket, key: ip, ...next });
    await sweepExpired(ctx, now);
  }

  if (isRateLimited(next, rule)) {
    throw new Error(rateLimitMessage(retryAfterMs(next, now, rule)));
  }
}

/**
 * Drop a few long-dead counters. Runs only when a new key appears, which is
 * exactly when the table grows, so the sweep keeps pace without a cron job.
 */
async function sweepExpired(ctx: MutationCtx, now: number): Promise<void> {
  const stale = await ctx.db
    .query("rateLimitCounters")
    .withIndex("by_windowStart", (q) =>
      q.lt("windowStart", now - COUNTER_TTL_MS),
    )
    .take(SWEEP_BATCH);
  for (const row of stale) await ctx.db.delete(row._id);
}
