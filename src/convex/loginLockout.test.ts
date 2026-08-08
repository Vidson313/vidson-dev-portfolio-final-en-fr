import { describe, expect, it } from "vitest";
import {
  isLockedOut,
  LOCKOUT_BASE_MS,
  LOCKOUT_MAX_MS,
  lockoutDurationMs,
  LOGIN_WINDOW_MS,
  MAX_LOGIN_FAILURES,
  nextAttemptState,
  type LoginAttemptState,
} from "./loginLockout";

const NOW = 1_700_000_000_000;

describe("isLockedOut", () => {
  it("treats a username with no attempt history as free to try", () => {
    expect(isLockedOut(null, NOW)).toBe(false);
  });

  it("does not lock out while failures stay under the cap", () => {
    const record: LoginAttemptState = {
      failures: MAX_LOGIN_FAILURES - 1,
      lastFailedAt: NOW,
    };
    expect(isLockedOut(record, NOW)).toBe(false);
  });

  it("locks out until lockedUntil passes", () => {
    const record: LoginAttemptState = {
      failures: MAX_LOGIN_FAILURES,
      lastFailedAt: NOW,
      lockedUntil: NOW + LOCKOUT_BASE_MS,
    };
    expect(isLockedOut(record, NOW)).toBe(true);
    expect(isLockedOut(record, NOW + LOCKOUT_BASE_MS - 1)).toBe(true);
    expect(isLockedOut(record, NOW + LOCKOUT_BASE_MS)).toBe(false);
  });
});

describe("lockoutDurationMs", () => {
  it("uses the base interval for the first batch of failures", () => {
    expect(lockoutDurationMs(MAX_LOGIN_FAILURES)).toBe(LOCKOUT_BASE_MS);
    expect(lockoutDurationMs(MAX_LOGIN_FAILURES * 2 - 1)).toBe(LOCKOUT_BASE_MS);
  });

  it("doubles for every further batch", () => {
    expect(lockoutDurationMs(MAX_LOGIN_FAILURES * 2)).toBe(LOCKOUT_BASE_MS * 2);
    expect(lockoutDurationMs(MAX_LOGIN_FAILURES * 3)).toBe(LOCKOUT_BASE_MS * 4);
  });

  it("never escalates past the ceiling", () => {
    expect(lockoutDurationMs(MAX_LOGIN_FAILURES * 100)).toBe(LOCKOUT_MAX_MS);
  });
});

describe("nextAttemptState", () => {
  it("starts the counter at one for a first failure", () => {
    expect(nextAttemptState(null, NOW)).toEqual({
      failures: 1,
      lastFailedAt: NOW,
    });
  });

  it("increments within the window without locking", () => {
    const next = nextAttemptState({ failures: 2, lastFailedAt: NOW }, NOW + 1000);
    expect(next.failures).toBe(3);
    expect(next.lastFailedAt).toBe(NOW + 1000);
    expect(next.lockedUntil).toBeUndefined();
  });

  it("locks out on the failure that reaches the cap", () => {
    const next = nextAttemptState(
      { failures: MAX_LOGIN_FAILURES - 1, lastFailedAt: NOW },
      NOW + 1000,
    );
    expect(next.failures).toBe(MAX_LOGIN_FAILURES);
    expect(next.lockedUntil).toBe(NOW + 1000 + LOCKOUT_BASE_MS);
  });

  it("restarts the count after a quiet stretch longer than the window", () => {
    const later = NOW + LOGIN_WINDOW_MS + 1;
    const next = nextAttemptState(
      { failures: MAX_LOGIN_FAILURES - 1, lastFailedAt: NOW },
      later,
    );
    expect(next.failures).toBe(1);
    expect(next.lockedUntil).toBeUndefined();
  });

  it("keeps the streak for someone who resumes the moment a lockout ends", () => {
    const served = NOW + LOCKOUT_BASE_MS;
    const next = nextAttemptState(
      {
        failures: MAX_LOGIN_FAILURES,
        lastFailedAt: NOW,
        lockedUntil: served,
      },
      served,
    );
    expect(next.failures).toBe(MAX_LOGIN_FAILURES + 1);
    expect(next.lockedUntil).toBe(served + LOCKOUT_BASE_MS);
  });

  it("forgets a served lockout once the window passes without a new failure", () => {
    const served = NOW + LOCKOUT_BASE_MS;
    const next = nextAttemptState(
      {
        failures: MAX_LOGIN_FAILURES,
        lastFailedAt: NOW,
        lockedUntil: served,
      },
      served + LOGIN_WINDOW_MS + 1,
    );
    expect(next.failures).toBe(1);
    expect(next.lockedUntil).toBeUndefined();
  });

  it("escalates the lockout for someone who keeps guessing through it", () => {
    // Walk to the cap, then keep failing the instant each lockout expires.
    let state = nextAttemptState(null, NOW);
    let now = NOW;
    for (let i = 1; i < MAX_LOGIN_FAILURES; i++) {
      now += 1000;
      state = nextAttemptState(state, now);
    }
    expect(state.lockedUntil).toBe(now + LOCKOUT_BASE_MS);

    // A second full batch of failures buys the attacker twice the wait.
    for (let i = 0; i < MAX_LOGIN_FAILURES; i++) {
      now = state.lockedUntil!;
      state = nextAttemptState(state, now);
    }
    expect(state.failures).toBe(MAX_LOGIN_FAILURES * 2);
    expect(state.lockedUntil).toBe(now + LOCKOUT_BASE_MS * 2);
  });
});
