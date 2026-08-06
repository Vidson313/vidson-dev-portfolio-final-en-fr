import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { clearAdminToken, getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { useMutation, useQuery } from "convex/react";
import { Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";

/**
 * Guards the admin-only area.
 *
 * Two identities can pass:
 *  - a password-session admin holding a valid bearer token (localStorage),
 *  - a Convex Auth user whose role/email grants admin access.
 *
 * Signed-out visitors are sent to /admin/login (keeps their intended
 * destination in returnTo); expired tokens are cleared and the user is asked
 * to sign in again; signed-in non-admins see an access-denied page.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth();
  const [token] = useState(getAdminToken);
  const me = useQuery(api.admin.me, { token: token ?? undefined });
  const bootstrap = useMutation(api.admin.bootstrapAdmin);
  const location = useLocation();
  const { t } = useLang();

  // Zero-config bootstrap for Convex Auth owners (see admin.bootstrapAdmin).
  useEffect(() => {
    if (me && me.isAuthenticated && !me.isAdmin && !isLoading) {
      void bootstrap();
    }
  }, [me, bootstrap, isLoading]);

  // A stored token that no longer authenticates is expired or revoked.
  useEffect(() => {
    if (token && me && !me.isAdmin && !me.isAuthenticated) {
      clearAdminToken();
    }
  }, [token, me]);

  if (isLoading || me === undefined) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <Loader2 className="size-6 animate-spin text-zinc-500" />
      </main>
    );
  }

  if (me.isAdmin) {
    return children;
  }

  // Password-session admin whose token expired → back to the admin login.
  if (token && !me.isAuthenticated) {
    return <Navigate to="/admin/login?expired=1" replace />;
  }

  // Signed-out visitor → admin login, preserving the destination.
  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/admin/login?returnTo=${encodeURIComponent(returnTo)}`}
        replace
      />
    );
  }

  // Signed in via Convex Auth but not an admin.
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10">
          <ShieldAlert className="size-8 text-orange-400" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-white">
          {t("admin.denied.title")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {t("admin.denied.desc")}
        </p>
        <Link
          to="/dashboard"
          className="mt-8 inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-black transition-all hover:-translate-y-0.5"
        >
          {t("admin.denied.back")}
        </Link>
      </div>
    </main>
  );
}
