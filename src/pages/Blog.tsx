import { api } from "@/convex/_generated/api";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import Newsletter from "@/components/landing/Newsletter";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock3, Feather, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { useLang } from "@/lib/i18n";
import { useSeo } from "@/lib/seo";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.05 * i, ease: "easeOut" as const },
  }),
};

function formatDate(ts: number, lang: "en" | "fa") {
  return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(ts));
}

function readTime(content: string) {
  return Math.max(1, Math.round(content.trim().split(/\s+/).length / 180));
}

export default function Blog() {
  const { t, lang } = useLang();

  const posts = useQuery(api.posts.list, {});

  const [featured, ...rest] = posts ?? [];

  useSeo({
    title: t("blog.title"),
    description: t("blog.subtitle"),
    path: "/blog",
    lang,
  });

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36">
        <div className="bg-grid-white absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-[-8rem] h-96 w-[46rem] -translate-x-1/2" />
        <div className="bg-glow-amber absolute right-[10%] top-40 h-64 w-64" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="text-sm font-medium text-orange-400">
                {t("blog.label")} <span className="mx-2 text-zinc-600">/</span>
                <span className="text-zinc-500">{t("blog.title")}</span>
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {t("blog.title")}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
                {t("blog.subtitle")}
              </p>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-zinc-500 sm:flex">
              <Feather className="size-3.5 text-orange-400" />
              {t("hero.badgeName")} · {t("blog.writtenBy").toLowerCase()} VIDSON
            </div>
          </motion.div>

          {posts === undefined ? (
            <div className="flex items-center justify-center gap-2 py-24 text-zinc-500">
              <Loader2 className="size-5 animate-spin" />
              <span className="text-sm">{t("blog.loading")}</span>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center py-24 text-center">
              <BookOpen className="size-10 text-zinc-600" />
              <p className="mt-4 text-sm text-zinc-400">{t("blog.empty")}</p>
            </div>
          ) : (
            <>
              {/* Featured article */}
              {featured && (
                <motion.article
                  variants={fadeUp}
                  initial="hidden"
                  animate="show"
                  custom={1}
                  className="mt-14"
                >
                  <Link
                    to={`/blog/${featured.slug}`}
                    className="group grid overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/40 transition-all duration-300 hover:border-orange-500/40 md:grid-cols-2"
                  >
                  <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-80">
                    {featured.coverImage ? (
                      <img
                        src={featured.coverImage}
                        alt={lang === "fa" ? featured.titleFa : featured.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display =
                            "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-zinc-950">
                        <BookOpen className="size-12 text-zinc-700" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent md:bg-gradient-to-r" />
                    <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                      <span className="size-1.5 animate-pulse rounded-full bg-black" />
                      {t("blog.featured")}
                    </span>
                  </div>

                  <div className="flex flex-col justify-center p-6 sm:p-10">
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-orange-500/15 px-3 py-1 font-mono text-[11px] text-orange-300">
                      {featured.tag}
                    </span>
                    <h2 className="mt-4 text-2xl font-bold leading-snug text-white sm:text-3xl">
                      {lang === "fa" ? featured.titleFa : featured.title}
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-zinc-400">
                      {lang === "fa" ? featured.excerptFa : featured.excerpt}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="size-3.5 text-orange-400" />
                        {readTime(featured.content)} {t("blog.minRead")}
                      </span>
                      <span>{formatDate(featured.publishedAt, lang)}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-orange-300 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                        {t("blog.readMore")}
                        <ArrowRight className="size-3.5 rtl:rotate-180" />
                      </span>
                    </div>
                  </div>
                  </Link>
                </motion.article>
              )}

              {/* Remaining articles */}
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post, i) => (
                  <motion.article
                    key={post._id}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-60px" }}
                    custom={i + 2}
                    className="h-full"
                  >
                    {/* A real link, not an onClick div: keyboard activation,
                        ctrl/middle-click and crawlers all come for free. */}
                    <Link
                      to={`/blog/${post.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/40"
                    >
                    <div className="relative aspect-[16/9] overflow-hidden bg-zinc-950">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={lang === "fa" ? post.titleFa : post.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <BookOpen className="size-10 text-zinc-700" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-mono text-[11px] text-orange-300">
                          {post.tag}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {formatDate(post.publishedAt, lang)}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-semibold leading-snug text-white">
                        {lang === "fa" ? post.titleFa : post.title}
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">
                        {lang === "fa" ? post.excerptFa : post.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-zinc-500">
                          <Clock3 className="size-3.5" />
                          {readTime(post.content)} {t("blog.minRead")}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-orange-300">
                          {t("blog.readMore")}
                          <ArrowRight className="size-3.5 rtl:rotate-180" />
                        </span>
                      </div>
                    </div>
                    </Link>
                  </motion.article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <Newsletter />
      </main>

      <Footer />
    </div>
  );
}
