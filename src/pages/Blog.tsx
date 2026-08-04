import { api } from "@/convex/_generated/api";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import Newsletter from "@/components/landing/Newsletter";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock3, Feather, Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useLang } from "@/lib/i18n";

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
  const navigate = useNavigate();

  const posts = useQuery(api.posts.list);
  const seedIfEmpty = useMutation(api.posts.seedIfEmpty);

  // Seed starter articles once when the table is empty.
  useEffect(() => {
    if (posts !== undefined && posts.length === 0) {
      void seedIfEmpty();
    }
  }, [posts, seedIfEmpty]);

  const [featured, ...rest] = posts ?? [];

  const openPost = (slug: string) => navigate(`/blog/${slug}`);

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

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
    

[FILE_TOO_LARGE]: The combined read_files output exceeded the 100,000 character hard limit. This file was truncated after 3,838 characters. Read it separately or use code_search for the relevant section.