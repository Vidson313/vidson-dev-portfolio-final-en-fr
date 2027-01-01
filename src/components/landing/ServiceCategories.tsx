import { useLang } from "@/lib/i18n";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Cpu,
  Layers,
  Monitor,
  Palette,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.06 * i, ease: "easeOut" as const },
  }),
};

type CategoryTheme = {
  glow: string;
  accentDot: string;
  accentBorder: string;
  chipDot: string;
  icon: typeof Code2;
};

const THEMES: Record<string, CategoryTheme> = {
  web: {
    glow: "radial-gradient(ellipse 92% 135% at 72% 38%, rgba(255,204,158,0.86) 0%, rgba(249,115,22,0.82) 36%, rgba(220,38,38,0.62) 66%, rgba(12,12,15,0.96) 100%)",
    accentDot: "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.9)]",
    accentBorder: "border-orange-500/35",
    chipDot: "bg-orange-400",
    icon: Code2,
  },
  commerce: {
    glow: "radial-gradient(circle at 54% 48%, rgba(251,191,36,0.78) 0%, rgba(217,119,6,0.5) 38%, rgba(78,76,40,0.45) 68%, rgba(12,12,15,0.96) 100%)",
    accentDot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]",
    accentBorder: "border-amber-400/35",
    chipDot: "bg-amber-400",
    icon: ShoppingBag,
  },
  design: {
    glow: "radial-gradient(ellipse 84% 125% at 54% 50%, rgba(129,140,248,0.72) 0%, rgba(59,130,246,0.48) 44%, rgba(30,41,59,0.55) 72%, rgba(12,12,15,0.97) 100%)",
    accentDot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]",
    accentBorder: "border-sky-400/35",
    chipDot: "bg-sky-400",
    icon: Palette,
  },
  ai: {
    glow: "radial-gradient(ellipse 88% 125% at 54% 55%, rgba(168,85,247,0.78) 0%, rgba(126,34,206,0.54) 44%, rgba(249,115,22,0.22) 72%, rgba(12,12,15,0.97) 100%)",
    accentDot: "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]",
    accentBorder: "border-violet-400/35",
    chipDot: "bg-violet-400",
    icon: BrainCircuit,
  },
  desktop: {
    glow: "radial-gradient(ellipse 86% 125% at 58% 45%, rgba(45,212,191,0.74) 0%, rgba(16,185,129,0.54) 42%, rgba(6,78,59,0.6) 72%, rgba(12,12,15,0.97) 100%)",
    accentDot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]",
    accentBorder: "border-emerald-400/35",
    chipDot: "bg-emerald-400",
    icon: Monitor,
  },
};

