import { describe, expect, it } from "vitest";
import {
  isRateLimited,
  nextCounterState,
  rateLimitMessage,
  retryAfterMs,
  RATE_LIMITS,
} from "./rateLimit";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const rule = RATE_LIMITS["inquiries:create"]; // 5 / hour

describe("rateLimit arithmetic", () => {
  it("starts a fresh window on the first call", () => {
    expect(nextCounterState(null, 1_000, rule)).toEqual({
      windowStart: 1_000,
      count: 1,
    });
  });

  it("increments within the same window", () => {
    const state = nextCounterState(null, 1_000, rule);
    expect(nextCounterState(state, 1_000, rule)).toEqual({
      windowStart: 1_000,
      count: 2,
    });
  });

  it("starts over once the window has fully elapsed", () => {
    const state = { windowStart: 1_000, count: 5 };
    expect(nextCounterState(state, 1_000 + HOUR_MS, rule)).toEqual({
      windowStart: 1_000 + HOUR_MS,
      count: 1,
    });
    // …even a single millisecond before expiry keeps counting up.
    expect(nextCounterState(state, 1_000 + HOUR_MS - 1, rule)).toEqual({
      windowStart: 1_000,
      count: 6,
    });
  });

  it("limits at the rule's cap, not above it", () => {
    expect(isRateLimited({ windowStart: 0, count: 5 }, rule)).toBe(false);
    expect(isRateLimited({ windowStart: 0, count: 6 }, rule)).toBe(true);
  });

  it("reports how long a blocked caller must wait", () => {
    const state = { windowStart: 1_000, count: 6 };
    expect(retryAfterMs(state, 1_000 + 20 * MINUTE_MS, rule)).toBe(40 * MINUTE_MS);
    expect(retryAfterMs(state, 1_000 + HOUR_MS, rule)).toBe(0);
    expect(retryAfterMs(state, 1_000 + HOUR_MS + 5_000, rule)).toBe(0);
  });

  it("phrases the message in whole minutes, never zero", () => {
    expect(rateLimitMessage(30_000)).toBe("rate_limited:1");
    expect(rateLimitMessage(40 * MINUTE_MS)).toBe("rate_limited:40");
  });
});
