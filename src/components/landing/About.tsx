import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

const STAT_KEYS = [
  { value: "about2.statYearsValue", label: "about2.statYears" },
  { value: "about2.statProjectsValue", label: "about2.statProjects" },
  { value: "about2.statStackValue", label: "about2.statStack" },
] as const;

export default function About() {
  const { t } = useLang();
  const navigate = useNavigate();

  return (
    <section id="about" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="bg-glow-amber absolute start-[6%] top-1/3 h-72 w-72" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Deliberately asymmetric: the portrait takes the narrow column so the
            text block stays the visual subject, not the photo. */}
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={0}
            className="relative mx-auto w-full max-w-sm lg:mx-0"
          >
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-orange-500/20 via-transparent to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-900">
              <img
                src="/assets/profile.jpg"
                alt={t("about2.imageAlt")}
                width={1024}
                height={1424}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="bg-grid-brand absolute inset-0 opacity-40" />
            </div>

            {/* Floating availability chip, overlapping the frame edge. */}
            <div className="absolute -bottom-4 start-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-black/85 px-4 py-2 text-xs font-medium text-zinc-200 shadow-xl backdrop-blur rtl:translate-x-1/2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              {t("about2.available")}
            </div>
          </motion.div>

          <div>
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              custom={1}
            >
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
                {t("about2.badge")}
              </span>
              <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {t("about2.title")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-zinc-300">
                {t("about2.lead")}
              </p>
              <p className="mt-4 text-base leading-relaxed text-zinc-400">
                {t("about2.body")}
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              {STAT_KEYS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  custom={i + 2}
                >
                  <p className="text-2xl font-bold text-white sm:text-3xl">
                    {t(stat.value)}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-zinc-500">
                    {t(stat.label)}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.button
              type="button"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={5}
              onClick={() => navigate("/about")}
              className="group mt-9 inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
            >
              {t("about2.fullStory")}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}
