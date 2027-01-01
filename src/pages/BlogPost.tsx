import { api } from "@/convex/_generated/api";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import Newsletter from "@/components/landing/Newsletter";
import { Button } from "@/components/ui/button";
import {
  absoluteUrl,
  brandTitle,
  buildBlogPostingJsonLd,
  truncate,
  useSeo,
} from "@/lib/seo";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Feather,
  Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useLang } from "@/lib/i18n";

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

export default function BlogPost() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const navigate = useNavigate();

  const post = useQuery(api.posts.getBySlug, { slug: slug ?? "" });

  // Per-page SEO: the post's own SEO fields win, with the localized title and
  // excerpt as fallbacks. Every article also gets BlogPosting structured data
  // built from the pack template; a missing post is a soft 404 (noindex).
  const fa = lang === "fa";
  const postTitle = post
    ? (post.seoTitle || (fa ? post.titleFa : post.title)).trim()
    : "";
  const postDescription = post
    ? truncate(post.seoDescription || (fa ? post.excerptFa : post.excerpt))
    : "";
  const postImage = post ? post.ogImage || post.coverImage : undefined;
  useSeo({
    title: post ? brandTitle(postTitle, lang) : undefined,
    description: post ? postDescription : undefined,
    image: postImage,
    path: post ? `/blog/${post.slug}` : `/blog/${slug ?? ""}`,
    type: "article",
    lang,
    noindex: post === null,
    jsonLd: post
      ? buildBlogPostingJsonLd(
          {
            slug: post.slug,
            title: postTitle,
            description: postDescription,
            image: postImage ? absoluteUrl(postImage) : undefined,
            publishedAt: post.publishedAt,
            updatedAt: post.updatedAt,
          },
          lang,
        )
      : null,
  });

  // Distinguish "still loading" from "not found" after a short grace period.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setSlow(true), 1500);
    return () => window.clearTimeout(id);
  }, [slug]);

  // Reset scroll when navigating between articles.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if ((post === undefined || post === null) && !slow) {
    return (
      <div className="min-h-screen bg-black text-foreground antialiased">
        <Navbar />
        <div className="flex items-center justify-center gap-2 py-40 text-zinc-500">
          <Loader2 className="size-5 animate-spin" />
          <span className="text-sm">{t("blog.loading")}</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (post === undefined || post === null) {
    return (
      <div className="min-h-screen bg-black text-foreground antialiased">
        <Navbar />
        <div className="relative overflow-hidden pb-24 pt-40">
          <div className="bg-glow-brand absolute left-1/2 top-[-6rem] h-80 w-[36rem] -translate-x-1/2" />
          <div className="relative mx-auto flex max-w-xl flex-col items-center px-4 text-center">
            <BookOpen className="size-12 text-zinc-600" />
            <h1 className="mt-6 text-3xl font-bold text-white">
              {t("blog.notFound")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {t("blog.notFoundDesc")}
            </p>
            <Button
              type="button"
              onClick={() => navigate("/blog")}
              className="mt-8 rounded-full bg-white text-sm font-semibold text-black hover:bg-white/90"
            >
              <ArrowLeft className="size-4 rtl:rotate-180" />
              {t("blog.backToBlog")}
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const title = lang === "fa" ? post.titleFa : post.title;
  const body = (lang === "fa" ? post.contentFa : post.content)
    .split(/\n\s*\n/)
    .filter((p) => p.trim().length > 0);

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <article className="relative overflow-hidden pb-20 pt-32 sm:pt-36">
        <div className="bg-grid-white absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-[-8rem] h-96 w-[46rem] -translate-x-1/2" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* Back */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => navigate("/blog")}
            className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-orange-300"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t("blog.backToBlog")}
          </motion.button>

          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.55, ease: "easeOut" }}
            className="mt-8"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-3 py-1 font-mono text-[11px] text-orange-300">
              <Feather className="size-3" />
              {post.tag}
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-[1.2] tracking-tight text-white sm:text-5xl">
              {title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/10 py-4 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-2">
                <img
                  src="/assets/profile.jpg"
                  alt="VIDSON"
                  className="size-7 rounded-full border border-orange-500/40 object-cover"
                />
                <span>
                  {t("blog.writtenBy")}{" "}
                  <span className="font-semibold text-zinc-300">
                    {post.author}
                  </span>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-orange-400" />
                {formatDate(post.publishedAt, lang)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5 text-orange-400" />
                {readTime(post.content)} {t("blog.minRead")}
              </span>
            </div>
          </motion.header>

          {/* Cover */}
          {post.coverImage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.55, ease: "easeOut" }}
              className="mt-8 overflow-hidden rounded-2xl border border-white/10"
            >
              <img
                src={post.coverImage}
                alt={title}
                className="aspect-[16/9] w-full object-cover"
              />
            </motion.div>
          )}

          {/* Body */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.55, ease: "easeOut" }}
            className="mt-10"
          >
            {body.map((paragraph, i) => (
              <p
                key={i}
                className="mb-6 text-[17px] leading-[1.9] text-zinc-300"
              >
                {paragraph}
              </p>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.55, ease: "easeOut" }}
            className="mt-14 overflow-hidden rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500/15 via-zinc-900/60 to-zinc-950 p-8 text-center sm:p-10"
          >
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              {t("blog.ctaTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
              {t("blog.ctaDesc")}
            </p>
            <Button
              type="button"
              onClick={() => navigate("/#contact")}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
            >
              {t("blog.ctaButton")}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Button>
          </motion.div>

          {/* Newsletter */}
          <div className="mt-12">
            <Newsletter compact source="blog-post" />
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
