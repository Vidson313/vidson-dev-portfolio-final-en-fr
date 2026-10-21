import * as React from "react";
import { ExternalLink, Plus, Quote, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  image?: string;
  /** 1..5 — empty or out of range renders no stars. */
  rating?: number;
  href?: string;
};

/** Vertical step between two cards in the same row, in rem. */
const STAGGER_STEP_REM = 2.5;

function DecorIcon({ className, ...props }: React.ComponentProps<typeof Plus>) {
  return (
    <Plus
      aria-hidden="true"
      // Anchored to the physical left edge to match the crop-mark frame, which
      // is symmetric and stays on the same side in both reading directions.
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 size-3.5 shrink-0 -translate-x-[calc(50%+0.5px)] -translate-y-[calc(50%+0.5px)] stroke-1 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function TestimonialCard({
  testimonial,
  column,
  className,
  ...props
}: React.ComponentProps<"figure"> & {
  testimonial: Testimonial;
  column: number;
}) {
  const { quote, name, role, company, image, rating, href } = testimonial;

  return (
    <figure
      className={cn(
        "group relative flex flex-col justify-between gap-6 px-8 pt-8 pb-6 shadow-xs",
        "bg-[radial-gradient(50%_80%_at_25%_0%,rgba(255,255,255,0.07),transparent)]",
        // A margin, not a transform: the grid row then grows to include the
        // offset, so the next row starts right below instead of a full step
        // lower.
        "md:mt-[calc(var(--t-card-column,0)*var(--t-stagger-step,0rem))]",
        className,
      )}
      style={
        {
          "--t-card-column": String(column),
        } as React.CSSProperties
      }
      {...props}
    >
      {/* Crop-mark frame: four line segments set 1rem outside the card, so the
          card itself never shows a full border. */}
      <div className="absolute -inset-y-4 -left-px w-px bg-border" />
      <div className="absolute -inset-y-4 -right-px w-px bg-border" />
      <div className="absolute -inset-x-4 -top-px h-px bg-border" />
      <div className="absolute -right-4 -bottom-px -left-4 h-px bg-border" />
      <DecorIcon />

      <blockquote className="flex gap-4">
        <Quote
          aria-hidden="true"
          className="size-6 shrink-0 stroke-1 text-muted-foreground rtl:-scale-x-100"
        />
        <p className="flex-1 font-normal text-base leading-relaxed text-muted-foreground">
          {quote}
        </p>
      </blockquote>

      {rating ? (
        <div className="flex gap-0.5" aria-label={`${rating} / 5`}>
          {Array.from({ length: 5 }, (_, star) => (
            <Star
              key={star}
              aria-hidden="true"
              className={cn(
                "size-3.5",
                star < rating
                  ? "fill-amber-300 text-amber-300"
                  : "text-zinc-700",
              )}
            />
          ))}
        </div>
      ) : null}

      <figcaption className="flex items-center gap-3">
        <Avatar className="size-10 rounded-full ring-2 ring-border ring-offset-2 ring-offset-background transition-shadow group-hover:ring-foreground/20">
          {image ? <AvatarImage alt="" src={image} /> : null}
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          {role || company ? (
            <p className="truncate text-xs text-muted-foreground">
              {role}
              {role && company ? ", " : null}
              {company ? <span className="text-foreground/80">{company}</span> : null}
            </p>
          ) : null}
        </div>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            className="ms-auto flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-zinc-500 transition-colors hover:border-orange-400/60 hover:text-orange-300"
          >
            <ExternalLink className="size-3.5" />
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection({
  testimonials,
  className,
  ...props
}: React.ComponentProps<"div"> & { testimonials: Testimonial[] }) {
  // The staircase only reads as a staircase when a row holds more than one
  // card, so the column count follows how many testimonials there are.
  const columns = Math.min(Math.max(testimonials.length, 1), 3);

  return (
    <div
      className={cn(
        "mx-auto grid w-full max-w-5xl gap-x-6 gap-y-8 md:items-start",
        columns === 3 && "md:grid-cols-3",
        columns === 2 && "md:grid-cols-2",
        columns === 1 && "max-w-xl md:grid-cols-1",
        className,
      )}
      style={
        {
          "--t-stagger-step": `${STAGGER_STEP_REM}rem`,
        } as React.CSSProperties
      }
      {...props}
    >
      {testimonials.map((testimonial, index) => (
        <TestimonialCard
          // The step belongs to the column, not to the position in the list,
          // so every row repeats the same staircase.
          column={index % columns}
          key={testimonial.name}
          testimonial={testimonial}
        />
      ))}
    </div>
  );
}

export default TestimonialsSection;
