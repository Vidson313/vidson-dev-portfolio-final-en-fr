import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

export default function Benefits() {
  const { t, dict } = useLang();

  return (
    <section id="benefits" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
            {t("benefits.badge")}
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("benefits.title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            {t("benefits.subtitle")}
          </p>
        </motion.div>

        {/* Column captions — hidden on mobile, where each row stacks and the
            icons alone carry the before/after meaning. */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          custom={1}
          className="mt-14 hidden grid-cols-2 gap-8 border-b border-white/10 pb-3 md:grid"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-zinc-600">
            {t("benefits.painLabel")}
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
            {t("benefits.gainLabel")}
          </p>
        </motion.div>

        <div className="mt-2 flex flex-col">
          {dict.benefits.items.map((item, i) => (
            <motion.div
              key={item.gain}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i + 2}
              className="group grid gap-4 border-b border-white/[0.07] py-6 transition-colors hover:bg-white/[0.015] md:grid-cols-2 md:gap-8"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/5 text-zinc-600">
                  <X className="size-3" />
                </span>
                <p className="text-sm leading-relaxed text-zinc-500 line-through decoration-zinc-700">
                  {item.pain}
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-300 transition-colors group-hover:bg-orange-500/25">
                  <Check className="size-3" />
                </span>
                <p className="text-sm font-medium leading-relaxed text-zinc-100">
                  {item.gain}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
