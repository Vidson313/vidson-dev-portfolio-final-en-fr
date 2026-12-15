import { api } from "@/convex/_generated/api";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "convex/react";
import { ArrowRight, ArrowUpRight, ImageIcon, KeyRound } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

/** How many projects the landing page shows before "view all". */
const MAX_CARDS = 4;

type Preview =
  | { kind: "image"; src: string; logo?: string }
  | { kind: "mock"; variant: 2 }
  | { kind: "placeholder" };

/** A resolved card — either seeded from i18n or from a Convex document. */
type Card = {
  id: string;
  title: string;
  tag: string;
  desc: string;
  url: string;
  preview: Preview;
};

/**
 * The showcase shown while the `projects` table is still empty. Keeping it
 * means the landing page's flagship section never renders blank — including on
 * the first paint, before the query resolves.
 */
const FALLBACK_KEYS: Array<{
  titleKey: string;
  tagKey: string;
  descKey: string;
  urlKey: "url0" | "url1" | "url2";
  preview: Preview;
}> = [
  {
    titleKey: "portfolio.p1Title",
    tagKey: "portfolio.p1Tag",
    descKey: "portfolio.p1Desc",
    urlKey: "url0",
    preview: {
      kind: "image",
      src: "/assets/kelidban_banner_16x9.png",
      logo: "/assets/KELIDBAN_LOGO.png",
    },
  },
  {
    titleKey: "portfolio.p2Title",
    tagKey: "portfolio.p2Tag",
    descKey: "portfolio.p2Desc",
    urlKey: "url1",
    preview: {
      kind: "image",
      src: "/assets/31af338d3ba8ad22ba8b15b51d139ae0__1_.webp",
    },
  },
  {
    titleKey: "portfolio.p3Title",
    tagKey: "portfolio.p3Tag",
    descKey: "portfolio.p3Desc",
    urlKey: "url2",
    preview: { kind: "mock", variant: 2 },
  },
];


function ChatMock() {
  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <div className="flex justify-start">
        <div className="rounded-2xl rounded-bl-sm bg-zinc-800 px-3 py-2">
          <div className="h-2 w-16 rounded-full bg-zinc-500" />
        </div>
      </div>
      <div className="flex justify-end">
        <div className="rounded-2xl rounded-br-sm bg-orange-500 px-3 py-2">
          <div className="h-2 w-20 rounded-full bg-orange-200/80" />
        </div>
      </div>
      <div className="flex justify-start">
        <div className="rounded-2xl rounded-bl-sm bg-zinc-800 px-3 py-2">
          <div className="h-2 w-12 rounded-full bg-zinc-500" />
        </div>
      </div>
      <div className="mt-auto flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900 p-2.5">
        <div className="h-2 w-24 rounded-full bg-zinc-600" />
        <span className="ms-auto flex size-6 items-center justify-center rounded-full bg-orange-500 text-black">
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>
      <div className="flex items-center justify-center gap-1.5 text-[10px] text-emerald-400">
        <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
        sentiment: positive (0.98)
      </div>
    </div>
  );
}

