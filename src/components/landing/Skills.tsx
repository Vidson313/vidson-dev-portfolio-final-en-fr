import { motion } from "framer-motion";
import { useLang } from "@/lib/i18n";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

/** Three honest tiers instead of invented percentages. */
const LEVEL_STYLES: Record<string, string> = {
  core: "border-orange-500/40 bg-orange-500/10 text-orange-200",
  strong: "border-white/15 bg-white/[0.05] text-zinc-100",
  working: "border-white/10 bg-transparent text-zinc-500",
};

const LEVEL_LABELS: Record<string, string> = {
  core: "skills.levelCore",
  strong: "skills.levelStrong",
  working: "skills.levelWorking",
};

export default function Skills() {
  const { t, dict } = useLang();
  const categories = dict.skills.categories;

  return (
    <section id="skills" className="relative scroll-mt-24 py-24 sm:py-28">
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
            {t("skills.badge")}
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("skills.title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            {t("skills.subtitle")}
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
          <Tabs defaultValue={categories[0].key} className="gap-8">
            <TabsList className="h-auto flex-wrap justify-start gap-1 rounded-full border border-white/10 bg-white/[0.02] p-1">
              {categories.map((cat) => (
                <TabsTrigger
                  key={cat.key}
                  value={cat.key}
                  className="rounded-full px-5 py-2 text-sm font-medium text-zinc-400 transition-all data-[state=active]:bg-white data-[state=active]:text-black"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {categories.map((cat) => (
              <TabsContent key={cat.key} value={cat.key}>
                <div className="flex flex-wrap gap-2.5">
                  {cat.items.map((item, i) => (
                    <motion.span
                      key={item.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.03 * i }}
                      className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm transition-colors ${LEVEL_STYLES[item.level]}`}
                    >
                      {item.name}
                      <span className="text-[10px] uppercase tracking-wider opacity-60">
                        {t(LEVEL_LABELS[item.level])}
                      </span>
                    </motion.span>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>
      </div>
    </section>
  );
}
