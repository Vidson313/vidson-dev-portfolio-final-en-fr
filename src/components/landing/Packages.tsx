import { motion } from "framer-motion";
import { Check, Clock, CreditCard, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { useContactModal } from "./ContactModal";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

type PlanKey = "basic" | "prof" | "custom";

const PLAN_KEYS: PlanKey[] = ["basic", "prof", "custom"];

const PRICES: Record<
  PlanKey,
  Record<"standard" | "enterprise", string>
> = {
  basic: { standard: "$249", enterprise: "$1,499" },
  prof: { standard: "$999", enterprise: "$4,999" },
  custom: { standard: "Custom", enterprise: "Custom" },
};

export default function Packages() {
  const { t, dict } = useLang();
  const [tier, setTier] = useState<"standard" | "enterprise">("standard");
  const contactModal = useContactModal();

  const scrollTo = (selector: string) =>
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });

  const handleSelectPlan = (planKey: PlanKey) => {
    const serviceTitle = t(`packages.${planKey}Title`);
    if (contactModal) {
      contactModal.open(serviceTitle);
    } else {
      scrollTo("#contact");
    }
  };

  return (
    <section id="packages" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {t("packages.title")}
            </h2>
            <p className="mt-3 text-base text-zinc-400">
              {t("packages.subtitle")}
            </p>
          </div>

          {/* Segmented toggle */}
          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.03] p-1">
            {(["standard", "enterprise"] as const).map((tierKey) => (
              <button
                key={tierKey}
                type="button"
                onClick={() => setTier(tierKey)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-300 ${
                  tier === tierKey
                    ? "bg-white text-black shadow"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {t(`packages.${tierKey}`)}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PLAN_KEYS.map((planKey, i) => {
            const featured = planKey === "prof";
            const features = dict.packages[
              `${planKey}Features` as keyof typeof dict.packages
            ] as string[];
            return (
              <motion.div
                key={planKey}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={i + 1}
                className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 ${
                  featured
                    ? "border-orange-500/50 bg-orange-500/[0.06] shadow-xl shadow-orange-500/10"
                    : "border-white/10 bg-zinc-900/40 hover:border-white/20"
                }`}
              >
                {featured && (
                  <span className="absolute -top-3.5 start-1/2 -translate-x-1/2 rounded-full bg-orange-500 px-4 py-1 text-xs font-semibold text-black shadow-lg shadow-orange-500/40 rtl:translate-x-1/2">
                    {t("packages.mostPopular")}
                  </span>
                )}

                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-400">
                  {t(`packages.${planKey}Tag`)}
                </p>
                <h3 className="mt-2 text-xl font-bold text-white">
                  {t(`packages.${planKey}Title`)}
                </h3>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {t(`packages.${planKey}Sub`)}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5">
                  {PRICES[planKey][tier] !== "Custom" && (
                    <span className="text-sm text-zinc-500">
                      {t("packages.from")}
                    </span>
                  )}
                  <span className="text-2xl font-bold text-white">
                    {PRICES[planKey][tier]}
                  </span>
                </div>

                <ul className="mt-6 flex flex-1 flex-col gap-3">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-zinc-300"
                    >
                      <span
                        className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${
                          featured
                            ? "bg-orange-500/25 text-orange-300"
                            : "bg-white/10 text-zinc-300"
                        }`}
                      >
                        <Check className="size-3" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(planKey)}
                  className={`mt-8 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                    featured
                      ? "bg-white text-black shadow-lg shadow-white/10 hover:shadow-white/20"
                      : "border border-white/20 bg-black/40 text-white hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
                  }`}
                >
                  {t(`packages.${planKey}Cta`)}
                </button>
              </motion.div>
            );
          })}
        </div>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          custom={4}
          className="mt-10 text-center text-sm text-zinc-500"
        >
          {t("packages.notSure")}{" "}
          <button
            type="button"
            onClick={() => {
              if (contactModal) {
                contactModal.open();
              } else {
                scrollTo("#contact");
              }
            }}
            className="text-orange-400 underline-offset-4 hover:underline"
          >
            {t("packages.describe")}
          </button>
        </motion.p>

        {/* High-trust assurance indicators */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          custom={5}
          className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400 sm:gap-8"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-400" />
            <span>{t("packages.trustContract")}</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-orange-400" />
            <span>{t("packages.trustPayment")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-amber-400" />
            <span>{t("packages.trustMilestone")}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
