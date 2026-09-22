import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  GraduationCap,
  Sparkles,
  Star,
} from "lucide-react";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

function CodeLine({ indent = 0, children }: { indent?: number; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 whitespace-nowrap" style={{ paddingLeft: `${indent * 1.15}rem` }}>
      <span className="select-none text-zinc-700">{">"}</span>
      <span className="font-mono text-[12.5px] leading-6">{children}</span>
    </div>
  );
}

function FullStackCard() {
  const { t } = useLang();
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 p-5">
      <img
        src="/assets/profile.jpg"
        alt="VIDSON profile"
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="bg-grid-brand absolute inset-0" />
      <div className="bg-glow-brand absolute -right-10 -top-10 size-56" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/25 to-zinc-950/70" />

      <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-orange-300">
          {t("hero.card1Label")}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["React", "Python", "TypeScript", "Node.js"].map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] text-zinc-200 backdrop-blur-sm"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="relative">
        <h3 className="text-lg font-semibold text-white">{t("hero.card1Title")}</h3>
        <p className="mt-1 text-sm text-zinc-300">{t("hero.card1Sub")}</p>
      </div>
    </div>
  );
}

function MsCard() {
  const { t } = useLang();
  return (
    <div className="flex h-full flex-col items-center justify-between rounded-2xl bg-white p-6 text-center text-black">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500">
          {t("hero.card2Edu")}
        </p>
        <p className="mt-3 text-5xl font-extrabold tracking-tight">
          {t("hero.card2Degree")}
        </p>
        <p className="mt-1 text-lg font-semibold text-zinc-700">
          {t("hero.card2Field")}
        </p>
      </div>
      <div className="mt-6 flex items-center gap-2 rounded-full bg-black px-4 py-2 text-xs font-medium text-white">
        <GraduationCap className="size-4 text-orange-400" />
        {t("hero.card2Thesis")}
      </div>
    </div>
  );
}

function CodeCard() {
  const { t } = useLang();
  return (
    // dir="ltr" keeps the code editor left-to-right even when the page flips to RTL
    <div dir="ltr" className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e14]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-red-500/80" />
          <span className="size-2.5 rounded-full bg-yellow-500/80" />
          <span className="size-2.5 rounded-full bg-emerald-500/80" />
          <span className="ms-2 font-mono text-[11px] text-zinc-500">
            &lt;/&gt; emotion_bot.py
          </span>
        </div>
        <span className="rounded-md bg-orange-500/20 px-2 py-0.5 font-mono text-[10px] text-orange-300">
          Python
        </span>
      </div>
      <div className="flex-1 overflow-hidden p-4">
        <CodeLine>
          <span className="text-orange-300">class</span>{" "}
          <span className="text-zinc-100">EmotionAI</span>
          <span className="text-zinc-400">:</span>
        </CodeLine>
        <CodeLine indent={1}>
          <span className="text-orange-300">def</span>{" "}
          <span className="text-amber-300">analyze</span>
          <span className="text-zinc-400">(self, text):</span>
        </CodeLine>
        <CodeLine indent={2}>
          <span className="text-zinc-500"># NLP Processing</span>
        </CodeLine>
        <CodeLine indent={2}>
          <span className="text-amber-300">sentiment</span>
          <span className="text-zinc-400"> = </span>
          <span className="text-purple-400">model</span>
          <span className="text-zinc-400">.</span>
          <span className="text-amber-300">predict</span>
          <span className="text-zinc-400">(text)</span>
        </CodeLine>
        <CodeLine indent={2}>
          <span className="text-orange-300">return</span>
          <span className="text-zinc-400"> {"{"}</span>
        </CodeLine>
        <CodeLine indent={3}>
          <span className="text-emerald-400">"mood"</span>
          <span className="text-zinc-400">: </span>
          <span className="text-amber-300">sentiment</span>
          <span className="text-zinc-400">,</span>
        </CodeLine>
        <CodeLine indent={3}>
          <span className="text-emerald-400">"confidence"</span>
          <span className="text-zinc-400">: </span>
          <span className="text-purple-400">0.98</span>
        </CodeLine>
        <CodeLine indent={2}>
          <span className="text-zinc-400">{"}"}</span>
        </CodeLine>
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-medium text-emerald-400">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
            {t("hero.card3Ready")}
          </span>
        </div>
      </div>
    </div>
  );
}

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

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={4}
          className="mt-20 grid gap-4 md:grid-cols-3"
        >
          <div className="group h-72 transition-transform duration-300 hover:-translate-y-1">
            <FullStackCard />
          </div>
          <div className="group h-72 transition-transform duration-300 hover:-translate-y-1">
            <MsCard />
          </div>
          <div className="group h-72 transition-transform duration-300 hover:-translate-y-1">
            <CodeCard />
          </div>
        </motion.div>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={5}
          className="mt-14 flex items-center justify-center gap-2 text-center text-xs uppercase tracking-[0.2em] text-zinc-600"
        >
          <Sparkles className="size-3.5 text-orange-400" />
          {t("hero.trust")}
        </motion.p>
      </div>
    </section>
  );
}
