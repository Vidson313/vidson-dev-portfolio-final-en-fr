import { api } from "@/convex/_generated/api";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { brandTitle, getRouteMeta, useSeo } from "@/lib/seo";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FolderOpen,
  Github,
  Globe,
  Lightbulb,
  Loader2,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.06 * i, ease: "easeOut" as const },
  }),
};

/**
 * A cover/gallery slot that removes itself from the layout when its file is
 * missing. `display: none` would hide the image but leave an empty grid cell,
 * so the broken index is tracked in state and filtered out before render —
 * delete a screenshot file and the remaining shots close the gap.
 */
function useImageSlots(sources: string[]) {
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  return {
    visible: sources.filter((src) => !broken.has(src)),
    onError: (src: string) =>
      setBroken((prev) => {
        if (prev.has(src)) return prev;
        const next = new Set(prev);
        next.add(src);
        return next;
      }),
  };
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const navigate = useNavigate();

  const project = useQuery(api.projects.getBySlug, { slug: slug ?? "" });
  // The published list drives the prev/next pair. Convex de-duplicates the
  // subscription, so asking for it here costs one shared query.
  const all = useQuery(api.projects.list, {});

  // Farsi fields are optional on `projects`, so each one falls back to English.
  const fa = lang === "fa";
  const title = project ? (fa && project.titleFa) || project.title : "";
  const tagline = project
    ? (fa && project.descriptionFa) || project.description
    : "";
  const role = project ? (fa && project.roleFa) || project.role : "";
  const problem = project
    ? (fa && project.problemFa) || project.problem || project.challenges
    : "";
  // Projects written before the detail fields existed only carry the admin
  // editor's `features` list, so that is the fallback.
  const built = project
    ? ((fa && project.builtFa?.length ? project.builtFa : project.built) ??
      project.features ??
      [])
    : [];
  const outcome = project
    ? (fa && project.outcomeFa) || project.outcome || project.results
    : "";

  // Per-page SEO. The five case studies in the route table get their tuned
  // title/description per language; any project added later falls back to its
  // authored SEO fields (English) or its localized title/tagline (Farsi). A
  // missing project is a soft 404: noindex, no canonical.
  const logicalPath = `/projects/${slug ?? ""}`;
  const known = Boolean(getRouteMeta(logicalPath, lang));
  const fallbackTitle = project
    ? brandTitle(fa ? title : project.seoTitle || title, lang)
    : undefined;
  const fallbackDesc = project
    ? fa
      ? tagline
      : project.seoDescription || tagline
    : undefined;
  useSeo({
    path: logicalPath,
    lang,
    title: known ? undefined : fallbackTitle,
    description: known ? undefined : fallbackDesc,
    image: project ? project.ogImage || project.image : undefined,
    noindex: project === null,
  });

  const cover = useImageSlots(project?.image ? [project.image] : []);
  const gallery = useImageSlots(project?.gallery ?? []);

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
          <span className="text-sm">{t("projects.detail.loading")}</span>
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

  // Neighbours in the same sorted order the /projects grid uses.
  const index = all ? all.findIndex((p) => p._id === project._id) : -1;
  const prev = index > 0 ? all?.[index - 1] : undefined;
  const next = index >= 0 && all ? all[index + 1] : undefined;
  const label = (p: NonNullable<typeof prev>) =>
    (fa && p.titleFa) || p.title;

  const sections = [
    { icon: Target, title: t("projects.detail.problem"), body: problem },
    { icon: TrendingUp, title: t("projects.detail.outcome"), body: outcome },
  ].filter((s) => s.body);

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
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
                {tagline}
              </p>

              {/* Role + year. Year is only rendered when the document has one —
                  the date is authored content, never inferred. */}
              {(role || project.year) && (
                <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4">
                  {role && (
                    <div>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.15em] text-zinc-500">
                        {t("projects.detail.role")}
                      </dt>
                      <dd className="mt-1 text-sm text-zinc-200">{role}</dd>
                    </div>
                  )}
                  {project.year && (
                    <div>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.15em] text-zinc-500">
                        {t("projects.detail.year")}
                      </dt>
                      <dd className="mt-1 font-mono text-sm text-zinc-200">
                        {project.year}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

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
            {cover.visible.map((src) => (
              <motion.div
                key={src}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.55, ease: "easeOut" }}
                className="mt-10 overflow-hidden rounded-2xl border border-white/10"
              >
                <img
                  src={src}
                  alt={title}
                  width={1600}
                  height={900}
                  className="aspect-[16/9] w-full object-cover"
                  onError={() => cover.onError(src)}
                />
              </motion.div>
            ))}

            {/* Overview */}
            {project.overview && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.55, ease: "easeOut" }}
                className="mt-12"
              >
                <p className="text-[16px] leading-[1.9] text-zinc-300">
                  {project.overview}
                </p>
              </motion.div>
            )}

            {/* The problem / Outcome */}
            {sections.length > 0 && (
              <div className="mt-12 grid gap-5 sm:grid-cols-2">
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
                      <h2 className="text-sm font-semibold text-white">
                        {section.title}
                      </h2>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                      {section.body}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}

            {/* What I built */}
            {built.length > 0 && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={0}
                className="mt-10 rounded-2xl border border-white/10 bg-zinc-900/40 p-6 sm:p-8"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-300">
                    <Lightbulb className="size-4" />
                  </span>
                  <h2 className="text-sm font-semibold text-white">
                    {t("projects.detail.built")}
                  </h2>
                </div>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {built.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Stack */}
            {project.technologies && project.technologies.length > 0 && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={1}
                className="mt-10"
              >
                <h2 className="text-sm font-semibold text-white">
                  {t("projects.stack")}
                </h2>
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

            {/* Gallery */}
            {gallery.visible.length > 0 && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={0}
                className="mt-12"
              >
                <h2 className="text-lg font-semibold text-white">
                  {t("projects.detail.gallery")}
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {gallery.visible.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt={`${title} — ${i + 1}`}
                      width={1600}
                      height={1000}
                      className="aspect-[16/10] w-full rounded-2xl border border-white/10 object-cover"
                      loading="lazy"
                      decoding="async"
                      onError={() => gallery.onError(src)}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Prev / next */}
            {(prev || next) && (
              <nav
                aria-label={t("projects.title")}
                className="mt-12 grid gap-4 sm:grid-cols-2"
              >
                {prev ? (
                  <Link
                    to={`/projects/${prev.slug ?? prev._id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-5 transition-colors hover:border-orange-500/40"
                  >
                    <ArrowLeft className="size-4 shrink-0 text-zinc-500 transition-colors group-hover:text-orange-300 rtl:rotate-180" />
                    <span className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-[0.15em] text-zinc-500">
                        {t("projects.detail.prev")}
                      </span>
                      <span className="mt-1 block truncate text-sm font-medium text-white">
                        {label(prev)}
                      </span>
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link
                    to={`/projects/${next.slug ?? next._id}`}
                    className="group flex items-center justify-end gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-5 text-end transition-colors hover:border-orange-500/40"
                  >
                    <span className="min-w-0">
                      <span className="block text-[11px] uppercase tracking-[0.15em] text-zinc-500">
                        {t("projects.detail.next")}
                      </span>
                      <span className="mt-1 block truncate text-sm font-medium text-white">
                        {label(next)}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-zinc-500 transition-colors group-hover:text-orange-300 rtl:rotate-180" />
                  </Link>
                )}
              </nav>
            )}

            {/* Consultation CTA */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={0}
              className="mt-12 overflow-hidden rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500/15 via-zinc-900/60 to-zinc-950 p-8 text-center sm:p-10"
            >
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                {t("projects.detail.consultCta")}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
                {t("projects.detail.consultDesc")}
              </p>
              <Button
                type="button"
                onClick={() => navigate("/#consultation")}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
              >
                {t("projects.detail.consultButton")}
                <ArrowUpRight className="size-4 rtl:rotate-180" />
              </Button>
            </motion.div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
