import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useLang } from "@/lib/i18n";
import { useMutation, useQuery } from "convex/react";
import { Loader2, ShieldAlert } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";

/**
 * Guards an admin-only area. Signed-out users are sent to /auth with a
 * returnTo; signed-in non-admins see an access-denied page. The first
 * non-anonymous user is auto-promoted (see admin.bootstrapAdmin) so the
 * owner can use the panel with zero configuration.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth();
  const me = useQuery(api.admin.me);
  const bootstrap = useMutation(api.admin.bootstrapAdmin);
  const location = useLocation();
  const { t } = useLang();

  useEffect(() => {
    if (me && me.isAuthenticated && !me.isAdmin && !isLoading) {
      void bootstrap();
    }
  }, [me, bootstrap, isLoading]);

  if (isLoading || me === undefined) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <Loader2 className="size-6 animate-spin text-zinc-500" />
      </main>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/auth?returnTo=${encodeURIComponent(returnTo)}`}
        replace
      />
    );
  }

  if (!me.isAdmin) {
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

  return children;
}
