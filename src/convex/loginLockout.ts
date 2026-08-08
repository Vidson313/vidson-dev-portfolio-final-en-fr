/**
 * Pure lockout arithmetic for admin password login.
 *
 * Kept free of Convex context so the rule that actually protects the panel can
 * be unit-tested directly; admin.ts owns the database reads and writes.
 */

/** Consecutive failures before a username is locked out. */
export const MAX_LOGIN_FAILURES = 5;
/** Quiet stretch after which an idle streak is forgotten. */
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
/** Lockout applied the first time the cap is reached. */
export const LOCKOUT_BASE_MS = 5 * 60 * 1000;
/** Ceiling on the escalation, so a lockout can never be indefinite. */
export const LOCKOUT_MAX_MS = 24 * 60 * 60 * 1000;

/** The parts of an adminLoginAttempts row the rule depends on. */
export type LoginAttemptState = {
  failures: number;
  lastFailedAt: number;
  lockedUntil?: number;
};

/**
 * How long a lockout lasts at `failures` consecutive failures.
 *
 * Doubles for every further batch of MAX_LOGIN_FAILURES, so a persistent
 * guesser buys exponentially less throughput, while someone who fat-fingers
 * their password a handful of times waits only the base interval.
 */
export function lockoutDurationMs(failures: number): number {
  const steps = Math.max(
    0,
    Math.floor((failures - MAX_LOGIN_FAILURES) / MAX_LOGIN_FAILURES),
  );
  return Math.min(LOCKOUT_BASE_MS * 2 ** steps, LOCKOUT_MAX_MS);
}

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
 * A streak is forgotten once it has been quiet for LOGIN_WINDOW_MS, measured
 * from whichever came later: the last failure, or the end of the lockout it
 * triggered. Measuring from the end of the lockout is what makes escalation
 * work — otherwise serving a lockout longer than the window would reset the
 * count, and an attacker could sit at the base interval forever.
 */
export function nextAttemptState(
  record: LoginAttemptState | null,
  now: number,
): LoginAttemptState {
  if (!record) return { failures: 1, lastFailedAt: now };

  const streakEndedAt = Math.max(record.lastFailedAt, record.lockedUntil ?? 0);
  const decayed = now - streakEndedAt > LOGIN_WINDOW_MS;
  const failures = decayed ? 1 : record.failures + 1;

  return {
    failures,
    lastFailedAt: now,
    // `undefined` clears the field, so a sub-cap count leaves the user unlocked.
    lockedUntil:
      failures >= MAX_LOGIN_FAILURES
        ? now + lockoutDurationMs(failures)
        : undefined,
  };
}
