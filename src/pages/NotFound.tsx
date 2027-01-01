import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { useLang } from "@/lib/i18n";
import { brandTitle, useSeo } from "@/lib/seo";

export default function NotFound() {
  const { t, dir, lang } = useLang();
  // Soft 404: noindex and no canonical, so unknown URLs never compete in search.
  useSeo({
    title: brandTitle(t("notFound.title"), lang),
    description: t("notFound.desc"),
    lang,
    noindex: true,
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      dir={dir}
      className="flex min-h-screen flex-col bg-black"
    >
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="relative text-center">
          <div className="bg-glow-brand absolute left-1/2 top-1/2 h-72 w-96 -translate-x-1/2 -translate-y-1/2" />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] rtl:tracking-normal rtl:normal-case text-orange-400">
              404 / route_not_found
            </p>
            <h1 className="mt-4 text-7xl font-extrabold tracking-tight text-white sm:text-8xl">
              4<span className="text-orange-500">0</span>4
            </h1>
            <p className="mt-4 text-lg text-zinc-300">
              {t("notFound.title")}
            </p>
            <p className="mt-1 text-sm text-zinc-400">{t("notFound.desc")}</p>
            <Link
              to="/"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
            >
              <ArrowLeft className="size-4 rtl:rotate-180" />
              {t("notFound.home")}
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
