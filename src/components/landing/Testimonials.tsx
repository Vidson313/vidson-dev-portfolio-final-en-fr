import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import {
  TestimonialsSection,
  type Testimonial,
} from "@/components/ui/testimonials-3";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

/** Cards per page. Three is what the staggered grid is designed around. */
const PER_PAGE = 3;

export default function Testimonials() {
  const { t, dir } = useLang();
  const items = useQuery(api.testimonials.list, {});
  const [page, setPage] = useState(0);

  const scrollByCard = (direction: 1 | -1) => {
    // In RTL the visual order runs right-to-left, so "next" moves the other
    // way on the page index.
    const step = dir === "rtl" ? -1 : 1;
    setPage((current) => current + direction * step);
  };

  // An empty database should leave no trace on the page — a section header with
  // nothing under it reads as broken, not as "coming soon".
  if (items !== undefined && items.length === 0) return null;

  /** Convex rows carry a single free-text role; the card wants role and
   *  company split on the second line. */
  const toTestimonial = (item: {
    name: string;
    role?: string;
    avatar?: string;
    quote: string;
    rating?: number;
    projectUrl?: string;
  }): Testimonial => {
    // "CEO, Apple" in the admin field is the common case — split it so the
    // company can carry the emphasis the design calls for.
    const [head, ...rest] = (item.role ?? "").split(",");
    const hasCompany = rest.length > 0;
    return {
      quote: item.quote,
      name: item.name,
      role: hasCompany ? head.trim() : item.role,
      company: hasCompany ? rest.join(",").trim() : undefined,
      image: item.avatar,
      rating: item.rating,
      href: item.projectUrl,
    };
  };

  const total = items?.length ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  // A shrinking database can leave the page index past the end.
  const safePage = Math.min(page, pageCount - 1);
  const visible = (items ?? []).slice(
    safePage * PER_PAGE,
    safePage * PER_PAGE + PER_PAGE,
  );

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

          {pageCount > 1 ? (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label={t("testimonials.prev")}
                onClick={() => scrollByCard(-1)}
                className="flex size-11 items-center justify-center rounded-full border border-white/15 text-zinc-400 transition-all hover:border-orange-400/60 hover:text-orange-300"
              >
                <ArrowLeft className="size-4 rtl:rotate-180" />
              </button>
              <span className="min-w-14 text-center text-sm tabular-nums text-zinc-500">
                {safePage + 1} / {pageCount}
              </span>
              <button
                type="button"
                aria-label={t("testimonials.next")}
                onClick={() => scrollByCard(1)}
                className="flex size-11 items-center justify-center rounded-full border border-white/15 text-zinc-400 transition-all hover:border-orange-400/60 hover:text-orange-300"
              >
                <ArrowRight className="size-4 rtl:rotate-180" />
              </button>
            </div>
          ) : null}
        </motion.div>

        {items === undefined ? (
          // Skeletons keep the section from collapsing while Convex responds.
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-white/10 bg-zinc-900/40"
              />
            ))}
          </div>
        ) : (
          <motion.div
            key={safePage}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="mt-12"
          >
            <TestimonialsSection testimonials={visible.map(toTestimonial)} />
          </motion.div>
        )}
      </div>
    </section>
  );
}
