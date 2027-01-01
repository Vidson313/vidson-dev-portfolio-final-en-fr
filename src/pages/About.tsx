import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  Award,
  Briefcase,
  GraduationCap,
  Mail,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";
import { useLang } from "@/lib/i18n";
import { useSeo } from "@/lib/seo";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

const TIMELINE_ICONS = [Briefcase, GraduationCap, Award, Sparkles];

export default function About() {
  const { t, dict, dir, lang } = useLang();

  // Title, description and JSON-LD come from the route table (one set per language).
  useSeo({ path: "/about", lang });

  const rawWhatsapp = (
    import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined
  )?.replace(/[^0-9]/g, "");

  const whatsappHref = rawWhatsapp
    ? `https://wa.me/${rawWhatsapp}?text=${encodeURIComponent(
        dir === "rtl"
          ? "سلام امین جان، برای سفارش و استعلام پروژه در سایت VIDSON.DEV پیام می‌دهم."
          : "Hi Amin, I'd like to discuss a project via VIDSON.DEV.",
      )}`
    : null;

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-32 sm:pt-36">
        <div className="bg-grid-white absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-[-8rem] h-96 w-[46rem] -translate-x-1/2" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
            {/* Portrait */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0}
              className="mx-auto w-full max-w-sm"
            >
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-orange-500/15 blur-2xl" />
                <div className="relative overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src="/assets/profile.jpg"
                    alt={t("about2.imageAlt")}
                    width={1024}
                    height={1424}
                    decoding="async"
                    className="aspect-square w-full object-cover"
                  />
                  <div className="bg-grid-brand absolute inset-0 opacity-40" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 start-4">
                    <p className="text-lg font-bold text-white">VIDSON.DEV</p>
                    <p className="text-xs text-orange-300">{t("about.role")}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Bio */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={1}
            >
              <span className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
                {t("about.label")}
              </span>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {t("about.title")}
              </h1>
              <p className="mt-2 text-lg font-medium text-orange-300">
                {t("about.role")}
              </p>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-zinc-400">
                <p>{t("about.bio1")}</p>
                <p>{t("about.bio2")}</p>
                <p>{t("about.bio3")}</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="/cv.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
                >
                  <ArrowDownToLine className="size-4" />
                  {t("about.resume")}
                </a>
                <Link
                  to="/#contact"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
                >
                  <Mail className="size-4" />
                  {t("about.contact")}
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            custom={2}
            className="mt-16 grid gap-4 sm:grid-cols-3"
          >
            {[
              { value: lang === "fa" ? "۵+" : "5+", label: t("about.statsYears") },
              {
                value: lang === "fa" ? "۳۰+" : "30+",
                label: t("about.statsProjects"),
              },
              {
                value: lang === "fa" ? "۲۵+" : "25+",
                label: t("about.statsClients"),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6 text-center"
              >
                <p className="text-4xl font-extrabold text-orange-400">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm text-zinc-400">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline */}
      <section className="relative py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={0}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("about.timelineTitle")}
            </h2>
          </motion.div>

          <div className="relative mt-12 flex flex-col gap-8 before:absolute before:inset-y-2 before:start-[19px] before:w-px before:bg-white/10">
            {dict.about.timeline.map((item, i) => {
              const Icon = TIMELINE_ICONS[i % TIMELINE_ICONS.length];
              return (
                <motion.div
                  key={item.year}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  custom={i + 1}
                  className="relative ps-14"
                >
                  <span className="absolute start-0 top-1 flex size-10 items-center justify-center rounded-full border border-orange-500/40 bg-zinc-950 text-orange-400">
                    <Icon className="size-4" />
                  </span>
                  <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5 transition-colors hover:border-white/20">
                    <p className="font-mono text-xs text-orange-400">
                      {item.year}
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Skills */}
      <section className="relative py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={0}
            className="text-center"
          >
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("about.skillsTitle")}
            </h2>
          </motion.div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {dict.about.skills.map((skill, i) => (
              <motion.span
                key={skill}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-40px" }}
                custom={i + 1}
                className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-all hover:-translate-y-0.5 hover:border-orange-500/40 hover:text-orange-300"
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* Hire CTA */}
      <section className="relative overflow-hidden pb-28">
        <div className="bg-glow-brand absolute bottom-0 left-1/2 h-72 w-[40rem] -translate-x-1/2" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={0}
          >
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("about.hireTitle")}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              {t("about.hireDesc")}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/#contact"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
              >
                <Mail className="size-4" />
                {t("about.contact")}
              </Link>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
                >
                  <MessageCircle className="size-4" />
                  {t("contact.whatsapp")}
                </a>
              ) : (
                <Link
                  to="/#contact"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
                >
                  <MessageCircle className="size-4" />
                  {t("contact.whatsapp")}
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
}
