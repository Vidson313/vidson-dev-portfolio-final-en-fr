import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";
import {
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from "@/lib/admin-session";
import { safeReturnTo } from "@/lib/safe-redirect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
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
  const { t } = useLang();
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4">
      {/* Ambient background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(600px 320px at 50% -10%, rgba(249,115,22,0.14), transparent 70%), radial-gradient(500px 300px at 85% 110%, rgba(249,115,22,0.08), transparent 70%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px]" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative w-full max-w-sm"
      >
        <div className="rounded-3xl border border-white/10 bg-zinc-950/80 p-8 backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10">
              <Lock className="size-6 text-orange-400" />
            </div>
            <h1 className="mt-5 text-xl font-bold tracking-tight text-white">
              {t("admin.login.title")}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {t("admin.login.subtitle")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="admin-username" className="text-xs text-zinc-400">
                {t("admin.login.username")}
              </Label>
              <Input
                id="admin-username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20"
                dir="ltr"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="admin-password" className="text-xs text-zinc-400">
                {t("admin.login.password")}
              </Label>
              <Input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20"
                dir="ltr"
              />
            </div>

            {notice && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-red-300"
              >
                {notice}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                t("admin.login.submit")
              )}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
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
      </motion.div>
    </div>
  );
}
