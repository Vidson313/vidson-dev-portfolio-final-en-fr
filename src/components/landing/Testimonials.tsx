import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink, Quote, Star } from "lucide-react";
import { useRef } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

/** Fallback monogram when a testimonial has no avatar. */
function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

export default function Testimonials() {
  const { t, dir } = useLang();
  const items = useQuery(api.testimonials.list, {});
  const railRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    // In RTL the rail's scrollLeft runs negative, but scrollBy stays in visual
    // terms, so the sign flip belongs here rather than in the handlers.
    const amount = rail.clientWidth * 0.8 * (dir === "rtl" ? -1 : 1);
    rail.scrollBy({ left: amount * direction, behavior: "smooth" });
  };

  // An empty database should leave no trace on the page — a section header with
  // nothing under it reads as broken, not as "coming soon".
  if (items !== undefined && items.length === 0) return null;

  return (
    <section id="testimonials" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-xl">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
              {t("testimonials.badge")}
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {t("testimonials.title")}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              {t("testimonials.subtitle")}
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              aria-label={t("testimonials.prev")}
              onClick={() => scrollByCard(-1)}
              className="flex size-11 items-center justify-center rounded-full border border-white/15 text-zinc-400 transition-all hover:border-orange-400/60 hover:text-orange-300"
            >
              <ArrowLeft className="size-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label={t("testimonials.next")}
              onClick={() => scrollByCard(1)}
              className="flex size-11 items-center justify-center rounded-full border border-white/15 text-zinc-400 transition-all hover:border-orange-400/60 hover:text-orange-300"
            >
              <ArrowRight className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </motion.div>

        <div
          ref={railRef}
          className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items === undefined
            ? // Skeletons keep the rail from collapsing while Convex responds.
              [0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-64 w-[19rem] shrink-0 animate-pulse snap-start rounded-2xl border border-white/10 bg-zinc-900/40 sm:w-[22rem]"
                />
              ))
            : items.map((item, i) => (
                <motion.figure
                  key={item._id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-40px" }}
                  custom={Math.min(i, 3)}
                  className="group relative flex w-[19rem] shrink-0 snap-start flex-col rounded-2xl border border-white/10 bg-zinc-900/40 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/30 sm:w-[22rem]"
                >
                  <Quote className="size-7 text-orange-500/40 rtl:-scale-x-100" />

                  {item.rating ? (
                    <div className="mt-4 flex gap-0.5">
                      {Array.from({ length: 5 }, (_, star) => (
                        <Star
                          key={star}
                          className={`size-3.5 ${
                            star < (item.rating ?? 0)
                              ? "fill-amber-300 text-amber-300"
                              : "text-zinc-700"
                          }`}
                        />
                      ))}
                    </div>
                  ) : null}

                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-zinc-300">
                    {item.quote}
                  </blockquote>

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                    {item.avatar ? (
                      <img
                        src={item.avatar}
                        alt=""
                        loading="lazy"
                        className="size-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-xs font-bold text-orange-300">
                        {initials(item.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.name}
                      </p>
                      {item.role && (
                        <p className="truncate text-xs text-zinc-500">
                          {item.role}
                        </p>
                      )}
                    </div>
                    {item.projectUrl && (
                      <a
                        href={item.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("testimonials.viewProject")}
                        title={t("testimonials.viewProject")}
                        className="ms-auto flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-zinc-500 transition-colors hover:border-orange-400/60 hover:text-orange-300"
                      >
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </figcaption>
                </motion.figure>
              ))}
        </div>
      </div>
    </section>
  );
}
