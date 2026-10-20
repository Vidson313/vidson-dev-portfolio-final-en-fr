import { motion, useReducedMotion } from "framer-motion";
import { CircleDot, Clock, PackageCheck } from "lucide-react";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

/** The stack, listed once — the marquee repeats this list seamlessly. */
const TECH = [
  "React",
  "TypeScript",
  "Python",
  "Node.js",
  "Convex",
  "WordPress",
  "Tailwind",
  "Framer Motion",
];

function MarqueeRow() {
  // Exactly one copy of the list. The track holds two of these, so shifting
  // the track by -50% lands on a pixel-identical frame and the loop is seamless.
  return (
    <div className="flex w-max shrink-0 items-center">
      {TECH.map((tech) => (
        <span key={tech} className="flex items-center">
          <span className="whitespace-nowrap px-5 font-mono text-sm text-zinc-400 sm:text-[15px]">
            {tech}
          </span>
          <CircleDot className="size-1.5 shrink-0 text-orange-500/60" />
        </span>
      ))}
    </div>
  );
}

export default function TechMarquee() {
  const { t } = useLang();
  const reduceMotion = useReducedMotion();

  const stats = [
    {
      Icon: CircleDot,
      value: t("hero.statAvailable"),
      label: t("hero.statAvailableLabel"),
    },
    { Icon: Clock, value: t("hero.statReply"), label: t("hero.statReplyLabel") },
    {
      Icon: PackageCheck,
      value: t("hero.statShipped"),
      label: t("hero.statShippedLabel"),
    },
  ];

  return (
    <div className="mt-20">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={4}
        className="flex items-center gap-4"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-zinc-500">
          {t("hero.stackLabel")}
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
      </motion.div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={5}
        className="relative mt-5 overflow-hidden"
      >
        {/* Edge fades so the row dissolves instead of being cut off. */}
        <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-gradient-to-r from-zinc-950 to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-gradient-to-l from-zinc-950 to-transparent sm:w-28" />

        {reduceMotion ? (
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            {TECH.map((tech) => (
              <span
                key={tech}
                className="font-mono text-sm text-zinc-400 sm:text-[15px]"
              >
                {tech}
              </span>
            ))}
          </div>
        ) : (
          // The second copy is aria-hidden so screen readers announce the
          // technologies once instead of twice.
          <div className="marquee-track flex w-max animate-[marquee_32s_linear_infinite] hover:[animation-play-state:paused]">
            <MarqueeRow />
            <div aria-hidden="true">
              <MarqueeRow />
            </div>
          </div>
        )}
      </motion.div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={6}
        className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-4"
      >
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2.5">
            <stat.Icon className="size-4 shrink-0 text-orange-400" />
            <span className="text-sm font-semibold text-white">{stat.value}</span>
            <span className="text-xs text-zinc-500">{stat.label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