export default function Portfolio() {
  const { t, dict, lang } = useLang();
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const projects = useQuery(api.projects.list, { limit: MAX_CARDS });

  // Live documents win; the seeded showcase covers "loading" and "empty alike",
  // so the section never flashes an empty state or shifts its layout.
  const cards: Card[] =
    projects && projects.length > 0
      ? projects.slice(0, MAX_CARDS).map((p) => ({
          id: p._id,
          title: (lang === "fa" ? p.titleFa : "") || p.title,
          tag: (lang === "fa" ? p.tagFa : "") || p.tag,
          desc: (lang === "fa" ? p.descriptionFa : "") || p.description,
          url: p.slug ? `projects/${p.slug}` : "projects",
          preview: p.image
            ? { kind: "image", src: p.image }
            : { kind: "placeholder" },
        }))
      : FALLBACK_KEYS.map((f) => ({
          id: f.titleKey,
          title: t(f.titleKey),
          tag: t(f.tagKey),
          desc: t(f.descKey),
          url: dict.portfolio[f.urlKey],
          preview: f.preview,
        }));

  // A shorter list after a delete could leave `active` past the end.
  const card = cards[Math.min(active, cards.length - 1)];

  const scrollTo = (selector: string) =>
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="portfolio" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
        >
          <p className="text-sm font-medium text-orange-400">
            {t("portfolio.label")} <span className="mx-2 text-zinc-600">/</span>
            <span className="text-zinc-500">{t("portfolio.recent")}</span>
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("portfolio.title")}
          </h2>
        </motion.div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-2">
          {/* Project list */}
          <div className="flex flex-col gap-2">
            {cards.map((p, i) => (
              <motion.button
                key={p.id}
                type="button"
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={i + 1}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`group rounded-xl border-s-2 p-5 text-start transition-all duration-300 ${
                  active === i
                    ? "border-orange-400 bg-white/[0.04]"
                    : "border-transparent hover:border-zinc-700 hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold text-white">
                        {p.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                          active === i
                            ? "bg-orange-500/20 text-orange-300"
                            : "bg-white/5 text-zinc-500"
                        }`}
                      >
                        {p.tag}
                      </span>
                    </div>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
                      {p.desc}
                    </p>
                  </div>
                  <ArrowUpRight
                    className={`mt-1 size-5 shrink-0 transition-all ${
                      active === i
                        ? "translate-x-0.5 text-orange-400 rtl:-translate-x-0.5"
                        : "text-zinc-700"
                    }`}
                  />
                </div>
              </motion.button>
            ))}

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={4}
              className="mt-6 flex flex-wrap gap-3"
            >
              <button
                type="button"
                onClick={() => scrollTo("#contact")}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
              >
                {t("portfolio.startProject")}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo("#packages")}
                className="inline-flex h-11 items-center rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
              >
                {t("portfolio.seePackages")}
              </button>
              <button
                type="button"
                onClick={() => navigate("/projects")}
                className="inline-flex h-11 items-center gap-2 rounded-full px-2 text-sm font-medium text-orange-300 underline-offset-4 transition-colors hover:underline"
              >
                {t("portfolio.viewAll")}
                <ArrowUpRight className="size-4" />
              </button>
            </motion.div>
          </div>

          {/* Live preview panel */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={2}
            className="relative"
          >
            <div className="absolute -inset-4 rounded-3xl bg-orange-500/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-3 border-b border-white/10 bg-zinc-900/90 px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="size-3 rounded-full bg-red-500/70" />
                  <span className="size-3 rounded-full bg-yellow-500/70" />
                  <span className="size-3 rounded-full bg-emerald-500/70" />
                </div>
                <div className="mx-auto flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-4 py-1 text-xs text-zinc-400">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  vidson.dev / {card.url}
                </div>
                <span className="w-10" />
              </div>

              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-950">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0"
                  >
                    {card.preview.kind === "image" ? (
                      <div className="relative h-full w-full">
                        {/* The preview panel sits far below the fold, so this
                            never holds LCP — deferring it keeps the 1.9 MB
                            banner off the initial load. Intrinsic dimensions
                            are declared so the panel reserves its box. */}
                        <img
                          src={card.preview.src}
                          alt={card.title}
                          width={1408}
                          height={768}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        {card.preview.logo && (
                          <img
                            src={card.preview.logo}
                            alt={`${card.title} — ${t("portfolio.logoAlt")}`}
                            width={718}
                            height={722}
                            loading="lazy"
                            decoding="async"
                            className="absolute bottom-3 start-3 h-14 w-auto drop-shadow-lg"
                          />
                        )}
                        <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
                          <KeyRound className="size-3 text-orange-400" />
                          {t("portfolio.latest")}
                        </span>
                      </div>
                    ) : card.preview.kind === "mock" ? (
                      <ChatMock />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-3 text-zinc-600">
                        <ImageIcon className="size-10" />
                        <span className="text-xs">{t("portfolio.noImage")}</span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
