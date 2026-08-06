import { motion } from "framer-motion";
import { BrainCircuit, Code2, Palette } from "lucide-react";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

export default function Expertise() {
  const { t } = useLang();
  const services = [
    { icon: Code2, title: t("expertise.s1Title"), desc: t("expertise.s1Desc") },
    { icon: Palette, title: t("expertise.s2Title"), desc: t("expertise.s2Desc") },
    { icon: BrainCircuit, title: t("expertise.s3Title"), desc: t("expertise.s3Desc") },
  ];

  return (
    <section id="about" className="relative scroll-mt-24 py-24 sm:py-28">
      <div id="services" className="mx-auto max-w-6xl scroll-mt-24 px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="flex flex-col items-center text-center"
        >
          <span className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
            {t("expertise.label")}
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("expertise.title")}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">
            {t("expertise.subtitle")}
          </p>
        </motion.div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              custom={i + 1}
              className="group rounded-2xl border border-white/10 bg-zinc-900/40 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/40 hover:bg-zinc-900/80 hover:shadow-xl hover:shadow-orange-500/5"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400 transition-colors duration-300 group-hover:bg-orange-500 group-hover:text-black">
                <service.icon className="size-6" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
