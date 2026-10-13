import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyRecaptchaToken } from "./recaptcha";

/**
 * The client is only a convenience layer here: these assertions pin down that
 * a missing or forged token is rejected server-side whenever a secret is
 * configured, which is the whole point of having reCAPTCHA at all.
 */
describe("verifyRecaptchaToken", () => {
  const hadSecret = process.env.RECAPTCHA_SECRET_KEY;
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (hadSecret === undefined) {
      delete process.env.RECAPTCHA_SECRET_KEY;
    } else {
      process.env.RECAPTCHA_SECRET_KEY = hadSecret;
    }
  });

  const respond = (body: unknown, ok = true) => {
    fetchMock.mockResolvedValueOnce({ ok, json: async () => body });
  };

  it("passes without a token when no secret key is configured (dev/test)", async () => {
    delete process.env.RECAPTCHA_SECRET_KEY;

    await expect(verifyRecaptchaToken(null)).resolves.toBe(true);
    await expect(verifyRecaptchaToken(undefined)).resolves.toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an omitted token when a secret key is configured", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "test-secret";

    await expect(verifyRecaptchaToken(null)).resolves.toBe(false);
    await expect(verifyRecaptchaToken(undefined)).resolves.toBe(false);
    await expect(verifyRecaptchaToken("")).resolves.toBe(false);
    // Skipping the token entirely must never reach Google.
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a token Google confirms", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "test-secret";
    respond({ success: true, hostname: "aminseraj.eu.cc" });

    await expect(verifyRecaptchaToken("good-token")).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(String(init.body)).toContain("secret=test-secret");
    expect(String(init.body)).toContain("response=good-token");
  });

  it("rejects a token Google refuses", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "test-secret";
    respond({ success: false, "error-codes": ["invalid-input-response"] });

    await expect(verifyRecaptchaToken("forged-token")).resolves.toBe(false);
  });

  it("falls back to the recaptcha.net mirror when google.com fails", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "test-secret";
    fetchMock
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });

    await expect(verifyRecaptchaToken("good-token")).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toContain("recaptcha.net");
  });

  it("rejects when every endpoint is unreachable", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "test-secret";
    fetchMock.mockRejectedValue(new Error("network down"));

    await expect(verifyRecaptchaToken("good-token")).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
