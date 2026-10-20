import { motion } from "framer-motion";
import { ArrowRight, CalendarClock, Sparkles, Star } from "lucide-react";
import { useLang } from "@/lib/i18n";
import TechMarquee from "./TechMarquee";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

export default function Hero() {
  const { t } = useLang();

  return (
    <section id="top" className="relative overflow-hidden pb-24 pt-32 sm:pt-40">
      <div className="bg-grid-white absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <div className="bg-glow-brand absolute left-1/2 top-[-10rem] h-[28rem] w-[46rem] -translate-x-1/2" />
      <div className="bg-glow-amber absolute right-[8%] top-24 h-72 w-72" />
      <div className="bg-glow-amber absolute left-[6%] top-1/2 h-64 w-64" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="flex justify-center"
        >
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-300 backdrop-blur-sm sm:text-sm">
            <span className="font-semibold text-white">{t("hero.badgeName")}</span>
            <span className="text-zinc-600">•</span>
            {t("hero.badgeRole")}
            <Star className="size-3.5 fill-amber-300 text-amber-300" />
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
          className="mx-auto mt-8 max-w-4xl text-center text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          {t("hero.title1")}{" "}
          <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
            {t("hero.precision")}
          </span>{" "}
          {t("hero.and")}{" "}
          <span className="italic">{t("hero.intelligence")}</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={2}
          className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-zinc-400 sm:text-lg"
        >
          {t("hero.desc")}
        </motion.p>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={3}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <button
            type="button"
            onClick={() =>
              document
                .querySelector("#portfolio")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5 hover:shadow-white/20"
          >
            {t("hero.viewPortfolio")}
            <ArrowRight className="size-4 transition-transform group-hover:rotate-0 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() =>
              document
                .querySelector("#consultation")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex h-12 items-center gap-3 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
          >
            <span className="flex size-7 items-center justify-center rounded-full border border-white/30">
              <CalendarClock className="size-3.5 text-orange-400" />
            </span>
            {t("nav.consultation")}
          </button>
        </motion.div>

        <TechMarquee />

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={7}
          className="mt-10 flex items-center justify-center gap-2 text-center text-xs uppercase tracking-[0.2em] text-zinc-600"
        >
          <Sparkles className="size-3.5 text-orange-400" />
          {t("hero.trust")}
        </motion.p>
      </div>
    </section>
  );
}
