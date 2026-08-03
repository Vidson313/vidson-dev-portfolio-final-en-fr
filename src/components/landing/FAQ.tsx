import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

export default function FAQ() {
  const { t, dict } = useLang();
  const questions = [1, 2, 3, 4, 5, 6] as const;

  return (
    <section id="faq" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="flex flex-col items-center text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
            <HelpCircle className="size-3.5" />
            {t("nav.faq")}
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("faq.title")}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">
            {t("faq.subtitle")}
          </p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          custom={1}
          className="mt-12"
        >
          <Accordion type="single" collapsible className="flex flex-col gap-3">
            {questions.map((q) => (
              <AccordionItem
                key={q}
                value={`q${q}`}
                className="rounded-2xl border border-white/10 bg-zinc-900/40 px-1 transition-colors hover:border-white/20 data-[state=open]:border-orange-500/30"
              >
                <AccordionTrigger className="px-5 text-start text-sm font-medium text-white hover:no-underline sm:text-base">
                  {dict.faq[`q${q}` as keyof typeof dict.faq]}
                </AccordionTrigger>
                <AccordionContent className="px-5 pb-5 text-sm leading-relaxed text-zinc-400">
                  {dict.faq[`a${q}` as keyof typeof dict.faq]}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
