/**
 * Pure lockout arithmetic for admin password login.
 *
 * Kept free of Convex context so the rule that actually protects the panel can
 * be unit-tested directly; admin.ts owns the database reads and writes.
 */

/** Consecutive failures before a username is locked out. */
export const MAX_LOGIN_FAILURES = 5;
/** Failures older than this stop counting toward the lockout. */
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
/** How long a username stays locked once the cap is hit. */
export const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

/** The parts of an adminLoginAttempts row the rule depends on. */
export type LoginAttemptState = {
  failures: number;
  lastFailedAt: number;
  lockedUntil?: number;
};

/** True while `record` is inside an unexpired lockout. */
export function isLockedOut(
  record: LoginAttemptState | null,
  now: number,
): boolean {
  return record?.lockedUntil !== undefined && record.lockedUntil > now;
}

/**
 * The counter state after one more failed attempt at `now`.
 *
 * The count restarts when the previous lockout has been served, or when the
 * last failure is older than the window — so occasional typos never accumulate
 * into a lockout, while a burst of guesses does.
 */
export function nextAttemptState(
  record: LoginAttemptState | null,
  now: number,
): LoginAttemptState {
  if (!record) return { failures: 1, lastFailedAt: now };

  const lockServed =
    record.lockedUntil !== undefined && record.lockedUntil <= now;
  const windowPassed = now - record.lastFailedAt > LOGIN_WINDOW_MS;
  const failures = lockServed || windowPassed ? 1 : record.failures + 1;

  return {
    failures,
    lastFailedAt: now,
    // `undefined` clears the field, so a sub-cap count leaves the user unlocked.
    lockedUntil:
      failures >= MAX_LOGIN_FAILURES ? now + LOGIN_LOCKOUT_MS : undefined,
  };
}
