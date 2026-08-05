const ADMIN_TOKEN_KEY = "vidson_admin_token";

/** Read the admin session token from localStorage. */
export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

/** Persist a fresh admin session token. */
export function setAdminToken(token: string): void {
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

/** Clear the admin session token (sign out / expired session). */
export function clearAdminToken(): void {
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}
