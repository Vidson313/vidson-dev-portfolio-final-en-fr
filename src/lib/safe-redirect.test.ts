import { describe, expect, it } from "vitest";
import { safeReturnTo } from "./safe-redirect";

const FALLBACK = "/admin";

describe("safeReturnTo", () => {
  it("keeps a root-relative path, including its query and hash", () => {
    expect(safeReturnTo("/admin/posts", FALLBACK)).toBe("/admin/posts");
    expect(safeReturnTo("/admin/posts?page=2#top", FALLBACK)).toBe(
      "/admin/posts?page=2#top",
    );
  });

  it("falls back when returnTo is absent or empty", () => {
    expect(safeReturnTo(null, FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("", FALLBACK)).toBe(FALLBACK);
  });

  it("rejects absolute URLs to another origin", () => {
    expect(safeReturnTo("https://evil.example/admin", FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("javascript:alert(1)", FALLBACK)).toBe(FALLBACK);
  });

  it("rejects protocol-relative URLs that browsers send off-origin", () => {
    expect(safeReturnTo("//evil.example", FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("//evil.example/admin", FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("/\\evil.example", FALLBACK)).toBe(FALLBACK);
  });

  it("rejects paths carrying control characters", () => {
    expect(safeReturnTo("/\nhttps://evil.example", FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("/\tadmin", FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("/admin\u0000", FALLBACK)).toBe(FALLBACK);
  });

  it("rejects relative paths that could escape the current directory", () => {
    expect(safeReturnTo("admin/posts", FALLBACK)).toBe(FALLBACK);
    expect(safeReturnTo("../../etc", FALLBACK)).toBe(FALLBACK);
  });
});
