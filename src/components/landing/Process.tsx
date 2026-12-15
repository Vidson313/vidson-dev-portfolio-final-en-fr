import { motion, useScroll, useTransform } from "framer-motion";
import { PackageCheck } from "lucide-react";
import { useRef } from "react";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

export default function Process() {
  const { t, dict } = useLang();
  const trackRef = useRef<HTMLDivElement>(null);

  // The connector fills as the steps scroll past, so the timeline reads as
  // progress rather than decoration.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 60%"],
  });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="relative scroll-mt-24 overflow-hidden py-24 sm:py-28"
    >
      <div className="bg-glow-brand absolute left-1/2 top-1/2 h-80 w-[45rem] -translate-x-1/2 -translate-y-1/2" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
            {t("process.badge")}
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("process.title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            {t("process.subtitle")}
          </p>
        </motion.div>

        <div ref={trackRef} className="relative mt-16">
          {/* Connector: a horizontal rail on desktop, vertical on mobile. Two
              separate bars, because one element cannot take scaleX and scaleY
              without also shrinking its own 1px thickness. */}
          <div className="pointer-events-none absolute start-[1.4rem] top-0 h-full w-px bg-white/10 md:hidden">
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-orange-500 to-amber-300"
              style={{ scaleY: fill }}
            />
          </div>
          <div className="pointer-events-none absolute start-0 top-[1.4rem] hidden h-px w-full bg-white/10 md:block">
            <motion.div
              className="h-full w-full origin-left bg-gradient-to-r from-orange-500 to-amber-300 rtl:origin-right"
              style={{ scaleX: fill }}
            />
          </div>

          <div className="grid gap-12 md:grid-cols-3 md:gap-8">
            {dict.process.steps.map((step, i) => (
              <motion.div
                key={step.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-70px" }}
                custom={i + 1}
                className="relative ps-14 md:ps-0"
              >
                <div className="absolute start-0 top-0 flex size-11 items-center justify-center rounded-full border border-orange-500/40 bg-black text-sm font-bold text-orange-300 md:relative md:mb-7">
                  {String(i + 1).padStart(2, "0")}
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-zinc-600">
                  {t("process.stepLabel")} {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {step.desc}
                </p>

                <div className="mt-6 rounded-2xl border border-white/10 bg-zinc-900/40 p-5">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-400">
                    <PackageCheck className="size-3.5" />
                    {t("process.deliverableLabel")}
                  </p>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-200">
                    {step.deliverable}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
