import { api } from "@/convex/_generated/api";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { useSeo } from "@/lib/seo";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  FolderOpen,
  Github,
  Globe,
  Layers,
  Lightbulb,
  Loader2,
  Target,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.06 * i, ease: "easeOut" as const },
  }),
};

export default function ProjectDetail() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const navigate = useNavigate();

  const project = useQuery(api.projects.getBySlug, { slug: slug ?? "" });
  // Farsi fields are optional on `projects`, so each one falls back to English.
  const fa = lang === "fa";
  const title = project ? (fa && project.titleFa) || project.title : "";
  const description = project
    ? (fa && project.descriptionFa) || project.description
    : "";

  // Per-page SEO: prefers the project's own SEO settings, falls back to the
  // title/description/cover so every detail page exposes useful metadata.
  useSeo({
    title: project ? project.seoTitle || title : undefined,
    description: project ? project.seoDescription || description : undefined,
    image: project ? project.ogImage || project.image : undefined,
    path: project
      ? `/projects/${project.slug ?? project._id}`
      : undefined,
    lang,
  });

  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setSlow(true), 1500);
    return () => window.clearTimeout(id);
  }, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if ((project === undefined || project === null) && !slow) {
    return (
      <div className="min-h-screen bg-black text-foreground antialiased">
        <Navbar />
        <div className="flex items-center justify-center gap-2 py-40 text-zinc-500">
          <Loader2 className="size-5 animate-spin" />
          <span className="text-sm">{t("admin.common.loading")}</span>
        </div>
        <Footer />
      </div>
    );
  }

  if (project === undefined || project === null) {
    return (
      <div className="min-h-screen bg-black text-foreground antialiased">
        <Navbar />
        <div className="relative overflow-hidden pb-24 pt-40">
          <div className="bg-glow-brand absolute left-1/2 top-[-6rem] h-80 w-[36rem] -translate-x-1/2" />
          <div className="relative mx-auto flex max-w-xl flex-col items-center px-4 text-center">
            <FolderOpen className="size-12 text-zinc-600" />
            <h1 className="mt-6 text-3xl font-bold text-white">
              {t("projects.notFound")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {t("projects.notFoundDesc")}
            </p>
            <Button
              type="button"
              onClick={() => navigate("/projects")}
              className="mt-8 rounded-full bg-white text-sm font-semibold text-black hover:bg-white/90"
            >
              <ArrowLeft className="size-4 rtl:rotate-180" />
              {t("projects.title")}
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const sections = [
    { icon: Target, title: t("admin.projects.fields.goal"), body: project.goal },
    { icon: TriangleAlert, title: t("admin.projects.fields.challenges"), body: project.challenges },
    { icon: Lightbulb, title: t("admin.projects.fields.solution"), body: project.solution },
    { icon: TrendingUp, title: t("admin.projects.fields.results"), body: project.results },
  ].filter((s) => s.body);

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <article className="relative overflow-hidden pb-20 pt-32 sm:pt-36">
        <div className="bg-grid-white absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-[-8rem] h-96 w-[46rem] -translate-x-1/2" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => navigate("/projects")}
            className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-orange-300"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t("projects.title")}
          </motion.button>

          {/* Header */}
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.55, ease: "easeOut" }}
            className="mt-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-orange-500/15 px-3 py-1 font-mono text-[11px] text-orange-300">
                {(fa && project.tagFa) || project.tag}
              </span>
              {project.featured && (
                <span className="rounded-full bg-orange-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                  ★ {t("portfolio.latest")}
                </span>
              )}
            </div>
            <h1 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400">
              {description}
            </p>
            {(project.link || project.repoUrl) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
                  >
                    <Globe className="size-4" />
                    {t("hero.viewDemo")}
                    <ArrowUpRight className="size-4" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white transition-all hover:border-orange-500/50 hover:text-orange-200"
                  >
                    <Github className="size-4" />
                    GitHub
                  </a>
                )}
              </div>
            )}
          </motion.header>

          {/* Cover */}
          {project.image && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.55, ease: "easeOut" }}
              className="mt-10 overflow-hidden rounded-2xl border border-white/10"
            >
              <img
                src={project.image}
                alt={title}
                className="aspect-[16/9] w-full object-cover"
              />
            </motion.div>
          )}

          {/* Overview */}
          {project.overview && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.55, ease: "easeOut" }}
              className="mt-12"
            >
              <h2 className="text-lg font-semibold text-white">
                {t("admin.projects.fields.overview")}
              </h2>
              <p className="mt-4 text-[16px] leading-[1.9] text-zinc-300">
                {project.overview}
              </p>
            </motion.div>
          )}

          {/* Detail sections */}
          {sections.length > 0 && (
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {sections.map((section, i) => (
                <motion.div
                  key={section.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  custom={i}
                  className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-300">
                      <section.icon className="size-4.5" />
                    </span>
                    <h3 className="text-sm font-semibold text-white">
                      {section.title}
                    </h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                    {section.body}
                  </p>
                </motion.div>
              ))}
            </div>
          )}

          {/* Features + tech */}
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {project.features && project.features.length > 0 && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={0}
                className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-300">
                    <Layers className="size-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-white">
                    {t("admin.projects.fields.features")}
                  </h3>
                </div>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-zinc-300">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {project.technologies && project.technologies.length > 0 && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={1}
                className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-300">
                    <Globe className="size-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-white">
                    {t("admin.projects.fields.technologies")}
                  </h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs text-zinc-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Gallery */}
          {project.gallery && project.gallery.length > 0 && (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={0}
              className="mt-10"
            >
              <h2 className="text-lg font-semibold text-white">
                {t("admin.projects.fields.gallery")}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {project.gallery.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt={title}
                    className="aspect-[16/10] w-full rounded-2xl border border-white/10 object-cover"
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* CTA */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            custom={0}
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
              <ArrowUpRight className="size-4 rtl:rotate-180" />
            </Button>
          </motion.div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
