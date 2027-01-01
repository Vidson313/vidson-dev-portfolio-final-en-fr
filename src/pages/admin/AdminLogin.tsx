import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";
import { useSeo } from "@/lib/seo";
import {
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from "@/lib/admin-session";
import { safeReturnTo } from "@/lib/safe-redirect";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";

/** Localized message for the error codes thrown by admin.loginWithPassword. */
function loginErrorKey(message: string): string {
  // Convex wraps thrown errors, so the code arrives inside a longer string.
  if (message.includes("too_many_attempts")) return "admin.login.locked";
  if (message.includes("admin_login_disabled")) return "admin.login.disabled";
  return "admin.login.error";
}

/**
 * Sign-in page for the admin panel. Credentials come exclusively from the
 * ADMIN_USERNAME / ADMIN_PASSWORD Convex env vars (set them in the project's
 * Keys UI) — there is no built-in default password, so until both are set
 * password login is disabled outright. On success the bearer token is kept in
 * localStorage and sent with every admin request.
 */
export default function AdminLogin() {
  const { t, lang } = useLang();
  // The admin area is private: keep it out of search indexes entirely.
  useSeo({
    title: `${t("admin.login.title")} — VIDSON.DEV`,
    description: t("admin.login.subtitle"),
    lang,
    noindex: true,
  });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useMutation(api.admin.loginWithPassword);
  const me = useQuery(api.admin.me, { token: getAdminToken() ?? undefined });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Arriving with ?expired means the stored token was rejected: drop it, then
  // derive the notice from the URL rather than mirroring it into state.
  const sessionExpired = searchParams.get("expired") !== null;
  useEffect(() => {
    if (sessionExpired) clearAdminToken();
  }, [sessionExpired]);

  const notice = error ?? (sessionExpired ? t("admin.login.expired") : null);

  // Already an admin (password session or Convex Auth)? Straight to the panel.
  if (me?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError(t("admin.login.error"));
      return;
    }
    setLoading(true);
    try {
      const result = await login({ username: username.trim(), password });
      setAdminToken(result.token);
      navigate(safeReturnTo(searchParams.get("returnTo"), "/admin"));
    } catch (err) {
      console.error("Admin login failed:", err);
      const message = err instanceof Error ? err.message : "";
      setError(t(loginErrorKey(message)));
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-8">
      {/* Ambient background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(600px 320px at 50% -10%, rgba(255,94,0,0.14), transparent 70%), radial-gradient(500px 300px at 85% 110%, rgba(112,0,255,0.12), transparent 70%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 opacity-[0.25] [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px]" />

      <div className="login-wrapper">
        <div className="login-card">
          <div className="glow-blob blob-1" />
          <div className="glow-blob blob-2" />
          <div className="dark-overlay" />

          <div className="view-container">
            <div className="form-view" id="login-view">
              <div className="header">
                <div className="decorative-dot" />
                <h1 className="title">{t("admin.login.title")}</h1>
                <p className="subtitle">{t("admin.login.subtitle")}</p>
              </div>

              {notice && (
                <p
                  role="alert"
                  className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-red-300"
                >
                  {notice}
                </p>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="input-group">
                  <label htmlFor="admin-username" className="sr-only">
                    {t("admin.login.username")}
                  </label>
                  <input
                    id="admin-username"
                    name="username"
                    type="text"
                    className="input-field"
                    placeholder={t("admin.login.username")}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    dir="ltr"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="admin-password" className="sr-only">
                    {t("admin.login.password")}
                  </label>
                  <input
                    id="admin-password"
                    name="password"
                    type="password"
                    className="input-field"
                    placeholder={t("admin.login.password")}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    dir="ltr"
                  />
                </div>

                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    setError(
                      lang === "fa"
                        ? "تنظیم مجدد رمز عبور از طریق متغیرهای محیطی در سرور انجام می‌شود."
                        : "Password reset is managed via ADMIN_PASSWORD environment variable.",
                    );
                  }}
                  className="forgot-link"
                >
                  {lang === "fa" ? "فراموشی رمز عبور؟" : "Forgot password?"}
                </a>

                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? (
                    <span className="inline-flex items-center justify-center gap-2">
                      <Loader2 className="size-4 animate-spin" />
                      {t("admin.login.submit")}
                    </span>
                  ) : (
                    t("admin.login.submit")
                  )}
                </button>
              </form>
            </div>

            {/* Back to site link */}
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-400 transition-colors hover:text-white"
              >
                <ArrowLeft className="size-3.5 rtl:rotate-180" />
                {t("admin.login.backToSite")}
              </Link>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-600">
                <ShieldCheck className="size-3.5" />
                VIDSON.DEV
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
