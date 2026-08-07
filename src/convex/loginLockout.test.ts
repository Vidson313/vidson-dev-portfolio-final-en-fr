import { describe, expect, it } from "vitest";
import {
  isLockedOut,
  LOGIN_LOCKOUT_MS,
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
      lockedUntil: NOW + LOGIN_LOCKOUT_MS,
    };
    expect(isLockedOut(record, NOW)).toBe(true);
    expect(isLockedOut(record, NOW + LOGIN_LOCKOUT_MS - 1)).toBe(true);
    expect(isLockedOut(record, NOW + LOGIN_LOCKOUT_MS)).toBe(false);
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
    expect(next.lockedUntil).toBe(NOW + 1000 + LOGIN_LOCKOUT_MS);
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

  it("restarts the count once a lockout has been served", () => {
    const served = NOW + LOGIN_LOCKOUT_MS;
    const next = nextAttemptState(
      {
        failures: MAX_LOGIN_FAILURES,
        lastFailedAt: NOW,
        lockedUntil: served,
      },
      served,
    );
    expect(next.failures).toBe(1);
    expect(next.lockedUntil).toBeUndefined();
  });

  it("re-locks after the cap is hit a second time", () => {
    let state = nextAttemptState(null, NOW);
    for (let i = 1; i < MAX_LOGIN_FAILURES; i++) {
      state = nextAttemptState(state, NOW + i);
    }
    expect(isLockedOut(state, NOW + MAX_LOGIN_FAILURES)).toBe(true);

    const served = state.lockedUntil!;
    let after = nextAttemptState(state, served);
    expect(isLockedOut(after, served)).toBe(false);
    for (let i = 1; i < MAX_LOGIN_FAILURES; i++) {
      after = nextAttemptState(after, served + i);
    }
    expect(isLockedOut(after, served + MAX_LOGIN_FAILURES)).toBe(true);
  });
});
