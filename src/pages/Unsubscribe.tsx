import { api } from "@/convex/_generated/api";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/lib/seo";
import { useMutation } from "convex/react";
import { motion } from "framer-motion";
import { CheckCircle2, MailX, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useLang } from "@/lib/i18n";

/**
 * One-click unsubscribe target linked from every newsletter email
 * (`/unsubscribe?email=...`). Runs the removal once and shows a friendly
 * confirmation — no sign-in required, like the subscribe form itself.
 */
export default function Unsubscribe() {
  const { t, lang } = useLang();
  const [searchParams] = useSearchParams();
  const email = (searchParams.get("email") ?? "").trim();
  const unsubscribe = useMutation(api.subscribers.unsubscribe);

  const [state, setState] = useState<"working" | "done" | "idle">("working");

  // A utility page: kept out of the index and out of the sitemap.
  useSeo({
    title: t("unsubscribe.title"),
    description: t("unsubscribe.desc"),
    path: "/unsubscribe",
    lang,
    noindex: true,
  });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!email) {
        if (!cancelled) setState("idle");
        return;
      }
      try {
        await unsubscribe({ email });
        if (!cancelled) setState("done");
      } catch {
        // Treat a failure as done too — the address may already be gone.
        if (!cancelled) setState("done");
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [email, unsubscribe]);

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <section className="relative overflow-hidden pb-24 pt-40">
        <div className="bg-grid-white absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-[-6rem] h-80 w-[36rem] -translate-x-1/2" />

        <div className="relative mx-auto flex max-w-xl flex-col items-center px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full rounded-3xl border border-white/10 bg-zinc-900/60 p-10 backdrop-blur-xl"
          >
            {state === "working" ? (
              <div className="flex flex-col items-center">
                <Loader2 className="size-10 animate-spin text-orange-400" />
                <p className="mt-4 text-sm text-zinc-400">
                  {t("unsubscribe.working")}
                </p>
              </div>
            ) : state === "done" ? (
              <div className="flex flex-col items-center">
                <div className="flex size-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10">
                  <CheckCircle2 className="size-7 text-emerald-400" />
                </div>
                <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
                  {t("unsubscribe.doneTitle")}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {t("unsubscribe.doneDesc")}
                </p>
                {email && (
                  <p className="mt-2 font-mono text-xs text-zinc-500" dir="ltr">
                    {email}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="flex size-14 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10">
                  <MailX className="size-7 text-orange-400" />
                </div>
                <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
                  {t("unsubscribe.missingTitle")}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {t("unsubscribe.missingDesc")}
                </p>
              </div>
            )}

            <Link
              to="/"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-white px-7 text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
            >
              {t("unsubscribe.backHome")}
            </Link>

            <p className="mt-6 text-xs text-zinc-500">
              <Button
                type="button"
                variant="link"
                asChild
                className="h-auto p-0 text-xs text-zinc-500 hover:text-orange-300"
              >
                <Link to="/blog">{t("unsubscribe.backToBlog")}</Link>
              </Button>
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
