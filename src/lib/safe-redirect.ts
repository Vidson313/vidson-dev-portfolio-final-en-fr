/**
 * Post-login redirect validation.
 *
 * `?returnTo=` comes straight from the URL, so an attacker can put anything in
 * it. Only same-origin paths are honoured; anything else falls back to
 * `fallback`, which keeps the admin login from being used as an open redirect
 * onto a look-alike sign-in page.
 */
export function safeReturnTo(
  returnTo: string | null,
  fallback: string,
): string {
  if (!returnTo) return fallback;

  // Must be a root-relative path. "//host" and "/\host" are protocol-relative
  // URLs that browsers send off-origin, so they are not paths for our purposes.
  if (!returnTo.startsWith("/")) return fallback;
  if (returnTo.startsWith("//") || returnTo.startsWith("/\\")) return fallback;

  // Control characters (newlines, tabs, NUL) are stripped by some URL parsers,
  // which can turn an apparently-relative value back into an absolute one.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(returnTo)) return fallback;

  return returnTo;
}