export default function ServiceCategories() {
  const { t, dict } = useLang();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [tappedId, setTappedId] = useState<string | null>(null);

  return (
    <section
      id="service-categories"
      className="relative scroll-mt-24 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="flex flex-col items-center text-center"
        >
          <span className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
            {t("serviceCategories.badge")}
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("serviceCategories.title")}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400">
            {t("serviceCategories.subtitle")}
          </p>
        </motion.div>

        <div className="mx-auto mt-12 flex max-w-[52rem] flex-col gap-4">
          {dict.serviceCategories.items.map((item, i) => {
            const theme = THEMES[item.id] ?? THEMES.web;
            const WatermarkIcon = theme.icon;
            const isOpen =
              hoveredId === item.id ||
              focusedId === item.id ||
              tappedId === item.id;

            return (
              <motion.div
                key={item.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-50px" }}
                custom={i + 1}
                tabIndex={0}
                aria-expanded={isOpen}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === item.id ? null : prev))
                }
                onFocus={() => setFocusedId(item.id)}
                onBlur={() =>
                  setFocusedId((prev) => (prev === item.id ? null : prev))
                }
                onPointerUp={(e) => {
                  // Clicking with a mouse intentionally does nothing (non-navigating
                  // hover showcase). Touch taps still toggle the drawer open/closed.
                  if (e.pointerType !== "mouse") {
                    setTappedId((prev) => (prev === item.id ? null : item.id));
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setHoveredId(null);
                    setFocusedId(null);
                    setTappedId(null);
                  }
                }}
                className={`group relative overflow-hidden border-[5px] border-black bg-[#0c0c0f] outline-none ring-1 transition-all duration-300 ${
                  isOpen
                    ? "rounded-[32px] ring-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                    : "rounded-[44px] ring-white/12 shadow-[0_14px_38px_rgba(0,0,0,0.65)] hover:ring-white/22"
                } focus-visible:ring-2 focus-visible:ring-orange-400/70`}
              >
                {/* Capsule Display Row */}
                <div className="grid min-h-[82px] grid-cols-1 sm:grid-cols-[16rem_1fr]">
                  {/* Start side: dark hardware telemetry specs */}
                  <div className="relative z-10 flex flex-col justify-center gap-1 bg-[#0b0b0e] px-5 py-3.5 sm:px-6 sm:py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`size-2 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-110 ${theme.accentDot}`}
                      />
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-medium tracking-[0.08em] text-zinc-200"
                      >
                        {item.code}
                      </span>
                    </div>

                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] tracking-wide text-zinc-500">
                      <Layers className="size-3 shrink-0 text-orange-400/80" />
                      <span className="shrink-0 uppercase">{item.meta1Label}</span>
                      <span
                        dir="ltr"
                        className="truncate font-semibold text-zinc-200"
                      >
                        {item.meta1Value}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-wide text-zinc-500">
                      <Cpu className="size-3 shrink-0 text-sky-400/80" />
                      <span className="shrink-0 uppercase">{item.meta2Label}</span>
                      <span className="truncate font-semibold text-zinc-200">
                        {item.meta2Value}
                      </span>
                    </div>
                  </div>

                  {/* End side: luminous ambient gradient chamber */}
                  <div
                    className="relative flex min-h-[76px] flex-col items-center justify-center overflow-hidden px-6 py-3.5 text-center"
                    style={{ background: theme.glow }}
                  >
                    {/* Subtle dot-matrix texture like an OLED hardware readout */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)",
                        backgroundSize: "6px 6px",
                      }}
                    />

                    {/* Soft blend from the dark telemetry side */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 start-0 hidden w-14 bg-gradient-to-r from-[#0b0b0e] via-[#0b0b0e]/45 to-transparent sm:block rtl:bg-gradient-to-l"
                    />

                    {/* Faint watermark silhouette */}
                    <WatermarkIcon
                      aria-hidden="true"
                      className="pointer-events-none absolute size-24 text-white opacity-[0.14] transition-transform duration-500 group-hover:scale-110"
                    />

                    <span className="relative z-10 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
                      {item.eyebrow}
                    </span>
                    <h3 className="relative z-10 mt-0.5 text-xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-[1.45rem]">
                      {item.title}
                    </h3>
                  </div>
                </div>

                {/* Hover / Tap Reveal Drawer: exact services offered in this category */}
                {isOpen && (
                  <div className="border-t border-white/10 bg-[#0a0a0d] px-5 pb-5 pt-4 sm:px-6">
                    <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                      <Sparkles className="size-3.5 text-orange-400" />
                      <span>{t("serviceCategories.includedLabel")}</span>
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {item.services.map((service) => (
                        <li
                          key={service}
                          className={`inline-flex items-center gap-2 rounded-full border bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-200 ${theme.accentBorder}`}
                        >
                          <span
                            className={`size-1.5 shrink-0 rounded-full ${theme.chipDot}`}
                          />
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500 sm:hidden">
          {t("serviceCategories.tapHint")}
        </p>
        <p className="mt-6 hidden text-center text-xs text-zinc-500 sm:block">
          {t("serviceCategories.hoverHint")}
        </p>
      </div>
    </section>
  );
}
